// The plans that are for sale. Keep in step with backend/config/plans.js: the backend is what actually charges,
// this file only decides what the pages show. Prices are GST-exclusive; 18% GST is added at checkout.

export type PlanFamily = "imes" | "micro" | "small" | "medium" | "utility";
export type PlanCycle = "monthly" | "yearly";
export type PlanKey = `${PlanFamily}_${PlanCycle}`;

export const GST_RATE = 0.18;

export type PlanFamilyInfo = {
    family: PlanFamily;
    name: string;
    /** the plan's full name as shown to people, e.g. "IMEs Plan" or "Micro Enterprises" */
    title: string;
    /** who the plan is for, as lines shown on the card */
    eligibility: string[];
    monthly: number;
    yearly: number;
    /** the plan's own advanced features. These are planned and shown as "Roadmap" until they are built. */
    advanced: string[];
    /** the plan below it, whose advanced features come along too */
    alsoIncludes?: string;
};

/** The 5 basic features of every plan. All of them are live today. */
export const BASIC_FEATURES = [
    "Verified business listing",
    "Aadhaar/DigiLocker, PAN/GST and Face Verification",
    "Digital certificate and visiting card after approval",
    "GST invoice on your email",
    "Found in search, voice, map and AI chat",
];

export const PLAN_FAMILIES: PlanFamilyInfo[] = [
    {
        family: "imes",
        name: "IMEs",
        title: "IMEs Plan",
        eligibility: ["Services: up to ₹20 lakh", "Goods: up to ₹40 lakh", "Same price for both"],
        monthly: 189,
        yearly: 1590,
        advanced: [
            "Scheme and loan info alerts (MSME, MUDRA, CGTMSE, PMEGP) with official links",
            "Udyam registration reminder",
            "GST and ITR due-date reminders",
            "Profile score with tips",
            "Review-request QR and printable standee",
        ],
    },
    {
        family: "micro",
        name: "Micro Enterprises",
        title: "Micro Enterprises",
        eligibility: ["Annual turnover not more than ₹10 crore"],
        monthly: 295,
        yearly: 2480,
        alsoIncludes: "Everything in IMEs Plan",
        advanced: [
            "Monthly listing report (views, calls, directions)",
            "Customer enquiry inbox with WhatsApp or email alerts",
            "Digital catalog of services",
            "Publish offers and deals",
            "Certificate renewal reminder",
        ],
    },
    {
        family: "small",
        name: "Small Enterprises",
        title: "Small Enterprises",
        eligibility: ["Annual turnover not more than ₹100 crore"],
        monthly: 989,
        yearly: 8310,
        alsoIncludes: "Everything in Micro Enterprises",
        advanced: [
            "Higher position in category search",
            "Tender and B2B enquiry alerts",
            "Join Community B2B trading tools",
            "More photos and videos",
            "Featured badge on the listing",
        ],
    },
    {
        family: "medium",
        name: "Medium Enterprises",
        title: "Medium Enterprises",
        eligibility: ["Annual turnover not more than ₹500 crore"],
        monthly: 2140,
        yearly: 17990,
        alsoIncludes: "Everything in Small Enterprises",
        advanced: [
            "Business health score",
            "Monthly leads report you can export",
            "Priority support",
            "Invoice and GST bill tool",
            "UPI payment link on the listing",
        ],
    },
    {
        family: "utility",
        name: "Utility",
        title: "Utility Plan",
        eligibility: ["A separate plan for utilities in the private or government sector", "For example petrol pumps, banks, public sector organisations, religious places and monuments", "No turnover limit"],
        monthly: 349,
        yearly: 2950,
        advanced: [
            "List of facilities",
            "Helpline and emergency contacts",
            "Citizen feedback or complaint box",
            "Accessibility details (wheelchair access, parking)",
            "Festival and holiday timing notices, with nearby landmarks",
        ],
    },
];

export const planKey = (family: PlanFamily, cycle: PlanCycle): PlanKey => `${family}_${cycle}`;
export const isPlanKey = (v: string | null | undefined): v is PlanKey =>
    !!v && PLAN_FAMILIES.some((f) => v === `${f.family}_monthly` || v === `${f.family}_yearly`);
export const cycleOf = (key: PlanKey): PlanCycle => (key.endsWith("_yearly") ? "yearly" : "monthly");
export const familyOf = (key: PlanKey): PlanFamily => key.split("_")[0] as PlanFamily;
export const familyInfo = (family: PlanFamily) => PLAN_FAMILIES.find((f) => f.family === family)!;

export const priceOf = (family: PlanFamily, cycle: PlanCycle) => familyInfo(family)[cycle];

export const withGst = (base: number) => {
    const tax = Math.round(base * GST_RATE * 100) / 100;
    const total = Math.round((base + tax) * 100) / 100;
    return { base, tax, total };
};

/** how much a yearly plan saves against paying monthly for 12 months (excluding GST) */
export const yearlySaving = (family: PlanFamily) => {
    const f = familyInfo(family);
    return Math.max(0, f.monthly * 12 - f.yearly);
};

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
