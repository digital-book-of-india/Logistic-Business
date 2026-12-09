const mongoose = require("mongoose");

// A whole user MESSAGE (not a single word, unlike SearchTermCache) the AI judged once: does it mean
// the exact same question as one of the ready FAQ-bank entries, even if worded completely
// differently, misspelled, or using a synonym the FAQ bank's regex never anticipated (e.g. "vedio"
// for "video", "any clip showing how to list my shop" for "is there a video showing how to
// register"). The matched FAQ question's TEXT is stored (not its index/answer) so the answer is
// always re-rendered fresh from the live FAQ bank/plan data — a price or wording change later never
// goes stale here, unlike a frozen saved answer. If the bank's question text itself changes later
// (entry renamed/removed), the cache naturally stops matching and is simply re-learned — see
// getCachedFaqMatch in utils/faqSemanticMatch.js.
const faqMatchCacheSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, index: true }, // normalised message
  matchedQuestion: { type: String, default: "" }, // "" means: judged NOT a match to any FAQ entry
  hits: { type: Number, default: 0 },
  lastUsedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.models.FaqMatchCache || mongoose.model("FaqMatchCache", faqMatchCacheSchema);
