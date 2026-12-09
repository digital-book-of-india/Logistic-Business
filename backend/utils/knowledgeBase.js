// The old .docx knowledge base described a different, unrelated platform ("Digital Book of India") and was
// removed. Pincode Partner's real facts (plans, pricing, registration/KYC flow) live in buildCurrentFacts()
// in botController.js and config/plans.js, so this always returns no extra knowledge-base text.
const knowledgeFor = async () => "";

module.exports = { knowledgeFor };
