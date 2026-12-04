const path = require("path");
const mammoth = require("mammoth");
const { sanitizeKnowledgeBase } = require("./kbSanitize");

const DOCX_PATH = path.join(
    __dirname,
    "..",
    "DBI_Complete_Knowledge_Base_For_AI_Training.docx"
);

let cachedText = null;
let cachedChunks = null;

// Extracted once and cached in memory since the doc is static per deployment.
const loadKnowledgeBase = async () => {
    if (cachedText !== null) return cachedText;

    try {
        const result = await mammoth.extractRawText({ path: DOCX_PATH });
        // the old plans are removed and the pricing chapter is rebuilt from config/plans.js (see kbSanitize.js)
        cachedText = sanitizeKnowledgeBase(result.value).replace(/\n{3,}/g, "\n\n").trim();
        console.log(`Pincode Partner knowledge base loaded (${cachedText.length} characters)`);
    } catch (error) {
        console.error("Failed to load Pincode Partner knowledge base:", error.message);
        cachedText = "";
    }

    return cachedText;
};

// ─────────────────────────────────────────────────────────────────────────────
// Sending the whole knowledge base (~40,000 tokens) with every AI request is what made each request expensive.
// Instead the document is cut into chunks and only the chunks that match the question (and the last few messages)
// are sent. Matching is plain keyword scoring (tf-idf), no extra AI call.
// ─────────────────────────────────────────────────────────────────────────────
const CHUNK_TARGET = 900; // characters per chunk
const MAX_KB_CHARS = 18000; // ~4,500 tokens sent per request, instead of ~40,000
const OVERVIEW_CHARS = 1800; // the start of the document (what Pincode Partner is) is always included

const STOP = new Set(
    ("a an the is are was were be been am do does did to of in on at for from with and or but if then so as by it its this that these those " +
        "i me my we our you your he she they them his her what which who whom how when where why can could should would will shall may might " +
        "tell please about give show want need know get got let us also any some more many much very just only " +
        "kya hai hain ho hoga hogi hota hoti hote ka ki ke ko me mein se par pe aur ya bhi to toh ye yeh wo woh is isme usme kaise kab kahan kyun " +
        "mujhe mera meri mere aap aapka aapke hum humara kuch koi kar karo kare kijiye batao bataiye batana").split(" ")
);

// a few common question words mapped to the words the document actually uses
const EXPAND = {
    kitna: ["price", "cost", "plan", "fee"],
    kitne: ["price", "cost", "plan", "fee"],
    kitni: ["price", "cost", "plan", "fee"],
    price: ["pricing", "plan", "cost", "fee", "gst"],
    prices: ["pricing", "plan", "cost", "fee", "gst"],
    pricing: ["price", "plan", "cost", "fee", "gst"],
    cost: ["price", "pricing", "plan", "fee"],
    charges: ["price", "plan", "fee"],
    fees: ["price", "plan", "fee"],
    paisa: ["price", "cost", "fee"],
    register: ["registration", "kyc", "listing", "signup"],
    registration: ["register", "kyc", "listing"],
    list: ["listing", "register"],
    verify: ["verification", "kyc", "verified"],
    approval: ["approve", "approved", "kyc"],
    pay: ["payment", "razorpay", "plan"],
    refund: ["refund", "cancel", "policy"],
    contact: ["support", "email", "phone"],
    help: ["support", "contact"],
};

const tokenize = (text) =>
    String(text || "")
        .toLowerCase()
        .split(/[^a-z0-9₹]+/)
        .filter((t) => t.length > 1 && !STOP.has(t));

const buildChunks = (text) => {
    const paras = text.split("\n\n").map((p) => p.trim()).filter(Boolean);
    const chunks = [];
    let cur = "";
    const flush = () => {
        if (cur.trim()) chunks.push(cur.trim());
        cur = "";
    };
    for (const p of paras) {
        const isHeading = p.length < 90 && !/[.:;,]$/.test(p);
        if (cur.length >= CHUNK_TARGET || (isHeading && cur.length >= 400)) flush();
        cur += (cur ? "\n\n" : "") + p;
    }
    flush();
    return chunks.map((t) => {
        const tf = new Map();
        for (const w of tokenize(t)) tf.set(w, (tf.get(w) || 0) + 1);
        return { text: t, tf };
    });
};

const getChunks = async () => {
    if (cachedChunks) return cachedChunks;
    const text = await loadKnowledgeBase();
    cachedChunks = text ? buildChunks(text) : [];
    // document frequency, for the idf weights
    const df = new Map();
    for (const c of cachedChunks) for (const w of c.tf.keys()) df.set(w, (df.get(w) || 0) + 1);
    cachedChunks.df = df;
    return cachedChunks;
};

// The knowledge the AI needs for THIS question: the overview + the best matching chunks, in document order.
const knowledgeFor = async (message, history) => {
    const chunks = await getChunks();
    if (!chunks.length) return "";
    const N = chunks.length;

    // question words (full weight) and the last user messages (half weight, for follow-ups like "and the price?")
    const weights = new Map();
    const addWords = (text, w) => {
        for (const t of tokenize(text)) {
            weights.set(t, Math.max(weights.get(t) || 0, w));
            for (const x of EXPAND[t] || []) weights.set(x, Math.max(weights.get(x) || 0, w * 0.7));
        }
    };
    addWords(message, 1);
    const prevUser = (Array.isArray(history) ? history : []).filter((m) => m && m.role === "user" && m.content).slice(-2);
    for (const m of prevUser) addWords(m.content, 0.5);

    const scored = [];
    chunks.forEach((c, i) => {
        let score = 0;
        for (const [t, w] of weights) {
            const f = c.tf.get(t);
            if (!f) continue;
            const idf = Math.log(1 + N / (chunks.df.get(t) || 1));
            score += w * idf * (1 + Math.log(f));
        }
        if (score > 0) scored.push({ i, score });
    });
    scored.sort((a, b) => b.score - a.score);

    const picked = new Set();
    let used = 0;
    // overview: the first chunk(s) until about OVERVIEW_CHARS
    for (let i = 0; i < chunks.length && used < OVERVIEW_CHARS; i++) {
        picked.add(i);
        used += chunks[i].text.length;
    }
    for (const s of scored) {
        if (picked.has(s.i)) continue;
        const len = chunks[s.i].text.length;
        if (used + len > MAX_KB_CHARS) continue;
        picked.add(s.i);
        used += len;
    }
    return [...picked].sort((a, b) => a - b).map((i) => chunks[i].text).join("\n\n");
};

module.exports = { loadKnowledgeBase, knowledgeFor };
