// AI-powered FAQ matching: the same "learn once, cache forever, budget-gated" shape as
// utils/searchTermLearning.js, applied to whole FAQ-style questions instead of single search words.
//
// Why: faqBank.js's regex patterns are literal and finite — a user who writes the exact same
// question with a synonym, a typo the small TYPO_FIX dictionary doesn't happen to cover, or totally
// different phrasing (e.g. "is there any vedio for guide to how to register" instead of "is there a
// video showing how to register?") falls through every regex and pays for (or worse, never gets) a
// real answer, even though a ready, authoritative answer already exists in the bank. An AI call that
// understands MEANING can recognise "same question, different words" where more regex patterns
// never fully can — and because the match is cached by the exact raw message forever, only the
// first person to phrase a question that way pays for it.
const { primaryClient, secondaryClient, FAST_MODEL } = require("../config/openai");
const { takeAiBudget } = require("./aiBudget");
const FaqMatchCache = require("../models/FaqMatchCache");
const { FAQ_QUESTIONS, answerByQuestion } = require("./faqBank");

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[?!.,;:'"()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const systemPrompt = () => `You are a strict FAQ router for Pincode Partner, an Indian logistics/freight/courier business directory's support chatbot. You are given a user's message and a numbered list of ready-made FAQ questions that already have correct, authoritative answers prepared elsewhere. Decide: does the user's message — in any wording, spelling, language (English/Hindi/Hinglish) or synonym — mean the SAME question as exactly one item in this list, not merely a related topic? Only match when you are confident it is really the same question being asked. If it is a different, broader, narrower or unrelated question, or you are not confident, answer with 0. Reply with strict JSON only, no other text, no markdown fences: {"match": <item number, or 0 if none>}.

FAQ QUESTIONS:
${FAQ_QUESTIONS.map((q, i) => `${i + 1}. ${q}`).join("\n")}`;

const askFast = async (message) => {
  const messages = [
    { role: "system", content: systemPrompt() },
    { role: "user", content: String(message).slice(0, 300) },
  ];
  try {
    return await primaryClient.chat.completions.create({ model: FAST_MODEL, messages });
  } catch (error) {
    if (secondaryClient) return secondaryClient.chat.completions.create({ model: FAST_MODEL, messages });
    throw error;
  }
};

// Defensive parse: a malformed/out-of-range reply is treated as "could not classify this round" and
// is never cached — a transient failure must not poison the cache.
const parseMatchIndex = (raw) => {
  try {
    const text = String(raw || "").trim().replace(/^```(json)?/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(text);
    const n = Number(parsed.match);
    if (!Number.isInteger(n) || n < 0 || n > FAQ_QUESTIONS.length) return null;
    return n;
  } catch {
    return null;
  }
};

// Free, instant Mongo read — call this first, always. Self-healing: if the bank's question text
// itself changed since this was cached (an entry renamed/removed), the cached text no longer
// appears in the live FAQ_QUESTIONS list, so this is treated as a miss and re-learned, instead of
// ever rendering a stale/wrong entry.
const getCachedFaqMatch = async (message) => {
  const key = norm(message);
  if (!key) return null;
  try {
    const doc = await FaqMatchCache.findOneAndUpdate(
      { key },
      { $inc: { hits: 1 }, $set: { lastUsedAt: new Date() } },
      { new: true }
    ).lean();
    if (!doc) return null;
    if (!doc.matchedQuestion) return { matched: false };
    if (!FAQ_QUESTIONS.includes(doc.matchedQuestion)) return null;
    return { matched: true, question: doc.matchedQuestion };
  } catch {
    return null;
  }
};

// Only ever called when getCachedFaqMatch found nothing. Goes through the exact same aiBudget as
// every other AI path in this bot, so it cannot be used to trigger unlimited AI calls.
const learnFaqMatch = async (message, req) => {
  const key = norm(message);
  if (!key || !req) return null;
  const budget = takeAiBudget(req);
  if (!budget.ok) return null;
  try {
    const completion = await askFast(message);
    const raw = completion?.choices?.[0]?.message?.content;
    const n = parseMatchIndex(raw);
    if (n === null) return null;
    const matchedQuestion = n > 0 ? FAQ_QUESTIONS[n - 1] : "";
    await FaqMatchCache.updateOne(
      { key },
      {
        $setOnInsert: { key, createdAt: new Date() },
        $set: { matchedQuestion, lastUsedAt: new Date() },
        $inc: { hits: 1 },
      },
      { upsert: true }
    );
    return matchedQuestion ? { matched: true, question: matchedQuestion } : { matched: false };
  } catch (err) {
    console.error("faqSemanticMatch learnFaqMatch failed:", err.message);
    return null;
  }
};

// Single entry point for botController: cache-first, AI on miss, renders the matched entry's live
// answer. Returns null when nothing matches (or budget/AI is unavailable this round) so the caller
// just falls through to its normal flow, exactly as before this feature existed.
exports.semanticFaqAnswer = async (message, req) => {
  let result = await getCachedFaqMatch(message);
  if (!result) result = await learnFaqMatch(message, req);
  if (!result || !result.matched) return null;
  return answerByQuestion(result.question, message);
};

exports._getCachedFaqMatch = getCachedFaqMatch;
exports._learnFaqMatch = learnFaqMatch;
