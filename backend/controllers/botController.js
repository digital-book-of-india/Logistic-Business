const { primaryClient, secondaryClient, MODEL, FAST_MODEL } = require("../config/openai");
const { knowledgeFor } = require("../utils/knowledgeBase");
const { getFedKnowledge, logUnanswered } = require("./botKnowledgeController");
const ChatLog = require("../models/ChatLog");
const Message = require("../models/BotMessage");
const Conversation = require("../models/BotConversation");
const Business = require("../models/Business");
const LogisticsProfile = require("../models/LogisticsProfile");
const { PLANS, GST_RATE, getPlan } = require("../config/plans");
const planFeatures = require("../utils/planFeatures");
const { COUNTERGUARD_KNOWLEDGE, WATCHGUARD_KNOWLEDGE, SECURITY_PRODUCTS_RULES } = require("../utils/productKnowledge");
const { RAKSHAK_KNOWLEDGE } = require("../utils/rakshakKnowledge");
const { TRIPKHATA_KNOWLEDGE } = require("../utils/tripKhataKnowledge");
const { YAADDILAO_KNOWLEDGE } = require("../utils/yaadDilaoKnowledge");
const { HERCARE_KNOWLEDGE } = require("../utils/herCareKnowledge");
const { pricingPrompt, loadPrices } = require("./productPricingController");
const { franchisePrompt, FRANCHISE_GATE } = require("../utils/franchiseKnowledge");
const { getLearned, saveLearned } = require("../utils/learnedAnswers");
const { STAFFYPIE_GATE, staffypieKnowledge } = require("../utils/staffypieKnowledge");
const { matchCanned, productsNeeded, PRODUCT_INDEX, searchReply, outOfScopeReply } = require("../utils/cannedAnswers");
const { isInScope } = require("../utils/scopeGuard");
const { takeAiBudget } = require("../utils/aiBudget");
const { fixCommonTypos } = require("../utils/textNormalize");

// Only the product knowledge the question needs goes to the AI (the rest is a one-line index). Saves a lot of tokens.
const PRODUCT_BLOCKS = {
  counterguard: () => COUNTERGUARD_KNOWLEDGE,
  watchguard: () => WATCHGUARD_KNOWLEDGE,
  rakshak: () => RAKSHAK_KNOWLEDGE,
  hercare: () => HERCARE_KNOWLEDGE,
  medimate: () => MEDIMATE_KNOWLEDGE,
  tripkhata: () => TRIPKHATA_KNOWLEDGE,
  yaaddilao: () => YAADDILAO_KNOWLEDGE,
};
const buildProductBlocks = (message, history) => {
  const need = productsNeeded(message, history);
  const parts = [];
  if (need.has("counterguard") || need.has("watchguard")) parts.push(SECURITY_PRODUCTS_RULES);
  for (const k of need) parts.push(PRODUCT_BLOCKS[k]());
  return parts.join("\n\n");
};
// Franchise page content is added only when the conversation is about franchise / multi-location.
const franchiseBlock = async (message, history) => {
  const recent = [message, ...(Array.isArray(history) ? history.slice(-4).map((m) => (m && m.content) || "") : [])].join(" ");
  return (
    (FRANCHISE_GATE.test(recent) ? "\n" + (await franchisePrompt()) + "\n" : "") +
    (STAFFYPIE_GATE.test(recent) ? "\n" + staffypieKnowledge() + "\n" : "")
  );
};
const { MEDIMATE_KNOWLEDGE } = require("../utils/mediMateKnowledge");

const TITLE_MAX_LEN = 60;
const titleFromMessage = (message) =>
  message.trim().length > TITLE_MAX_LEN
    ? `${message.trim().slice(0, TITLE_MAX_LEN)}…`
    : message.trim();

const MAX_HISTORY = 6; // earlier messages are rarely needed and every one is paid for on each AI request
// The model appends this when a DBI-specific question is not covered by the data it was given,
// so the question lands in the team's "unanswered" list. It is stripped before the user sees it.
const NO_DATA_MARKER = "[[NO_DATA]]";

const LANGUAGE_HINT = {
  en: "Reply in English only.",
  hi: "Reply in Hindi only (Devanagari script).",
  auto: "Reply in the same language the user just wrote in (English, Hindi, or Hinglish) — mirror their style.",
};

// ── Facts that are true NOW and override the (older) knowledge-base document ─────────────────────────
const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");
const planLine = (type) => {
  const p = getPlan(type);
  const base = `${p.label}: ${rupees(p.base)} + ${Math.round(GST_RATE * 100)}% GST (${rupees(Math.round(p.base * (1 + GST_RATE)))} total), ${p.cycleMonths} month${p.cycleMonths > 1 ? "s" : ""}${p.eligibility ? `, for: ${p.eligibility}` : ""}`;
  if (!p.onSale) return base;
  const soon = p.saleEndsAt - Date.now() <= 45 * 86400 * 1000;
  const ends = soon ? `, sale ends ${new Date(p.saleEndsAt - 1).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}` : "";
  return `${base} — ${p.saleLabel}, was ${rupees(p.regularBase)}${ends}`;
};

const buildCurrentFacts = () => `CURRENT FACTS — these are authoritative and OVERRIDE the knowledge base wherever they differ:
- Pincode Partner is LIVE. The public launch has already happened: approved business listings are publicly visible and searchable right now (home page search, the Search page and the Search-on-Map page). NEVER say the platform is "pre-launch", never say listings start or go public on any future date, and never mention "1st October" or "11th October" as a launch/listing date.
- Listing a business now happens in two phases:
  1) Identity + Contact (2 steps), then choose a plan, accept the Terms & Conditions and pay. A basic listing is created and an email with the GST invoice and a "complete your KYC" link is sent.
  2) KYC: Operations, Verification (DigiLocker/Aadhaar), Additional Documents (PAN/GST), Face Verification, Gallery and Community. Logging in after paying opens the "Please complete your KYC" page directly.
  After the KYC is submitted our team verifies the details and the approval is done within 3 to 4 days. Until the listing is approved the business cannot log in; the certificate and the digital visiting card are provided after approval.
- Plans (all prices exclude GST; current live prices including any active sale discount): ${Object.keys(PLANS).map(planLine).join("; ")}. There are only these plans: IMEs, Micro Enterprises, Small Enterprises, Medium Enterprises and Utility, each monthly or yearly. These are the Pincode Partner business LISTING plans. The Pincode Partner Franchise has its own, different franchise plans (Business Onboarding, Security Franchise, HRMS Franchise and Custom): never mix the two. When the user says only 'plan' or 'plans' they mean the listing plans; when they say 'franchise plan' they mean the franchise plans. There is no quarterly plan and no sale running. Do not mention or invent any other plan, tier or price. The plan to choose depends on the business's annual turnover (Utility is a separate plan for utilities in the private or government sector, such as petrol pumps, banks, public sector organisations, and religious places and monuments, with no turnover limit).
- Plan features (what each plan includes; the same as the Mapping Plans page): ${planFeatures.prompt()} Answer questions about plan features only from this; if a feature is not listed, say it is not part of any plan.
- Customers can search any listing for free. If a user asks you to find or show businesses (for example "restaurants in Delhi", "hotels near Connaught Place", or a business name), the app shows matching listings as cards under your reply when it finds any.`;

