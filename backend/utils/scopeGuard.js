// Keeps the bot (and the paid AI behind it) on topic. A message that is not about Pincode Partner, businesses / listings, Pincode Partner products,
// plans or the website never reaches the AI: the bot politely says what it can help with instead (no AI cost).
//
// This is deliberately a keyword check, not another AI call:
//   STRONG words: clearly about Pincode Partner -> always allowed.
//   DENY words:   clearly something else (crypto, cricket, recipes, code ...) -> blocked, unless a STRONG word is also there.
//   WEAK words:   could be about Pincode Partner (price, plan, hotel, search ...) -> allowed.
// If a real Pincode Partner question is ever blocked by mistake, add its word to STRONG or WEAK (blocked messages are saved in the chat
// log, so they can be reviewed).

const { fixCommonTypos } = require("./textNormalize");
const { semanticInScope } = require("./scopeSemanticCheck");

const re = (words) => new RegExp("\\b(" + words.join("|") + ")", "i");

const STRONG = re([
    "Pincode Partner", "listing", "listed", "list my", "list your", "business", "dukan", "vyapar", "vyapari",
    "regist", "sign ?up", "kyc", "verif", "certificate", "visiting card", "digilocker", "razorpay", "invoice", "approv",
    "voice search", "ai search", "near me", "around me", "nearby",
    // ERP: a genuine Pincode Partner offering (see the ERP Quote Request form on Mapping Plans) —
    // always in scope on its own, regardless of what else the message says.
    "\\berp\\b", "enterprise resource planning",
]);

const DENY = re([
    "bitcoin", "crypto", "ethereum", "stock market", "sensex", "nifty", "share price", "mutual fund", "forex", "lottery", "horoscope", "rashifal",
    "cricket", "ipl", "football", "fifa", "match score", "world cup", "movie", "film", "song", "lyrics", "web series", "netflix", "actor", "actress",
    "recipe", "weather", "temperature today", "joke", "poem", "kahani", "story", "shayari", "riddle",
    "python", "javascript", "java ", "html", "css", "react", "sql", "c\\+\\+", "write a code", "write code", "program for", "algorithm", "debug",
    "translate", "grammar", "essay", "homework", "assignment", "solve", "equation", "calculate", "maths", "math problem",
    "capital of", "president of", "prime minister", "chief minister", "election", "war between", "history of", "who invented", "who is the",
    "quantum", "physics", "chemistry", "biology", "calories", "lose weight", "diet plan", "workout", "dating", "girlfriend", "boyfriend",
    "chatgpt", "openai", "gemini", "grok", "write a", "tell me about yourself",
]);

const WEAK = re([
    "bharat", "shop", "store", "company", "firm", "account", "password", "otp", "login", "log ?in", "sign ?in", "dashboard", "gallery", "catalog",
    "gst", "aadhaar", "aadhar", "pan card", "plan", "pricing", "price", "prices", "rate", "fee", "fees", "charge", "payment", "pay ", "refund",
    "cancel", "discount", "offer", "sale", "diwali", "subscription", "monthly", "quarterly", "yearly", "annual", "free", "trial", "paisa", "rupee", "rs ",
    "search", "find ", "category", "categories", "map", "route", "direction", "location",
    "community", "event", "summit", "news", "android", "play store", "website", "platform", "scan", "camera",
    "support", "contact", "email", "customer care", "complaint", "report error", "enquiry", "inquiry", "advert", "promot", "boost", "visibility", "badge", "lead",
    "hotel", "restaurant", "cafe", "hospital", "clinic", "doctor", "dentist", "school", "college", "gym", "salon", "spa", "pharmacy", "medical", "mechanic",
    "plumber", "electrician", "taxi", "cab", "bank", "atm", "petrol", "repair", "tutor", "coaching", "wedding", "catering", "furniture", "jewel", "grocery",
    "kirana", "boutique", "travel", "tour", "lawyer", "advocate", "ca ", "accountant", "contractor", "courier", "builder", "interior",
    // logistics / goods-transport domain words — "courier" alone missed real customer phrasing
    // like "door-to-door delivery", "parcel", "truck rental", "packers and movers".
    "delivery", "parcel", "shipment", "shipping", "cargo", "freight", "logistic", "transport", "relocation", "shifting",
    "packer", "mover", "warehous", "consignment", "pickup", "door", "trucking", "fleet",
    // facility / capability words a real customer names when searching ("insurance wala
    // transporter", "COD courier", "tracking milta hai", "container truck", "FTL/PTL load") —
    // these now have real searchable data on LogisticsProfile but were missing from scope.
    "insur", "\\bcod\\b", "cash on delivery", "\\btrack", "proof of delivery", "\\bpod\\b",
    "reverse logistic", "return pickup", "refrigerat", "reefer", "cold storage", "cold chain",
    "container", "trailer", "flatbed", "closed body", "open body", "mini truck", "tata ace",
    "two.?wheeler", "three.?wheeler", "\\bftl\\b", "\\bptl\\b", "full truck", "part truck",
    "full load", "part load", "bulk cargo", "palletised", "palletized", "oversized", "odc",
    "fragile", "temperature.?controlled", "temperature.?sensitive", "hazardous goods",
    "custom clearance", "customs clearance", "import", "export", "cross.?border", "multimodal",
    "air freight", "sea freight", "rail freight", "freight forward", "own fleet", "broker",
    "aggregator", "3pl", "cross.?dock", "e-commerce logistic", "fulfilment", "fulfillment",
    "bonded warehouse", "rfq", "quotation", "truck",
    // indirect ways a logistics business owner describes wanting an ERP / business-management
    // system without ever saying "ERP" (see the ERP Quote Request feature on Mapping Plans) —
    // "I need one system to handle billing and dispatch for my whole operation" etc.
    "dispatch", "billing", "operations", "spreadsheet", "digital system",
    "manage.{0,20}(my |the |entire |whole )?(business|company|operations|fleet|everything)",
    "automate.{0,15}(my |the )?(business|operations)",
    // business listing detail that is not a facility per se but still a real, askable attribute —
    // open/closed status, catalog/products, business description, service area tags.
    "khula", "khuli", "band hai", "open now", "working hours", "timing", "business hours",
    "menu", "product", "description", "keyword", "service area", "turnover", "established",
]);

