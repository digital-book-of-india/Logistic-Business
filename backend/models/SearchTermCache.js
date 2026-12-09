const mongoose = require("mongoose");

// A single word the AI judged once while widening the live listing search: is it plausibly a
// logistics/courier/transport/business-search term even if misspelled, and if so its corrected
// spelling and real domain synonyms. The next search that types the exact same raw word is served
// from here for free. Unlike LearnedAnswer (prices/policies go stale), a word's spelling and
// synonyms do not change over time, so this is kept with no TTL.
const searchTermCacheSchema = new mongoose.Schema({
  word: { type: String, required: true, unique: true, index: true },
  relevant: { type: Boolean, default: false },
  correctedWord: { type: String, default: "" },
  synonyms: { type: [String], default: [] },
  hits: { type: Number, default: 0 },
  lastUsedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.models.SearchTermCache || mongoose.model("SearchTermCache", searchTermCacheSchema);
