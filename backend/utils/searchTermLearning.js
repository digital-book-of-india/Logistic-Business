// Learned search-term cache: the AI-powered half of search spelling/synonym tolerance.
//
// Why this needs an AI call and not another edit-distance pass: a plain Levenshtein/length check
// against a fixed vocabulary was already tried for this exact bot and is mathematically unsafe —
// "couior" -> "courier" and "corner" -> "courier" land at the EXACT SAME edit distance (2) and the
// EXACT SAME length (6), so no threshold can accept one and reject the other. Real collisions found
// by testing: "money"/"movie"/"movies" -> "mover"/"movers", "bucket" -> "budget", "brother" ->
// "broker", "starch" -> "search" (edit distance 1, the tightest possible gap). Only something that
// understands MEANING, not character overlap, can tell a genuine typo of a domain word apart from a
// different, unrelated, correctly-spelled word that merely looks similar — hence one small FAST_MODEL
// call per distinct new word, mirroring utils/learnedAnswers.js's "answer once, serve forever" shape.
const { primaryClient, secondaryClient, FAST_MODEL } = require("../config/openai");
const { takeAiBudget } = require("./aiBudget");
const SearchTermCache = require("../models/SearchTermCache");

const SYSTEM_PROMPT = `You are a search-term normalizer for Pincode Partner, an Indian logistics/freight/courier business directory. You are given ONE word a user typed while searching for a business. Decide: is this word (even if misspelled) plausibly about a logistics, courier, transport, delivery, warehousing, fleet, or general business-search concept? Reply with strict JSON only, no other text, no markdown fences: {"relevant": true/false, "corrected": "<best-guess correct spelling, lowercase, or the same word if already correct>", "synonyms": ["...", "..."]} (3 to 6 lowercase, single-word-or-short-phrase synonyms actually used in this domain, or an empty array if not relevant). Never invent a business name. Never answer anything else.`;

const askFast = async (word) => {
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: word },
  ];
  try {
    return await primaryClient.chat.completions.create({ model: FAST_MODEL, messages });
  } catch (error) {
    if (secondaryClient) return secondaryClient.chat.completions.create({ model: FAST_MODEL, messages });
    throw error;
  }
};

// Defensive parse: the model can misbehave (prose, markdown fences, wrong shape). A parse failure
// returns null so the caller never caches a malformed result — a transient failure must not poison
// the cache the way a bad real answer would.
const parseResult = (raw) => {
  try {
    const text = String(raw || "").trim().replace(/^```(json)?/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(text);
    if (typeof parsed.relevant !== "boolean") return null;
    if (!parsed.relevant) return { relevant: false, correctedWord: "", synonyms: [] };
    const correctedWord = String(parsed.corrected || "").toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "");
    if (!correctedWord) return null;
    const synonyms = Array.isArray(parsed.synonyms)
      ? parsed.synonyms.map((s) => String(s || "").toLowerCase().trim()).filter(Boolean).slice(0, 6)
      : [];
    return { relevant: true, correctedWord, synonyms };
  } catch {
    return null;
  }
};

// Free, instant Mongo read — call this first, always.
exports.getCachedTerm = async (word) => {
  const w = String(word || "").toLowerCase().trim();
  if (!w) return null;
  try {
    const doc = await SearchTermCache.findOneAndUpdate(
      { word: w },
      { $inc: { hits: 1 }, $set: { lastUsedAt: new Date() } },
      { new: true }
    ).lean();
    if (!doc) return null;
    return { relevant: doc.relevant, correctedWord: doc.correctedWord || w, synonyms: doc.synonyms || [] };
  } catch {
    return null;
  }
};

// Only ever called when getCachedTerm found nothing. Goes through the exact same aiBudget as the
// main chat path, so one visitor cannot trigger unlimited AI calls by sending many distinct nonsense
// words quickly. Returns null (and caches nothing) when the budget is exhausted or the call/parse
// fails — the caller just proceeds without the extra term this time, same as before this feature.
exports.learnTerm = async (word, req) => {
  const w = String(word || "").toLowerCase().trim();
  if (!w || !req) return null;
  const budget = takeAiBudget(req);
  if (!budget.ok) return null;
  try {
    const completion = await askFast(w);
    const raw = completion?.choices?.[0]?.message?.content;
    const parsed = parseResult(raw);
    if (!parsed) return null;
    await SearchTermCache.updateOne(
      { word: w },
      {
        $setOnInsert: { word: w, createdAt: new Date() },
        $set: {
          relevant: parsed.relevant,
          correctedWord: parsed.relevant ? parsed.correctedWord : "",
          synonyms: parsed.relevant ? parsed.synonyms : [],
          lastUsedAt: new Date(),
        },
        $inc: { hits: 1 },
      },
      { upsert: true }
    );
    return parsed;
  } catch (err) {
    console.error("searchTermLearning learnTerm failed:", err.message);
    return null;
  }
};
