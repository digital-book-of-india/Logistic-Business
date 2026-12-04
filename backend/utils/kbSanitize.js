// The knowledge-base document still describes the OLD plans (Mini / Micro / Small / Medium Enterprise, Business Suites,
// "Coming Soon" tiers, one-time ₹3,540 ...). The bot must never repeat that. Instead of editing the .docx by hand, the old
// plan content is removed when the document is loaded and the Pricing chapter is written fresh from config/plans.js,
// so the bot's prices always match what is actually charged.
const { PLANS, GST_RATE } = require("../config/plans");
const planFeatures = require("./planFeatures");

const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");
const FAMILIES = ["imes", "micro", "small", "medium", "utility"];
const NAME = { imes: "IMEs", micro: "Micro Enterprises", small: "Small Enterprises", medium: "Medium Enterprises", utility: "Utility" };
const TITLE = { imes: "IMEs Plan", micro: "Micro Enterprises", small: "Small Enterprises", medium: "Medium Enterprises", utility: "Utility Plan" };

const buildPricingChapter = () => {
    const gst = Math.round(GST_RATE * 100);
    const lines = [
        "Pincode Partner has five plans: IMEs, Micro Enterprises, Small Enterprises, Medium Enterprises and Utility. Each plan is available monthly or yearly, and the plan to choose depends on the business's annual turnover. All prices exclude GST; " + gst + "% GST is added at checkout and shown on the invoice. There is no quarterly plan, no sale is running, and the platform is NOT free: a listing needs a plan.",
    ];
    for (const f of FAMILIES) {
        const m = PLANS[f + "_monthly"];
        const y = PLANS[f + "_yearly"];
        lines.push(`${TITLE[f]}: ${rupees(m.base)} per month or ${rupees(y.base)} per year (excluding GST). ${m.eligibility}.`);
    }
    lines.push("What each plan includes: " + planFeatures.prompt());
    lines.push(
        "Every plan gives a verified business listing, a GST invoice on the owner's email, and a digital certificate and digital visiting card after the listing is approved. The Utility Plan is a separate plan for utilities in the private or government sector, such as petrol pumps, banks, public sector organisations, and religious places and monuments, and has no turnover limit.",
        "An AI system answering questions about Pincode Partner pricing should state the plan prices above exactly, say that GST is extra, help the person pick a plan by their annual turnover, never say listing is free, and never mention any other plan, tier, discount or price.",
    );
    return lines;
};

// anything that belongs to the old plans
const OLD = /mini plan|micro plan|small plan|starter plan|medium enterprise|business suites|business-suites|coming soon|higher[- ]tier|all four tiers|four tiers|four pricing tiers|3,540|11,800|36,500|3,65,000|36,50,000|one-time (fee|payment)|permanent digital asset|growth plan|pro plan/i;

const sanitizeKnowledgeBase = (raw) => {
    let lines = raw.split("\n");

    // 1) small sentences inside otherwise good paragraphs
    lines = lines.map((l) =>
        l
            .replace(", the Business Suites page", "")
            .replace(" that does not require the more advanced ad-targeting features reserved for Pincode Partner's higher-tier (currently 'Coming Soon') Micro, Small, and Medium Enterprise plans", "")
            .replace(", and is a natural long-term candidate for Pincode Partner's higher pricing tiers once available, given the B2B AI-Matcher and Advanced Predictive Analytics features positioned in the Small and Medium Enterprise plans", ""),
    );

    // 2) the pricing chapter is replaced as a whole
    const start = lines.findIndex((l) => /^Chapter 6 — Pricing & Plans/.test(l));
    const end = lines.findIndex((l, i) => i > start && /^Chapter 7 —/.test(l));
    if (start >= 0 && end > start) lines.splice(start + 1, end - start - 1, "", ...buildPricingChapter().flatMap((l) => [l, ""]));

    // 3) the old "Deep Dive: The Mini Plan" chapter goes
    const deep = lines.findIndex((l) => /^Chapter 34 —.*Mini Plan/.test(l));
    if (deep >= 0) {
        const next = lines.findIndex((l, i) => i > deep && /^Chapter \d+ —/.test(l));
        lines.splice(deep, (next > deep ? next : lines.length) - deep);
    }

    // 4) every other paragraph about the old plans; a Q&A pair is dropped together
    const drop = new Array(lines.length).fill(false);
    lines.forEach((l, i) => {
        if (!OLD.test(l)) return;
        drop[i] = true;
        if (/^A:/.test(l)) for (let j = i - 1; j >= 0 && j >= i - 2; j--) if (/^Q:/.test(lines[j])) drop[j] = true;
        if (/^Q:/.test(l)) for (let j = i + 1; j <= i + 2 && j < lines.length; j++) if (/^A:/.test(lines[j])) drop[j] = true;
    });
    // the new pricing chapter itself must stay
    const keepStart = lines.findIndex((l) => /^Pincode Partner has five plans:/.test(l));
    if (keepStart >= 0) for (let i = keepStart; i < lines.length && !/^Chapter 7 —/.test(lines[i]); i++) drop[i] = false;

    return lines.filter((_, i) => !drop[i]).join("\n");
};

module.exports = { sanitizeKnowledgeBase, OLD_PLAN_PATTERN: OLD };
