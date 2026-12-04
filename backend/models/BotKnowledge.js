const mongoose = require("mongoose");

// Facts fed by the Pincode Partner team through the bot admin API. They are injected into the bot's prompt, so
// the bot answers from Pincode Partner's own data first. `unanswered` rows are questions the bot could not
// answer from its data — the team answers them and they become normal knowledge.
const botKnowledgeSchema = new mongoose.Schema(
    {
        question: { type: String, required: true, trim: true, maxlength: 500 },
        answer: { type: String, default: "", trim: true, maxlength: 4000 },
        status: { type: String, enum: ["unanswered", "answered"], default: "answered", index: true },
        isActive: { type: Boolean, default: true },
        // how many times users asked this while it was unanswered
        askedCount: { type: Number, default: 1 },
    },
    { timestamps: true }
);

module.exports = mongoose.model("BotKnowledge", botKnowledgeSchema);
