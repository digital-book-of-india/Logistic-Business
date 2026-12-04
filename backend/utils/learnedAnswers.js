// Save every AI answer and serve it again when the same question comes back (saves AI cost).
// Almost everything is saved. A follow-up ("and monthly?") is saved together with the chat context it came from, so it is
// only served for the same context. Only what would be WRONG to show another person is left out: business searches (their
// cards come from the database), answers that depend on the person's own place, order or account.
// Answers that can go out of date quickly (prices, "today", "no information") are kept for a day only.
const crypto = require("crypto");
const LearnedAnswer = require("../models/LearnedAnswer");

const TTL_DAYS = 14;
const SHORT_TTL_DAYS = 1;
const MIN_WORDS = 1;
const MAX_WORDS = 40;
const MAX_CHARS = 300;

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[?!.,;:'"()\[\]]+/g, " ")
    .replace(/\b(please|plz|pls|bhai|yaar|ji|hello|hi|hey)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// a short fingerprint of the last two messages of the chat, so a follow-up is matched only with the same context
const contextOf = (history) => {
  if (!Array.isArray(history) || !history.length) return "";
  const text = history
    .slice(-2)
    .map((m) => norm(m && (m.content || m.text || "")))
    .filter(Boolean)
    .join(" | ");
  return text ? crypto.createHash("sha1").update(text).digest("hex").slice(0, 12) : "";
};

const keyFor = (message, lang, history) => {
  const t = norm(message);
  const words = t ? t.split(" ").length : 0;
  if (!t || t.length > MAX_CHARS || words < MIN_WORDS || words > MAX_WORDS) return null;
  const c = contextOf(history);
  return `${lang || "auto"}${c ? "::c" + c : ""}::${t}`;
};

// depends on the person, the place or their own account: never saved, never served
const NOT_REUSABLE = /\b(near me|nearby|around me|my location|current location|route|directions?|aas ?paas|mere paas|my (order|account|listing|business|payment|invoice))\b|\d{6,}|@/i;
// may be out of date soon
const SHORT_LIVED = /\b(today|aaj|abhi|right now|tomorrow|kal)\b/i;

exports.getLearned = async (message, lang, history) => {
  try {
    const key = keyFor(message, lang, history);
    if (!key || NOT_REUSABLE.test(message)) return null;
    const doc = await LearnedAnswer.findOneAndUpdate(
      { key, expiresAt: { $gt: new Date() } },
      { $inc: { hits: 1 }, $set: { lastUsedAt: new Date() } },
      { new: true }
    ).lean();
    return doc ? doc.answer : null;
  } catch {
    return null;
  }
};

exports.saveLearned = async ({ message, lang, history, answer, search, hadGap }) => {
  try {
    if (!answer) return;
    // business searches: the cards come from the database, a saved text alone would be wrong
    if (search && (search.ran || search.gpsUnavailable || (search.listings && search.listings.length))) return;
    if (NOT_REUSABLE.test(message)) return;
    if (answer.length < 20 || answer.length > 4000) return;
    const key = keyFor(message, lang, history);
    if (!key) return;
    const goesStale = hadGap || SHORT_LIVED.test(message) || /₹|\brs\.?\s?\d|\binr\b/i.test(answer);
    const days = goesStale ? SHORT_TTL_DAYS : TTL_DAYS;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    await LearnedAnswer.updateOne(
      { key },
      // a save only happens when the AI really answered, so the newest answer always replaces an older one
      { $setOnInsert: { key, createdAt: new Date() }, $set: { question: String(message).trim(), answer, lang: lang || "auto", expiresAt } },
      { upsert: true }
    );
  } catch {
    /* never block a reply because of the cache */
  }
};

exports._norm = norm;
exports._keyFor = keyFor;
