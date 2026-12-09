const BotKnowledge = require("../models/BotKnowledge");

// Active, answered entries — injected into the bot prompt (cached briefly so each chat isn't a DB hit)
let cache = { rows: [], ts: 0 };
const CACHE_TTL_MS = 60 * 1000;
const MAX_PROMPT_ENTRIES = 80;

const getFedKnowledge = async () => {
    if (Date.now() - cache.ts < CACHE_TTL_MS) return cache.rows;
    try {
        cache.rows = await BotKnowledge.find({ status: "answered", isActive: true })
            .sort({ updatedAt: -1 })
            .limit(MAX_PROMPT_ENTRIES)
            .select("question answer")
            .lean();
        cache.ts = Date.now();
    } catch (err) {
        console.error("Bot knowledge load failed:", err.message);
    }
    return cache.rows;
};

const invalidate = () => {
    cache.ts = 0;
};

const normalize = (q) => String(q || "").trim().toLowerCase().replace(/\s+/g, " ").slice(0, 500);

// Called when the model flagged that Pincode Partner-related data was missing for a question
const logUnanswered = async (question) => {
    const q = normalize(question);
    if (!q || q.length < 4) return;
    try {
        const existing = await BotKnowledge.findOneAndUpdate(
            { question: q, status: "unanswered" },
            { $inc: { askedCount: 1 } }
        );
        if (!existing) await BotKnowledge.create({ question: q, status: "unanswered", answer: "" });
    } catch (err) {
        console.error("Unanswered log failed:", err.message);
    }
};

// ── Admin API ────────────────────────────────────────────────────────────────────────────────────
const list = async (req, res) => {
    const filter = {};
    if (req.query.status === "unanswered" || req.query.status === "answered") filter.status = req.query.status;
    const items = await BotKnowledge.find(filter).sort({ askedCount: -1, updatedAt: -1 }).limit(500).lean();
    res.json({ success: true, items });
};

const create = async (req, res) => {
    const { question, answer } = req.body || {};
    if (!question || !answer) {
        return res.status(400).json({ success: false, message: "question and answer are required" });
    }
    const item = await BotKnowledge.create({ question, answer, status: "answered" });
    invalidate();
    res.status(201).json({ success: true, item });
};

// Answering an "unanswered" row (or editing an existing entry) turns it into live knowledge
const update = async (req, res) => {
    const { question, answer, isActive } = req.body || {};
    const patch = {};
    if (typeof question === "string") patch.question = question;
    if (typeof answer === "string") {
        patch.answer = answer;
        if (answer.trim()) patch.status = "answered";
    }
    if (typeof isActive === "boolean") patch.isActive = isActive;
    const item = await BotKnowledge.findByIdAndUpdate(req.params.id, patch, { new: true });
    if (!item) return res.status(404).json({ success: false, message: "Not found" });
    invalidate();
    res.json({ success: true, item });
};

const remove = async (req, res) => {
    await BotKnowledge.findByIdAndDelete(req.params.id);
    invalidate();
    res.json({ success: true });
};

module.exports = { getFedKnowledge, logUnanswered, list, create, update, remove };