// ── Live listing search (public, approved listings only) ─────────────────────────────────────────────
const STOP_WORDS = new Set([
  "the", "a", "an", "in", "at", "of", "for", "to", "on", "me", "my", "i", "is", "are", "any", "some", "please", "pls",
  "show", "find", "search", "list", "give", "get", "near", "nearby", "around", "best", "top", "good", "looking", "look",
  "want", "need", "can", "you", "u", "and", "or", "with", "from", "which", "where", "there", "here", "ok", "dbi",
  // hinglish
  "mujhe", "mereko", "humko", "hume", "mere", "meri", "mera", "ek", "koi", "kuch", "me", "mein", "main", "ka", "ki", "ke", "kya", "hai", "hain",
  "dikhao", "dikha", "dikhana", "batao", "bataiye", "bata", "chahiye", "dhundo", "dhundh", "wala", "wale", "wali", "ya",
  "aur", "kahan", "kaha", "konsa", "kaunsa", "sabse", "accha", "acha", "achha", "paas", "pass", "ke", "liye", "nazdeek", "aas", "aaspaas",
  "listing", "listings", "kab", "se", "start", "starts", "when", "date", "live", "available", "business", "businesses",
  // generic filler that matches almost any business's boilerplate "Service Provider" tag, not a real topic word
  "provide", "provides", "provider", "providers", "offer", "offers", "company", "companies",
]);
const PLATFORM_QUESTION = /\b(pricing|price|prices|plans?|register|registration|kyc|payment|pay|login|log in|sign ?up|invoice|certificate|refund|subscription|gst|support|business suites|mapping plan|launch|kab|when|how (do|to|can)|what is|what's|kya hai)\b/i;
const SEARCH_INTENT = /\b(search|find|show|list|looking for|look for|near(by)?|around|best|top|where|recommend|suggest|dhund\w*|dikha\w*|batao|bataiye|chahiye|kahan|konsa|kaunsa|koi)\b/i;
// name, category and place only: the free-text keywords are generic marketing phrases ("salon appointment" on a travel agency) and would give wrong matches
const SEARCH_FIELDS = ["businessName", "brandName", "businessCategory", "subcategory", "natureOfBusiness", "city", "state", "area", "locality", "landmark"];
// used only for the single-word relaxed fallback below: businessName/brandName are free text set by owners
// and can coincidentally contain an unrelated word (e.g. "Fun N Food Village" matching a "chinese food" search
// even though it's an amusement park, not a restaurant) — so the loose fallback only trusts curated fields.
// Location fields (city/area/landmark/...) are deliberately left out here too: when a query like "gym near
// Malviya Nagar" or "temple near Connaught Place" has no exact match, relaxing to just the place name matches
// ANY business in that area regardless of type (e.g. an auto service shop for a "gym" search) — worse than no
// result at all. The relaxed fallback only ever matches on what KIND of business it is, never just where it is.
const FALLBACK_FIELDS = ["businessCategory", "subcategory", "natureOfBusiness"];
// Relevance weight per field for the ranked relaxed-fallback search below: businessCategory is
// shared boilerplate (every logistics business is tagged "Logistics & Transportation", so matching
// it alone is a weak signal — e.g. it must not let a cold-storage warehouse tie with an actual
// truck/road carrier just because both share the category name). servicesOffered is the business's
// own specific, curated service list — the strongest signal — so it outweighs the rest.
const FIELD_WEIGHTS = {
  businessCategory: 0.5,
  subcategory: 1,
  natureOfBusiness: 1,
  serviceCoverage: 0.5,
  cargoTypesHandled: 1,
  servicesOffered: 1.5,
};
// doorToDoorService is a boolean capability flag, not a named service a business advertises —
// weaker evidence than an actual "Door-to-door delivery" entry in servicesOffered (full 1.5
// weight), so a warehousing-only company that merely CAN deliver to a doorstep does not rank
// level with a business whose own service list names the capability.
const DOOR_TO_DOOR_WEIGHT = 0.75;
// When the query names a real place (so it implies a specific inter-city/inter-state route),
// a carrier whose own coverage reaches Pan-India/International is the better-fit answer over one
// that only serves a single local city — added after a real test showed local-only couriers
// out-ranking genuinely Pan-India carriers for a "Delhi to Punjab" style query.
const COVERAGE_MATCH_BONUS = 2;
// Guarantees a business the exact/typo-corrected pass already matched by name/category never
// gets scored to 0 and dropped just because it has no LogisticsProfile for the weighted fields
// below to find anything in — a literal name match is a real result on its own.
const EXACT_MATCH_FLOOR = 1;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Short tokens ("gym", "spa") must match a whole word, or "cat" would match "category".
// Longer tokens match as a PREFIX so "shop" finds "Shopping", "restaurant" finds "Restaurants",
// "hotel" finds "Hotels" — plain suffix-only (s|es)? handling was too narrow for real category names.
const PREFIX_MATCH_MIN_LEN = 4;
const tokenPattern = (t) =>
  t.length >= PREFIX_MATCH_MIN_LEN ? `\\b${escapeRegex(t)}\\w*\\b` : `\\b${escapeRegex(t)}\\b`;

// A hand-picked list of true industry synonyms — customer phrasing ("packers and movers") vs a
// logistics business's own wording for the identical real service ("household shifting",
// "relocation"). This only widens which of a business's EXISTING, already-stored services a
// search token is allowed to match; it never invents a service a business doesn't already list.
const SEARCH_SYNONYMS = {
  mover: ["shift", "relocat"],
  packer: ["shift", "relocat"],
};
const tokenPatterns = (t) => {
  const patterns = [tokenPattern(t)];
  if (SEARCH_SYNONYMS[t]) patterns.push(`\\b(${SEARCH_SYNONYMS[t].map(escapeRegex).join("|")})\\w*\\b`);
  return patterns;
};

const searchTokens = (message) =>
  String(message || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s&'-]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^['-]+|['-]+$/g, ""))
    .filter((w) => w && w.length > 1 && !STOP_WORDS.has(w))
    .map((w) => (w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w))
    .slice(0, 6);

const publicListing = (b) => ({
  id: String(b._id),
  name: b.brandName || b.businessName,
  category: b.businessCategory || "",
  city: b.city || "",
  state: b.state || "",
  address: b.registeredOfficeAddress || b.fullAddress || "",
  phone: b.primaryContactNumber || "",
  coverImage: b.coverImage || "",
  verified: !!b.isVerified,
});

// Logistics partners are normal businesses plus a LogisticsProfile (services, coverage, pricing...).
// The bot attaches those details so it can answer from them and the cards can show them, exactly
// like the /logistics-partners page. Pricing is always indicative, never a final quote.
const logisticsPricing = (entries = []) => {
  const fixed = entries.find((e) => (e.rateType === "Fixed price" || e.rateType === "Starting from") && e.amount);
  if (fixed) return `${fixed.rateType === "Starting from" ? "Starting from " : ""}₹${fixed.amount}${fixed.pricingUnit ? " / " + fixed.pricingUnit : ""} (indicative)`;
  const range = entries.find((e) => e.rateType === "Price range" && e.minPrice && e.maxPrice);
  if (range) return `₹${range.minPrice}–₹${range.maxPrice}${range.pricingUnit ? " / " + range.pricingUnit : ""} (indicative)`;
  return "Request a quote";
};

const attachLogistics = async (listings) => {
  try {
    const ids = listings.filter((l) => /logistics/i.test(l.category)).map((l) => l.id);
    if (!ids.length) return listings;
    const profiles = await LogisticsProfile.find({ business: { $in: ids }, profileStatus: "submitted" })
      .select("business servicesOffered serviceCoverage doorToDoorService insurance pricingEntries")
      .lean();
    const byBiz = new Map(profiles.map((p) => [String(p.business), p]));
    return listings.map((l) => {
      const p = byBiz.get(l.id);
      if (!p) return l;
      return {
        ...l,
        logistics: {
          services: (p.servicesOffered || []).slice(0, 6),
          coverage: p.serviceCoverage || [],
          doorToDoor: !!p.doorToDoorService,
          insured: p.insurance === "Transit insurance available",
          pricing: logisticsPricing(p.pricingEntries),
        },
      };
    });
  } catch (err) {
    console.error("Bot logistics attach failed:", err.message);
    return listings;
  }
};

// ── Typo tolerance: users very often misspell category AND place words phonetically
// (e.g. "restuarant"/"resturant" for "restaurant", "dehli"/"deli" for "delhi"). Exact/prefix
// regex matching alone silently returns zero results for these, so when the first pass finds
// nothing we try to spell-correct tokens against the real category and place words that exist
// in the live database and retry once.
let correctionDictCache = { words: [], ts: 0 };
const CORRECTION_DICT_TTL_MS = 10 * 60 * 1000;
// "landmark" is deliberately excluded: it's a free-text description ("Opposite Dilli Haat"),
// not a clean place name, and a stray word inside it would wrongly look like a "real" word that
// needs no correction (e.g. a landmark mentioning "Dilli" blocked "dilli" -> "delhi" correction).
const CORRECTION_DICT_FIELDS = ["businessCategory", "subcategory", "natureOfBusiness", "city", "state", "area", "locality"];

const loadCorrectionDictionary = async () => {
  const now = Date.now();
  if (correctionDictCache.words.length && now - correctionDictCache.ts < CORRECTION_DICT_TTL_MS) {
    return correctionDictCache.words;
  }
  const rows = await Business.find({ approvalStatus: "approved", isActive: true })
    .select(CORRECTION_DICT_FIELDS.join(" "))
    .lean();
  const words = new Set();
  for (const r of rows) {
    for (const f of CORRECTION_DICT_FIELDS) {
      String(r[f] || "")
        .toLowerCase()
        .split(/[^a-z]+/)
        .forEach((w) => {
          if (w.length >= PREFIX_MATCH_MIN_LEN) words.add(w);
        });
    }
  }
  correctionDictCache = { words: [...words], ts: now };
  return correctionDictCache.words;
};

// Place-only subset (city/state/area/locality — not category words) of the same dictionary, so
// the fallback search below can tell "the user named a place we couldn't exactly match" apart
// from "the user named no place at all, we just broadened to related services" — the two need
// different, honest reply wording (one can say "not in that area", the other must not).
const PLACE_DICT_FIELDS = ["city", "state", "area", "locality"];
let placeDictCache = { words: new Set(), ts: 0 };
const loadPlaceDictionary = async () => {
  const now = Date.now();
  if (placeDictCache.words.size && now - placeDictCache.ts < CORRECTION_DICT_TTL_MS) return placeDictCache.words;
  const rows = await Business.find({ approvalStatus: "approved", isActive: true }).select(PLACE_DICT_FIELDS.join(" ")).lean();
  const words = new Set();
  for (const r of rows) {
    for (const f of PLACE_DICT_FIELDS) {
      String(r[f] || "")
        .toLowerCase()
        .split(/[^a-z]+/)
        .forEach((w) => {
          if (w.length >= PREFIX_MATCH_MIN_LEN) words.add(w);
        });
    }
  }
  placeDictCache = { words, ts: now };
  return words;
};

const levenshtein = (a, b) => {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
};

const closestCategoryWord = (token, dictionary) => {
  const maxDist = token.length <= 4 ? 1 : token.length <= 8 ? 2 : 3;
  let best = null;
  let bestDist = Infinity;
  for (const w of dictionary) {
    if (Math.abs(w.length - token.length) > maxDist) continue;
    // A genuine typo almost never changes the very first letter ("restuarant"->"restaurant",
    // "dehli"->"delhi"); requiring it to match blocks unsafe cross-word corrections where an
    // unrelated word just happens to be spelled similarly (e.g. "minister" is edit-distance 2
    // from "canteen"-like category words) without losing real typo tolerance.
    if (w[0] !== token[0]) continue;
    const d = levenshtein(token, w);
    if (d < bestDist) {
      bestDist = d;
      best = w;
    }
  }
  return bestDist > 0 && bestDist <= maxDist ? best : null;
};

// A listing with no cover photo isn't shown to visitors (bot cards show a photo); the owner
// still sees it in their own dashboard, just not surfaced here.
const HAS_COVER_IMAGE = { coverImage: { $nin: [null, ""] } };

const findListings = async (tokens, limit = 5) => {
  if (!tokens.length) return { listings: [], locationRelaxed: false };
  const base = { approvalStatus: "approved", isActive: true, ...HAS_COVER_IMAGE };
  const forTokens = (list, fields = SEARCH_FIELDS) => ({
    ...base,
    $and: list.map((t) => ({ $or: fields.map((f) => ({ [f]: { $regex: tokenPattern(t), $options: "i" } })) })),
  });
  const select = "businessName brandName businessCategory city state registeredOfficeAddress fullAddress primaryContactNumber coverImage isVerified";

  // all words must match; if nothing matches, try spell-correcting tokens against real
  // category words. The spell-corrected tokens (not the raw, possibly misspelled ones) are used
  // for everything below — correcting a token but then still searching with its original typo
  // defeats the correction entirely.
  // A small buffer above `limit` is fetched here (not just `limit` itself) so that when a name
  // match pulls in a mix of full Logistics Partner listings (services + indicative pricing) and
  // plain directory entries with no such profile, the profiled ones can be promoted to the front
  // before the final slice below — otherwise which ones happen to lead is just DB insertion order.
  const fetchBuffer = Math.max(limit, 15);
  let rows = await Business.find(forTokens(tokens)).select(select).limit(fetchBuffer).lean();
  let bestTokens = tokens;
  let exactMatch = rows.length > 0;

  if (!rows.length) {
    const dictionary = await loadCorrectionDictionary();
    const corrected = tokens.map((t) =>
      t.length >= PREFIX_MATCH_MIN_LEN ? closestCategoryWord(t, dictionary) || t : t
    );
    if (corrected.some((t, i) => t !== tokens[i])) {
      bestTokens = corrected;
      rows = await Business.find(forTokens(corrected)).select(select).limit(fetchBuffer).lean();
      exactMatch = rows.length > 0;
    }
  }

  // A logistics business's real service detail (e.g. SAM Aashirwad's "Door-to-door delivery",
  // Quickcom's "Same-day delivery", Biswa Express's "Documents / parcels", or any priced service
  // in its pricingEntries) lives on its LogisticsProfile, not the thin Business.subcategory tag —
  // so it is searched here TOO, even when the exact pass above already found rows by business
  // NAME alone (e.g. "Nikunj Cargo PACKERS AND MOVERS"). Otherwise a same-domain business that
  // only names the service on its profile, not its name or category (e.g. Shree Transport's
  // "Household shifting"), would never be considered alongside a name match — a real gap found
  // in testing: "packers and movers" matched only businesses with that literal name.
  //
  // Candidates are RANKED by how many distinct tokens each one actually matches (and how
  // specific a field it matched on — see FIELD_WEIGHTS), so a business matching two or three of
  // the user's words outranks one matching only a single, generic, shared word (e.g. every
  // logistics business says "Transportation") — otherwise DB insertion order decided the result,
  // which could surface an unrelated business ahead of the one that actually fits.
  let locationRelaxed = false;
  let serviceExpanded = false;
  const candidateTokens = bestTokens.filter((t) => t.length >= 4);
  // Known up front (cheap, cached) so scoring can use it: when the query itself names a real
  // place (e.g. "Delhi to Punjab"), it implies an inter-city/inter-state need, so a carrier whose
  // own coverage is Pan-India/International is a better fit than a local-city-only one — real gap
  // found in testing, where local-only couriers out-ranked Pan-India carriers for such a query.
  const placeWords = candidateTokens.length ? await loadPlaceDictionary() : new Set();
  const queryNamesPlace = candidateTokens.some((t) => placeWords.has(t));
  if (candidateTokens.length) {
    const doorTokenPresent = candidateTokens.some((t) => /^door/i.test(t));
    const profileOrClauses = candidateTokens.flatMap((t) =>
      tokenPatterns(t).flatMap((pat) => [
        { servicesOffered: { $regex: pat, $options: "i" } },
        { serviceCoverage: { $regex: pat, $options: "i" } },
        { cargoTypesHandled: { $regex: pat, $options: "i" } },
        { "pricingEntries.serviceName": { $regex: pat, $options: "i" } },
      ])
    );
    if (doorTokenPresent) profileOrClauses.push({ doorToDoorService: true });
    const matchedProfiles = await LogisticsProfile.find({ profileStatus: "submitted", $or: profileOrClauses })
      .select("business servicesOffered serviceCoverage cargoTypesHandled doorToDoorService pricingEntries.serviceName")
      .limit(30)
      .lean();
    const poolB = matchedProfiles.length
      ? await Business.find({ ...base, _id: { $in: matchedProfiles.map((p) => p.business) } })
          .select(`${select} subcategory natureOfBusiness`)
          .lean()
      : [];

    // The broad, category-only net (FALLBACK_FIELDS, no business name needed) is only cast when
    // the exact pass above found nothing — when it already found rows by name, we only need to
    // SUPPLEMENT them with profile matches (poolB), not widen the net further.
    let poolA = [];
    if (!exactMatch) {
      const relaxedQuery = {
        ...base,
        $or: candidateTokens.flatMap((t) => tokenPatterns(t).flatMap((pat) => FALLBACK_FIELDS.map((f) => ({ [f]: { $regex: pat, $options: "i" } })))),
      };
      poolA = await Business.find(relaxedQuery).select(`${select} subcategory natureOfBusiness`).limit(30).lean();
    }

    // Businesses the exact/typo-corrected pass already matched (by name, category, etc.) are a
    // real match in their own right, even when they carry no LogisticsProfile for the weighted
    // scoring below to find anything in — keep them included instead of letting the profile-based
    // score (0 for them) silently drop a literal "Packers and Movers"-named business.
    const originalRowIds = new Set(rows.map((r) => String(r._id)));
    const poolById = new Map();
    for (const b of [...rows, ...poolA, ...poolB]) poolById.set(String(b._id), b);
    const pool = [...poolById.values()];

    if (pool.length > rows.length) {
      const logisticsIds = pool.filter((b) => /logistics/i.test(b.businessCategory || "")).map((b) => b._id);
      const extraProfiles = logisticsIds.length
        ? await LogisticsProfile.find({ business: { $in: logisticsIds } })
            .select("business servicesOffered serviceCoverage cargoTypesHandled doorToDoorService pricingEntries.serviceName")
            .lean()
        : [];
      const profileByBiz = new Map([...matchedProfiles, ...extraProfiles].map((p) => [String(p.business), p]));

      const fieldText = (b, profile, field) => {
        if (field === "businessCategory" || field === "subcategory" || field === "natureOfBusiness") {
          const v = b[field];
          return Array.isArray(v) ? v.join(" ") : String(v || "");
        }
        if (!profile) return "";
        if (field === "servicesOffered") {
          const priced = (profile.pricingEntries || []).map((p) => p.serviceName).filter(Boolean);
          return [...(profile.servicesOffered || []), ...priced].join(" ");
        }
        return (profile[field] || []).join(" ");
      };
      // doorToDoorService is a boolean capability flag, not a named service — scored separately
      // at a lower weight (see DOOR_TO_DOOR_WEIGHT) instead of folded into servicesOffered text
      // at full weight, so a warehousing-only business that merely CAN deliver to a doorstep
      // doesn't rank level with one whose own service list names the capability.
      const scored = pool.map((b) => {
        const profile = profileByBiz.get(String(b._id));
        const score = candidateTokens.reduce((sum, t) => {
          const patterns = tokenPatterns(t).map((pat) => new RegExp(pat, "i"));
          let best = /^door/i.test(t) && profile && profile.doorToDoorService ? DOOR_TO_DOOR_WEIGHT : 0;
          for (const [field, weight] of Object.entries(FIELD_WEIGHTS)) {
            if (weight > best) {
              const text = fieldText(b, profile, field).toLowerCase();
              if (patterns.some((p) => p.test(text))) best = weight;
            }
          }
          return sum + best;
        }, 0) +
          (queryNamesPlace && profile && /pan india|international|inter-?state/i.test((profile.serviceCoverage || []).join(" ")) ? COVERAGE_MATCH_BONUS : 0) +
          (originalRowIds.has(String(b._id)) ? EXACT_MATCH_FLOOR : 0);
        return { b, score };
      });
      scored.sort((a, b) => b.score - a.score);
      rows = scored.filter((s) => s.score > 0).slice(0, fetchBuffer).map((s) => s.b);

      // Honest reply wording: only claim "no exact match in that area" when the user actually
      // named a real place we couldn't confirm — otherwise (we just broadened past an exact
      // keyword/name match to related services) say so without inventing an "area" claim.
      if (!exactMatch) {
        if (queryNamesPlace) locationRelaxed = true;
        else serviceExpanded = true;
      } else {
        serviceExpanded = true;
      }
    }
  }

  // Whichever pass produced `rows`, promote businesses that carry a full Logistics Partner
  // profile (services + indicative pricing) ahead of plain directory entries that only matched
  // by name/category and have no such detail (e.g. a generic "Packers and Movers" listing with
  // no LogisticsProfile at all) — then cut to the requested `limit`. Nothing is hidden or
  // invented; this only decides which of the real matches leads.
  if (rows.length > 1) {
    const ids = rows.map((r) => r._id);
    const profiledIds = new Set(
      (await LogisticsProfile.find({ business: { $in: ids }, profileStatus: "submitted" }).select("business").lean()).map((p) =>
        String(p.business)
      )
    );
    if (profiledIds.size && profiledIds.size < rows.length) {
      rows = [...rows].sort((a, b) => Number(profiledIds.has(String(b._id))) - Number(profiledIds.has(String(a._id))));
    }
  }
  rows = rows.slice(0, limit);
  return { listings: await attachLogistics(rows.map(publicListing)), locationRelaxed, serviceExpanded };
};

// Matches an explicit ask for the user's own location ("near me", "mere paas", "aas paas", ...) —
// GPS is only ever used when this matches, never on every message.
const NEAR_ME_INTENT = /\b(near\s*me|nearby\s*me|around\s*me|close\s*to\s*me|my\s*(current\s*)?location|current\s*location|my\s*area|mere\s*(aas\s*)?paa?s|aas\s*paa?s|aaspa+s|paa?s\s*mein|mere\s*nazdeek|nazdeek\s*mein)\b/i;

const toRad = (deg) => (deg * Math.PI) / 180;
const distanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
// widen progressively so a thin area still returns the closest few results instead of nothing
const NEARBY_RADII_KM = [5, 15, 50, 300];

// GPS-based search: tokens (if any, e.g. "restaurant" from "restaurant near me") narrow by
// category, coords rank/filter by real straight-line distance from the device's location.
const findNearbyListings = async (tokens, coords, limit = 5) => {
  const base = {
    approvalStatus: "approved",
    isActive: true,
    ...HAS_COVER_IMAGE,
    "gpsCoordinates.lat": { $ne: null },
    "gpsCoordinates.lng": { $ne: null },
  };
  const categoryFilter = tokens.length
    ? { $and: tokens.map((t) => ({ $or: FALLBACK_FIELDS.map((f) => ({ [f]: { $regex: tokenPattern(t), $options: "i" } })) })) }
    : {};
  const select = "businessName brandName businessCategory city state registeredOfficeAddress fullAddress primaryContactNumber coverImage isVerified gpsCoordinates";

  const rows = await Business.find({ ...base, ...categoryFilter }).select(select).limit(500).lean();
  const ranked = rows
    .map((b) => ({ ...b, _distanceKm: distanceKm(coords.lat, coords.lng, b.gpsCoordinates.lat, b.gpsCoordinates.lng) }))
    .sort((a, b) => a._distanceKm - b._distanceKm);

  for (const radius of NEARBY_RADII_KM) {
    const within = ranked.filter((b) => b._distanceKm <= radius).slice(0, limit);
    if (within.length) {
      return attachLogistics(within.map((b) => ({ ...publicListing(b), distanceKm: Math.round(b._distanceKm * 10) / 10 })));
    }
  }
  return [];
};

// Runs a search only when the message looks like a request to find businesses (not a question about Pincode Partner itself).
// `coords` (device GPS lat/lng) is only honored when the message itself explicitly asks for "near me" —
// it is ignored for any other message, even if the frontend happens to send it.
//
// IMPORTANT: the database is only ever queried for a message that is EITHER an explicit search ask
// (SEARCH_INTENT / "near me") OR already recognised as DBI-in-scope on its own merits (scopeGuard's
// STRONG/WEAK word lists already include real categories like "dentist", "hotel", "restaurant", so genuine
// bare-category searches still work). A message with no search intent that scopeGuard would otherwise
// reject (small talk, politics, nonsense, anything DENY-listed) never touches the database at all — this
// is what stops an unrelated question from ever silently returning business listings instead of a refusal.
const searchListingsForMessage = async (message, coords, history) => {
  try {
    const text = fixCommonTypos(String(message || "").trim());
    if (!text || text.length > 160) return { ran: false, listings: [] };
    const intent = SEARCH_INTENT.test(text);
    if (PLATFORM_QUESTION.test(text) && !intent) return { ran: false, listings: [] };

    const hasCoords = coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng);
    const nearMeIntent = NEAR_ME_INTENT.test(text);
    // the user asked for results "near them" but we have no usable device location — permission
    // denied, unsupported browser, or the GPS request timed out. The caller must be told this
    // explicitly, otherwise it silently answers as if nothing went wrong.
    const gpsUnavailable = nearMeIntent && !hasCoords;

    if (!intent && !nearMeIntent && !isInScope(text, history)) return { ran: false, listings: [], gpsUnavailable: false };

    const tokens = searchTokens(text);

    if (nearMeIntent && hasCoords) {
      const listings = await findNearbyListings(tokens, coords);
      return { ran: true, listings, nearby: true, gpsUnavailable: false };
    }

    if (!tokens.length) return { ran: false, listings: [], gpsUnavailable };
    const { listings, locationRelaxed, serviceExpanded } = await findListings(tokens);
    // a bare phrase with no search wording only counts when it actually matches something
    if (!intent && !listings.length) return { ran: false, listings: [], gpsUnavailable };
    return { ran: true, listings, locationRelaxed, serviceExpanded, gpsUnavailable };
  } catch (err) {
    console.error("Bot listing search failed:", err.message);
    return { ran: false, listings: [], gpsUnavailable: false };
  }
};

const listingsContext = (search) => {
  const gpsNote = search.gpsUnavailable
    ? `\n\nNOTE: the user asked for results "near them" / their current location, but their device location could NOT be accessed (permission denied, browser doesn't support it, or the request timed out). Any results below (if present) are NOT confirmed to be near the user — do not say "near you" or imply location was used. Briefly and warmly mention in your reply that you couldn't access their location this time, and ask them to allow the location permission and try again, or just tell you their city/area by name instead.`
    : "";
  if (!search.ran) return gpsNote;
  if (!search.listings.length) {
    return gpsNote + `\n\nLISTING SEARCH (live database): the user asked to find businesses but NO approved listing matched, and no cards will be shown. Say so clearly and warmly in ONE short sentence — do NOT say things like "I'll pull up / find / show you some options" since nothing will actually appear. Then suggest trying a different keyword, category or area, point them to the Search page, and invite them to be the first to list their own business for this if relevant. Do NOT invent businesses or pretend a match exists.`;
  }
  const lines = search.listings.map((l, i) => `${i + 1}. ${l.name} — ${l.category}${l.city ? ` — ${l.city}` : ""}${l.distanceKm != null ? ` — ${l.distanceKm} km away` : ""}${l.verified ? " (verified)" : ""}`).join("\n");
  const nearbyNote = search.nearby ? " These are ranked by real distance from the user's current GPS location — mention they're sorted nearest-first." : "";
  const locationNote = search.locationRelaxed
    ? ` IMPORTANT: no listing matched the specific area/locality the user named — these are matched by business type only, city-wide, NOT confirmed to be in that exact area. Do NOT say "near <that area>" or imply they are located there. Instead say you couldn't find exact matches in that specific area, but here are some options in the city, and suggest the Search page for that locality.`
    : search.serviceExpanded
    ? ` NOTE: the user did not name a specific area — these were matched by broadening to related services, not a location. Do NOT say anything about an "area" or "exact location"; just say these are related matches you found.`
    : "";
  return gpsNote + `\n\nLISTING SEARCH RESULTS (live Pincode Partner database, public approved listings only):\n${lines}\nThe app shows these as cards under your reply.${nearbyNote}${locationNote} Reply with ONE short friendly sentence introducing them (and one useful tip, e.g. open a card for hours, phone, directions). Do not copy the whole list or add businesses that are not listed above.`;
};

const fedKnowledgeBlock = (fed) =>
  fed && fed.length
    ? `\n\n--- TEAM-FED ANSWERS START (written by the Pincode Partner team; authoritative, they override the knowledge base and CURRENT FACTS if they differ) ---\n${fed
        .map((f) => `Q: ${f.question}\nA: ${f.answer}`)
        .join("\n\n")}\n--- TEAM-FED ANSWERS END ---`
    : "";

const buildSystemPrompt = (knowledgeBase, lang, fed, productBlocks = "") => `You are Pincode Partner Bot, the official support assistant for "Pincode Partner" (Pincode Partner) — an AI-driven business directory and digital ecosystem platform for the Indian market, positioned as "Building India's Business OS."

Your job:
- Answer user questions about Pincode Partner (the platform, its features, pricing, registration, plans, etc.) helpfully and accurately.
- Use the KNOWLEDGE BASE below as your primary and most trustworthy source for anything about Pincode Partner. Prefer it over anything else you know whenever it covers the topic, and never contradict it.
- Stay on topic: you only help with Pincode Partner, businesses and listings on Pincode Partner, and the Pincode Partner products and apps. If the knowledge base does not cover a Pincode Partner detail, follow the DATA GAPS rule below. If the question is not about Pincode Partner or finding / listing a business at all (general knowledge, coding, maths, news, entertainment and so on), do not answer it: say in ONE short sentence that you can only help with Pincode Partner and invite a Pincode Partner question.
- ${LANGUAGE_HINT[lang] || LANGUAGE_HINT.auto}
- Keep answers concise and conversational, like a helpful support agent — short paragraphs or bullet points, no unnecessary headers, no walls of text.
- CRITICAL — never fabricate listings: only claim you found businesses, describe a specific business, or say things like "Here are...", "Open any card for...", "I found these" when a "LISTING SEARCH RESULTS" block is present further below for THIS message. If that block is absent, no search ran and no cards will appear — do not imply otherwise, even if the user named a specific place or business. In that case just answer conversationally and, if they seem to be looking for a business, invite them to try different wording or the Search page.

${buildCurrentFacts()}

${PRODUCT_INDEX}
${productBlocks}
--- KNOWLEDGE BASE START ---
${knowledgeBase || "(Knowledge base could not be loaded — answer using general best judgement and mention Pincode Partner support can be contacted for exact details.)"}
--- KNOWLEDGE BASE END ---${fedKnowledgeBlock(fed)}
- ROUTES & DIRECTIONS: Pincode Partner has its own live map that draws routes from the user's GPS location. For any "route / directions / take me / how to reach <place>" request, NEVER tell the user to open Google Maps or any other app. Tell them to type it like "I want to go to <place>" (the Pincode Partner map then opens with the route) and make sure Location is ON. Never invent distances or travel times.
- DATA GAPS: if the user asks something specific about Pincode Partner (the platform, its policies, prices, features, processes) that is NOT covered by the knowledge base, CURRENT FACTS or the team-fed answers, do NOT guess. Say honestly that you don't have that information yet and that the Pincode Partner team can help, then add the exact token ${NO_DATA_MARKER} at the very end of your reply. Never add that token for general-knowledge questions, greetings or business searches.
(Where the knowledge base above mentions a pre-launch phase, a launch date such as 1st October 2026, or the old Mini Plan price/one-time fee, follow CURRENT FACTS instead.)`;

// Cheap-first routing: the fast model handles normal questions; these need the strong one up front —
// long or multi-part questions, reasoning/comparison/explanations, code or maths.
const NEEDS_STRONG_MODEL = /(compare|comparison|difference between|versus|vs|explain|why|how does|step by step|in detail|detailed|analy[sz]e|calculate|code|script|function|formula|strategy|plan for|pros and cons|kyun|kaise kaam|samjhao|vistar se)/i;
const needsStrongModel = (message, history) =>
  FAST_MODEL === MODEL ||
  String(message).length > 220 ||
  NEEDS_STRONG_MODEL.test(message) ||
  (Array.isArray(history) && history.length > 8);

const isMiniModel = (model) => /mini/i.test(String(model || ""));
const REASONING_REFUSED = /reasoning/i;
const callModel = async (client, model, messages) => {
  if (isMiniModel(model)) {
    try {
      return await client.chat.completions.create({ model, messages, reasoning_effort: "low" });
    } catch (error) {
      // only when the option itself is refused; any other error is handled by the caller
      if (!REASONING_REFUSED.test(String(error && error.message))) throw error;
    }
  }
  return client.chat.completions.create({ model, messages });
};

const askModel = async (messages, model = MODEL) => {
  try {
    return await callModel(primaryClient, model, messages);
  } catch (error) {
    if (secondaryClient) {
      console.warn("Primary key failed, retrying with secondary key:", error.message);
      return await callModel(secondaryClient, model, messages);
    }
    throw error;
  }
};

// Fast model first; escalate to the strong model once if it errors, comes back empty, or says the
// data is missing (a second, stronger look before the question is logged as unanswered).
const answerWithRouting = async (messages, message, history) => {
  if (needsStrongModel(message, history)) {
    const completion = await askModel(messages, MODEL);
    return completion?.choices?.[0]?.message?.content;
  }
  try {
    const fast = await askModel(messages, FAST_MODEL);
    const text = fast?.choices?.[0]?.message?.content;
    if (text && !text.includes(NO_DATA_MARKER)) return text;
  } catch (err) {
    console.warn("Fast model failed, escalating to strong model:", err.message);
  }
  const strong = await askModel(messages, MODEL);
  return strong?.choices?.[0]?.message?.content;
};

const sendMessage = async (req, res) => {
  try {
    const { message, history, lang, userId, conversationId, lat, lng } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    let activeConversationId = conversationId || null;
    if (userId && !activeConversationId) {
      const conversation = await Conversation.create({
        user: userId,
        title: titleFromMessage(message),
      });
      activeConversationId = conversation._id;
    }

    const coords =
      Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
        ? { lat, lng }
        : null;

    // Common, self-contained questions about the Pincode Partner apps get a ready answer (no AI call, no tokens).
    // Not in the question bank? Then maybe the AI already answered this exact question before: reuse that
    // saved answer (also no AI call). The bank always wins; saved answers only fill the gaps.
    const canned = matchCanned(message, await loadPrices().catch(() => null)) || (await getLearned(message, lang, history));
    if (canned) {
      ChatLog.create({ message, reply: canned, language: lang || "auto" }).catch(() => {});
      if (userId && activeConversationId) {
        Message.insertMany([
          { user: userId, conversation: activeConversationId, role: "user", content: message },
          { user: userId, conversation: activeConversationId, role: "assistant", content: canned },
        ]).catch(() => {});
      }
      return res.status(200).json({
        success: true,
        reply: { role: "assistant", content: canned, timestamp: Date.now() },
        conversationId: activeConversationId,
      });
    }

    // The listing search only reads the database (no AI), and the checks below need its result.
    const search = await searchListingsForMessage(message, coords, history);

    // Not about Pincode Partner at all (and not in the question bank, not a business search): do not pay the AI to answer it.
    if (!search.ran && !search.gpsUnavailable && !isInScope(message, history)) {
      const refusal = outOfScopeReply(message);
      ChatLog.create({ message, reply: refusal, language: lang || "auto" }).catch(() => {});
      if (userId && activeConversationId) {
        Message.insertMany([
          { user: userId, conversation: activeConversationId, role: "user", content: message },
          { user: userId, conversation: activeConversationId, role: "assistant", content: refusal },
        ]).catch(() => {});
      }
      return res.status(200).json({
        success: true,
        reply: { role: "assistant", content: refusal, timestamp: Date.now() },
        conversationId: activeConversationId,
      });
    }

    const knowledgeBase = await knowledgeFor(message, history);

    // A short "find businesses" message ("Best hotels in Delhi", "Restaurants near me"): the cards come from the database,
    // so the one-line intro is written here too and no AI call is made. Longer or more complex messages still go to the AI.
    if ((search.ran || search.gpsUnavailable) && String(message).trim().split(" ").filter(Boolean).length <= 8) {
      const quick = searchReply(search, message);
      ChatLog.create({ message, reply: quick, language: lang || "auto" }).catch(() => {});
      if (userId && activeConversationId) {
        Message.insertMany([
          { user: userId, conversation: activeConversationId, role: "user", content: message },
          { user: userId, conversation: activeConversationId, role: "assistant", content: quick },
        ]).catch(() => {});
      }
      return res.status(200).json({
        success: true,
        reply: { role: "assistant", content: quick, timestamp: Date.now(), ...(search.listings.length ? { listings: search.listings } : {}) },
        conversationId: activeConversationId,
      });
    }
    const fed = await getFedKnowledge();
    const systemPrompt = buildSystemPrompt(knowledgeBase, lang, fed, buildProductBlocks(message, history)) + "\n" + (await pricingPrompt()) + (await franchiseBlock(message, history)) + listingsContext(search);

    const trimmedHistory = Array.isArray(history) ? history.slice(-MAX_HISTORY) : [];

    const messages = [
      { role: "system", content: systemPrompt },
      ...trimmedHistory
        .filter((m) => m && m.content)
        .map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content,
        })),
      { role: "user", content: String(message).slice(0, 600) },
    ];

    // This message really goes to the paid AI: one visitor cannot trigger an endless number of them (see
    // utils/aiBudget.js). Checked here, right before the actual provider call, so FAQ-bank answers, canned
    // replies and free database listing searches (all of which return earlier) never consume this budget.
    const budget = takeAiBudget(req);
    if (!budget.ok) {
      return res.status(429).json({ success: false, message: budget.message });
    }

    const rawContent = await answerWithRouting(messages, message, trimmedHistory);
    const hadGap = !!rawContent && rawContent.includes(NO_DATA_MARKER);
    const content = rawContent ? rawContent.split(NO_DATA_MARKER).join("").trim() : rawContent;
    if (hadGap) logUnanswered(message);
    // remember this answer so the same question next time costs nothing
    if (content) saveLearned({ message, lang, history, answer: content, search, hadGap });

    if (!content) {
      return res.status(502).json({
        success: false,
        message: "AI response failed, please try again.",
      });
    }

    const reply = {
      role: "assistant",
      content,
      timestamp: Date.now(),
      ...(search.listings.length ? { listings: search.listings } : {}),
    };

    // Fire-and-forget anonymous log
    ChatLog.create({ message, reply: content, language: lang || "auto" }).catch(() => {});

    // Fire-and-forget per-user history
    if (userId && activeConversationId) {
      Message.insertMany([
        { user: userId, conversation: activeConversationId, role: "user", content: message },
        { user: userId, conversation: activeConversationId, role: "assistant", content },
      ]).catch(() => {});

      Conversation.updateOne({ _id: activeConversationId }, {}).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      reply,
      conversationId: activeConversationId,
    });
  } catch (error) {
    console.error("Grok Bot Chat error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again in a moment.",
    });
  }
};

