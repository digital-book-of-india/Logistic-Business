// Single source of truth for Pincode Partner's business-registration flow: 3 phases, then one more
// step after approval. Both the AI's live system-prompt facts (controllers/botController.js's
// buildCurrentFacts) and the FAQ-bank's ready registration answers (utils/faqBank.js) used to each
// hand-type their own copy of these same facts — which is exactly how a user could see one surface
// describe "3 phases + a final profile step" and another compress it down to what reads like only
// 2 things. Keeping the phases here as structured data, read by both places, means there is only
// ONE place to update when the real flow changes, and the two can never quietly drift apart again.
// Each surface still renders its own voice (instructional system-prompt text vs a short
// conversational FAQ reply, English vs Hindi) from this shared data.
exports.PHASES = [
  {
    en: "Basic business details — fill Identity and Contact (2 steps).",
    hi: "Basic business details — Identity aur Contact bhariye (2 steps).",
  },
  {
    en: "Payment — choose a plan, accept the Terms & Conditions and pay. A basic listing is created and an email with the GST invoice and a \"complete your KYC\" link is sent.",
    hi: "Payment — plan chuniye, Terms & Conditions accept karke pay kariye. Aapki basic listing ban jaati hai aur GST invoice aur \"complete your KYC\" link ka email aata hai.",
  },
  {
    en: "KYC — Operations, Verification (DigiLocker/Aadhaar), Additional Documents (PAN/GST), Face Verification, Gallery and Community. Our team verifies the details and approves within 3 to 4 days.",
    hi: "KYC — Operations, Verification (DigiLocker/Aadhaar), Additional Documents (PAN/GST), Face Verification, Gallery aur Community. Hamari team details verify karke 3 se 4 din mein approve karti hai.",
  },
];

exports.FINAL_STEP = {
  en: "Then: once approved, log in and complete your Logistics Partner Profile (services offered, coverage area, cargo types, fleet, door-to-door capability and indicative pricing) — only after this is filled is your business setup fully complete.",
  hi: "Phir: approve hone ke baad, login karke apna Logistics Partner Profile (services, coverage area, cargo types, fleet, door-to-door capability aur indicative pricing) complete kariye — tabhi aapka business setup poora hota hai.",
};

// A short, chat-ready rendering of the phases above — always shows all 3 phases AND the final
// profile step, every time (no hand-written alt-phrasing that can accidentally compress or drop one).
exports.registrationStepsText = (hi) =>
  (hi ? "Setup ke 3 phases hain, phir ek aur step: " : "Setting up has 3 phases, then one more step: ") +
  exports.PHASES.map((p, i) => `Phase ${i + 1}) ${hi ? p.hi : p.en}`).join(" ") +
  " " + (hi ? exports.FINAL_STEP.hi : exports.FINAL_STEP.en);
