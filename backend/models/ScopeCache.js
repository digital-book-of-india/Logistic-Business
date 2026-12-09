const mongoose = require("mongoose");

// A whole message the AI judged once: could this plausibly be about Pincode Partner (the platform,
// registering/listing a business, KYC, plans, pricing, payment, search) or about finding/describing
// any real-world business, even though scopeGuard.js's STRONG/DENY/WEAK keyword lists had no
// confident opinion on it at all (no match either way)? Only reached for that genuinely
// undetermined case — a message DENY already confidently rejects, or STRONG/WEAK already confidently
// allows, never consults this. Cached by the normalised message forever: the exact same phrasing
// (misspelling, synonym, whatever) is served free after the first time.
const scopeCacheSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, index: true },
  inScope: { type: Boolean, required: true },
  hits: { type: Number, default: 0 },
  lastUsedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.models.ScopeCache || mongoose.model("ScopeCache", scopeCacheSchema);