const wordCount = (s) => String(s || "").trim().split(" ").filter(Boolean).length;

// A short follow-up that carries no topic of its own ("why?", "tell me more", "and the price?", "kaise?") —
// stays in the running conversation. Deliberately a tight, closed list: anything with an actual new topic
// or name in it (e.g. "Amazon Prime?") does NOT match this and falls through to the normal STRONG/DENY/WEAK
// checks below, so conversation history can never by itself excuse an otherwise out-of-scope question.
const CONTINUATION = /^(why|how|more|and|then|ok|okay|really|seriously|explain|go on|go ahead|kyun|kyu|aur|kaise|kitna|kitne|kitni|kab|kahan|konsa|kaunsa|price|and the price|iske baad|uske baad|phir)\??$/i;

// Shared by both exports below. Returns true/false when STRONG, DENY, WEAK or a short CONTINUATION
// confidently decides it, or null when scopeGuard genuinely has no opinion either way — that null
// case is the only one isInScopeAI ever consults the AI for; DENY's "clearly something else" block
// and STRONG/WEAK's "clearly in scope" allow both still win outright, exactly as before, no AI call.
const classify = (text, history) => {
    if (STRONG.test(text)) return true;
    if (DENY.test(text)) return false;
    if (WEAK.test(text)) return true;
    if (Array.isArray(history) && history.length > 0 && wordCount(text) <= 3 && CONTINUATION.test(text.trim())) return true;
    return null;
};

// true: the message may go on (bank / search / AI). false: it is outside Pincode Partner.
// Synchronous, free, instant — unchanged in behaviour from before: the undetermined (null) case
// below still defaults to false here, exactly as it always has.
exports.isInScope = (message, history) => {
    const text = fixCommonTypos(String(message || ""));
    const verdict = classify(text, history);
    return verdict === null ? false : verdict;
};

// Same keyword check first (free, instant, decides the vast majority of real traffic exactly like
// isInScope above) — only when it is genuinely undetermined does this consult the learned
// scope-cache / a single AI classification (see utils/scopeSemanticCheck.js), so a message that is
// really about Pincode Partner — just phrased with a typo, a synonym, or wording these fixed
// keyword lists never anticipated — is not wrongly refused before anything downstream (search, FAQ
// matching, the general AI) ever gets a chance to help it. Needs `req` for the AI budget; without
// one (or if the AI call can't be made this round) this safely falls back to the same false default
// as isInScope, never silently treating an unresolved case as in-scope.
exports.isInScopeAI = async (message, history, req) => {
    const text = fixCommonTypos(String(message || ""));
    const verdict = classify(text, history);
    if (verdict !== null) return verdict;
    const aiVerdict = await semanticInScope(text, req);
    return aiVerdict === true;
};
