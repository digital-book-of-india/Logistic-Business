// The last-resort AI fallback for scopeGuard.js — same "learn once, cache forever, budget-gated"
// shape as utils/searchTermLearning.js and utils/faqSemanticMatch.js, applied to the single most
// important gate in the whole bot: whether a message is about Pincode Partner at all.
//
// Why this one matters most: scopeGuard's STRONG/DENY/WEAK keyword lists are fixed and literal. A
// message that is genuinely about Pincode Partner but phrased with a typo, a synonym, or wording the
// lists never anticipated currently falls through to a silent "not in scope" refusal — and because
// that check runs BEFORE search, FAQ matching or the general AI, nothing downstream (including every
// other AI-tolerance feature built elsewhere in this bot) ever gets a chance to help. This is only
// ever consulted for the genuinely UNDETERMINED case: DENY's confident "clearly something else"
// block, and STRONG/WEAK's confident "clearly in scope" allow, both still win outright and never
// reach this at all — exactly the same discipline as every other AI path in this bot.
const { primaryClient, secondaryClient, FAST_MODEL } = require("../config/openai");
const { takeAiBudget } = require("./aiBudget");
const ScopeCache = require("../models/ScopeCache");

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[?!.,;:'"()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const SYSTEM_PROMPT = `You are a strict scope classifier for Pincode Partner, an Indian verified logistics/freight/courier business directory's support chatbot. You are given a user's message. Decide: could this message plausibly be about Pincode Partner itself (the platform, registering/listing a business, KYC, verification, plans, pricing, payment, search, the app, the map), OR about finding, searching for, or describing a business or its services (any real-world category — logistics, courier, transport, warehousing, fleet, or any other kind of business such as a restaurant, hotel, shop, doctor, salon, etc.), even if the wording is unusual, a typo, a synonym, or in Hindi/Hinglish/English? If yes, reply true. If it is clearly about something else entirely (general knowledge, entertainment, sports, politics, coding help, maths homework, personal chit-chat with no connection to any of this, etc.), reply false. Reply strict JSON only, no other text, no markdown fences: {"inScope": true/false}.`;

const askFast = async (message) => {
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: String(message).slice(0, 300) },
  ];
  try {
    return await primaryClient.chat.completions.create({ model: FAST_MODEL, messages });
  } catch (error) {
    if (secondaryClient) return secondaryClient.chat.completions.create({ model: FAST_MODEL, messages });
    throw error;
  }
};

// A malformed/missing reply is treated as "could not classify this round" and is never cached — a
// transient failure must not poison the cache.
const parseVerdict = (raw) => {
  try {
    const text = String(raw || "").trim().replace(/^```(json)?/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(text);
    return typeof parsed.inScope === "boolean" ? parsed.inScope : null;
  } catch {
    return null;
  }
};

const getCachedScope = async (message) => {
  const key = norm(message);
  if (!key) return null;
  try {
    const doc = await ScopeCache.findOneAndUpdate(
      { key },
      { $inc: { hits: 1 }, $set: { lastUsedAt: new Date() } },
      { new: true }
    ).lean();
    return doc ? doc.inScope : null;
  } catch {
    return null;
  }
};

const learnScope = async (message, req) => {
  const key = norm(message);
  if (!key || !req) return null;
  const budget = takeAiBudget(req);
  if (!budget.ok) return null;
  try {
    const completion = await askFast(message);
    const raw = completion?.choices?.[0]?.message?.content;
    const verdict = parseVerdict(raw);
    if (verdict === null) return null;
    await ScopeCache.updateOne(
      { key },
      { $setOnInsert: { key, createdAt: new Date() }, $set: { inScope: verdict, lastUsedAt: new Date() }, $inc: { hits: 1 } },
      { upsert: true }
    );
    return verdict;
  } catch (err) {
    console.error("scopeSemanticCheck learnScope failed:", err.message);
    return null;
  }
};

// Cache-first, AI on a genuine miss. Returns true/false, or null when it could not be determined
// this round (budget exhausted, AI/parse failure) — the caller decides the safe default then.
exports.semanticInScope = async (message, req) => {
  let verdict = await getCachedScope(message);
  if (verdict === null) verdict = await learnScope(message, req);
  return verdict;
};