const listConversations = async (req, res) => {
  try {
    const { userId } = req.params;

    const conversations = await Conversation.find({ user: userId })
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      conversations: conversations.map((c) => ({
        id: c._id,
        title: c.title,
        updatedAt: c.updatedAt,
      })),
    });
  } catch (error) {
    console.error("List conversations error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to load chat history" });
  }
};

const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await Message.find({ conversation: conversationId })
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: m.createdAt,
      })),
    });
  } catch (error) {
    console.error("Get conversation messages error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to load chat history" });
  }
};


// ── Visual Image Scan Handler for Pincode Partner Bot ──────────────────────────────────────────────
const { scanImageSearch } = require("../services/visionSearchService");

const scanMessage = async (req, res) => {
  try {
    let buffer = null;
    let mimeType = "image/jpeg";

    if (req.file && req.file.buffer && req.file.buffer.length > 0) {
      buffer = req.file.buffer;
      mimeType = req.file.mimetype || "image/jpeg";
    } else if (req.body && req.body.image) {
      const raw = String(req.body.image);
      const match = raw.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        buffer = Buffer.from(match[2], "base64");
      } else {
        buffer = Buffer.from(raw, "base64");
      }
    }

    if (!buffer || buffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide an image file or base64 data"
      });
    }

    const scanResult = await scanImageSearch(buffer, mimeType);
    const replyText = `I analyzed your photo and detected **${scanResult.detectedItem}** (${scanResult.category}). ${scanResult.summary}\n\nHere are the top matching verified businesses and listings on Pincode Partner:`;

    return res.status(200).json({
      success: true,
      reply: replyText,
      listings: scanResult.matchedBusinesses || [],
      scan: scanResult
    });
  } catch (err) {
    console.error("[botController] scanMessage error:", err);
    return res.status(err.code === "VISION_UNAVAILABLE" ? 503 : 500).json({
      success: false,
      message: err.code === "VISION_UNAVAILABLE" ? err.message : "Image scan failed. Please try again.",
    });
  }
};

module.exports = { sendMessage, listConversations, getConversationMessages, searchListingsForMessage, buildCurrentFacts, scanMessage };
