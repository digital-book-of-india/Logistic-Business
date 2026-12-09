// Central definition of the subscription plans.
// Prices are GST-EXCLUSIVE base amounts — 18% GST is added on top at checkout & on the invoice.
//
// For sale now: five plans, each with a monthly and a yearly price:
//   IMEs    — annual turnover up to ₹20 lakh (suppliers of services) or ₹40 lakh (suppliers of goods); both categories pay the same
//   Micro Enterprises — annual turnover up to ₹10 crore
//   Small Enterprises — annual turnover up to ₹100 crore
//   Medium Enterprises — annual turnover up to ₹500 crore
//   Utility — a separate plan for utilities in the private or government sector (petrol pumps, banks, public sector organisations, religious places and monuments); no turnover limit
const GST_RATE = 0.18;

const IMES_ELIGIBILITY = 'Annual turnover not more than ₹20 lakh for suppliers of services, or ₹40 lakh for suppliers of goods (both categories, same price)';
const MICRO_ELIGIBILITY = 'Annual turnover not more than ₹10 crore';
const SMALL_ELIGIBILITY = 'Annual turnover not more than ₹100 crore';
const MEDIUM_ELIGIBILITY = 'Annual turnover not more than ₹500 crore';
const UTILITY_ELIGIBILITY = 'A separate plan for utilities in the private or government sector, such as petrol pumps, banks, public sector organisations, and religious places and monuments; no turnover limit';

const PLANS = {
    imes_monthly: {
        type: 'imes_monthly',
        family: 'imes',
        label: 'IMEs Plan (Monthly)',
        description: 'Pincode Partner — IMEs Plan, 1 Month Verified Business Listing',
        eligibility: IMES_ELIGIBILITY,
        base: 189,
        cycleMonths: 1,
        envKey: 'RAZORPAY_PLAN_ID_IMES_MONTHLY',
    },
    imes_yearly: {
        type: 'imes_yearly',
        family: 'imes',
        label: 'IMEs Plan (Yearly)',
        description: 'Pincode Partner — IMEs Plan, 1 Year Verified Business Listing',
        eligibility: IMES_ELIGIBILITY,
        base: 1590,
        cycleMonths: 12,
        envKey: 'RAZORPAY_PLAN_ID_IMES_YEARLY',
    },
    micro_monthly: {
        type: 'micro_monthly',
        family: 'micro',
        label: 'Micro Enterprises (Monthly)',
        description: 'Pincode Partner — Micro Enterprises, 1 Month Verified Business Listing',
        eligibility: MICRO_ELIGIBILITY,
        base: 295,
        cycleMonths: 1,
        envKey: 'RAZORPAY_PLAN_ID_MICRO_MONTHLY',
    },
    micro_yearly: {
        type: 'micro_yearly',
        family: 'micro',
        label: 'Micro Enterprises (Yearly)',
        description: 'Pincode Partner — Micro Enterprises, 1 Year Verified Business Listing',
        eligibility: MICRO_ELIGIBILITY,
        base: 2480,
        cycleMonths: 12,
        envKey: 'RAZORPAY_PLAN_ID_MICRO_YEARLY',
    },
    small_monthly: {
        type: 'small_monthly',
        family: 'small',
        label: 'Small Enterprises (Monthly)',
        description: 'Pincode Partner — Small Enterprises, 1 Month Verified Business Listing',
        eligibility: SMALL_ELIGIBILITY,
        base: 989,
        cycleMonths: 1,
        envKey: 'RAZORPAY_PLAN_ID_SMALL_MONTHLY',
    },
    small_yearly: {
        type: 'small_yearly',
        family: 'small',
        label: 'Small Enterprises (Yearly)',
        description: 'Pincode Partner — Small Enterprises, 1 Year Verified Business Listing',
        eligibility: SMALL_ELIGIBILITY,
        base: 8310,
        cycleMonths: 12,
        envKey: 'RAZORPAY_PLAN_ID_SMALL_YEARLY',
    },
    medium_monthly: {
        type: 'medium_monthly',
        family: 'medium',
        label: 'Medium Enterprises (Monthly)',
        description: 'Pincode Partner — Medium Enterprises, 1 Month Verified Business Listing',
        eligibility: MEDIUM_ELIGIBILITY,
        base: 2140,
        cycleMonths: 1,
        envKey: 'RAZORPAY_PLAN_ID_MEDIUM_MONTHLY',
    },
    medium_yearly: {
        type: 'medium_yearly',
        family: 'medium',
        label: 'Medium Enterprises (Yearly)',
        description: 'Pincode Partner — Medium Enterprises, 1 Year Verified Business Listing',
        eligibility: MEDIUM_ELIGIBILITY,
        base: 17990,
        cycleMonths: 12,
        envKey: 'RAZORPAY_PLAN_ID_MEDIUM_YEARLY',
    },
    utility_monthly: {
        type: 'utility_monthly',
        family: 'utility',
        label: 'Utility Plan (Monthly)',
        description: 'Pincode Partner — Utility Plan, 1 Month Verified Business Listing',
        eligibility: UTILITY_ELIGIBILITY,
        base: 349,
        cycleMonths: 1,
        envKey: 'RAZORPAY_PLAN_ID_UTILITY_MONTHLY',
    },
    utility_yearly: {
        type: 'utility_yearly',
        family: 'utility',
        label: 'Utility Plan (Yearly)',
        description: 'Pincode Partner — Utility Plan, 1 Year Verified Business Listing',
        eligibility: UTILITY_ELIGIBILITY,
        base: 2950,
        cycleMonths: 12,
        envKey: 'RAZORPAY_PLAN_ID_UTILITY_YEARLY',
    },
};

