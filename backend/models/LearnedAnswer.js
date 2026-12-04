const mongoose = require("mongoose");

// A question the AI answered once. The next person who asks the same thing gets this saved answer
// instead of another AI call. Ready answers (the question bank) always win over these, and entries
// expire on their own so a changed price or policy never stays around for long.
const learnedAnswerSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, index: true }, // normalised question + language
  question: { type: String, required: true },
  answer: { type: String, required: true },
  lang: { type: String, default: "auto" },
  hits: { type: Number, default: 0 },
  lastUsedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

module.exports = mongoose.models.LearnedAnswer || mongoose.model("LearnedAnswer", learnedAnswerSchema);