// The old duration plans. NOT for sale any more: they stay only so the businesses that already bought one keep
// their renewals (webhook), invoices and emails working.
const LEGACY_PLANS = {
    monthly: {
        type: 'monthly',
        legacy: true,
        label: 'Monthly Premium Subscription',
        description: 'Pincode Partner — 1 Month Verified Business Listing',
        base: 2390,
        cycleMonths: 1,
        envKey: 'RAZORPAY_PLAN_ID_MONTHLY',
    },
    quarterly: {
        type: 'quarterly',
        legacy: true,
        label: 'Quarterly Premium Subscription',
        description: 'Pincode Partner — 3 Month Verified Business Listing',
        base: 3990,
        cycleMonths: 3,
        envKey: 'RAZORPAY_PLAN_ID_QUARTERLY',
    },
    yearly: {
        type: 'yearly',
        legacy: true,
        label: 'Yearly Premium Subscription',
        description: 'Pincode Partner — 1 Year Verified Business Listing',
        base: 11800,
        cycleMonths: 12,
        envKey: 'RAZORPAY_PLAN_ID_YEARLY',
    },
};

// No sale is running. To run an offer later, add an entry here: { <planType>: { base, startsAt, endsAt, label } }.
// Prices (+GST) apply from startsAt until endsAt and switch back to the normal price by themselves.
const SALES = {};

function getSale(type, at = new Date()) {
    const sale = SALES[type];
    return sale && at >= sale.startsAt && at < sale.endsAt ? sale : null;
}

// Any plan, including the old ones (for renewals / invoices of existing subscribers).
function getPlan(type, at = new Date()) {
    const plan = PLANS[type] || LEGACY_PLANS[type] || LEGACY_PLANS.yearly;
    const sale = getSale(plan.type, at);
    if (!sale) return plan;
    return {
        ...plan,
        regularBase: plan.base,
        base: sale.base,
        onSale: true,
        saleLabel: sale.label,
        saleEndsAt: sale.endsAt,
        description: plan.description + ' (' + sale.label + ' price)',
    };
}

// Only the plans that are for sale now. null for anything else, so an old or made-up plan name can never be charged.
function getSellablePlan(type, at = new Date()) {
    return PLANS[type] ? getPlan(type, at) : null;
}

// base is GST-exclusive; tax is added on top (NOT extracted from an inclusive total).
function gstBreakdown(base) {
    const tax = Math.round(base * GST_RATE * 100) / 100;
    const total = Math.round((base + tax) * 100) / 100;
    return { base, tax, total, rate: GST_RATE };
}

// A new plan uses only its own Razorpay plan (RAZORPAY_PLAN_ID_<PLAN>); the shared RAZORPAY_PLAN_ID is used for the
// old plans only, because it carries a different amount. With none set, checkout falls back to a one-time order.
function getRazorpayPlanId(type) {
    const plan = getPlan(type);
    return process.env[plan.envKey] || (plan.legacy ? process.env.RAZORPAY_PLAN_ID : undefined);
}

// ── What each plan includes. Keep in step with frontend/lib/plans.ts (the page); the bot answers from this. ──
// The 5 basic features are the same in every plan. IMEs, Micro, Small and Medium are a ladder: each has its own 5 features
// and everything of the plans below it. Utility is a separate plan with its own 5.
const FEATURES = {
    basic: [
        "Verified logistics & transport business listing",
        "Aadhaar/DigiLocker, PAN/GST and Face Verification",
        "Digital certificate and visiting card after approval",
        "GST invoice on your email",
        "Found in pincode-wise search, voice, map and AI chat",
    ],
    ladder: ['imes', 'micro', 'small', 'medium'],
    own: {
        imes: [
            "Vehicle & permit document expiry reminders (RC, Insurance, Permit, PUC, Fitness)",
            "Udyam registration reminder",
            "GST and e-way bill due-date reminders",
            "Serviceable pincodes & delivery routes shown on listing",
            "Review-request QR and printable standee for your vehicle or office",
        ],
        micro: [
            "Monthly listing report (views, calls, directions)",
            "Shipment & freight enquiry inbox with WhatsApp or email alerts",
            "Digital freight rate card (per-kg / per-km pricing)",
            "Publish empty truck & vehicle availability, plus offers",
            "Fleet document renewal reminders (RC, insurance, permit)",
        ],
        small: [
            "Higher position in pincode & route search",
            "Bulk freight, courier tie-up and B2B tender alerts",
            "Join Community load-board: post loads, find trucks",
            "More photos and videos of fleet, warehouse and hub",
            "Featured badge on the listing",
        ],
        medium: [
            "Fleet health and compliance score",
            "Monthly shipment & bookings report you can export",
            "Priority support",
            "Invoice, GST bill and e-way bill generation tool",
            "UPI payment link on the listing for freight collection",
        ],
        utility: [
            "List of facilities",
            "Helpline and emergency contacts",
            "Citizen feedback or complaint box",
            "Accessibility details (wheelchair access, parking)",
            "Festival and holiday timing notices, with nearby landmarks",
        ],
    },
};

module.exports = { FEATURES, PLANS, LEGACY_PLANS, SALES, GST_RATE, getPlan, getSellablePlan, getSale, gstBreakdown, getRazorpayPlanId };
