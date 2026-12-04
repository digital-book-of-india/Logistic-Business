/**
 * Smarter listing search (used by GET /api/business/search), in the same spirit as the Pincode Partner bot:
 *  - ignores filler words in English and Hinglish ("mujhe hotel chahiye delhi me" -> hotel, delhi)
 *  - understands synonyms and Hindi/Hinglish words ("dawai" -> pharmacy/medical, "mandir" -> temple)
 *  - matches inside the business's keywords as well as name, category, sub-category and place
 *  - fixes spelling mistakes ("restuarant", "dehli") against words that really exist in the data
 */

const STOP_WORDS = new Set([
    'the', 'a', 'an', 'in', 'at', 'of', 'for', 'to', 'on', 'me', 'my', 'i', 'is', 'are', 'any', 'some', 'please', 'pls',
    'show', 'find', 'search', 'list', 'give', 'get', 'near', 'nearby', 'around', 'best', 'top', 'good', 'looking', 'look',
    'want', 'need', 'can', 'you', 'u', 'and', 'or', 'with', 'from', 'which', 'where', 'there', 'here', 'ok', 'dbi',
    // hinglish
    'mujhe', 'mereko', 'humko', 'hume', 'mere', 'meri', 'mera', 'ek', 'koi', 'kuch', 'mein', 'main', 'ka', 'ki', 'ke',
    'kya', 'hai', 'hain', 'dikhao', 'dikha', 'dikhana', 'batao', 'bataiye', 'bata', 'chahiye', 'dhundo', 'dhundh',
    'wala', 'wale', 'wali', 'ya', 'aur', 'kahan', 'kaha', 'konsa', 'kaunsa', 'sabse', 'accha', 'acha', 'achha', 'paas',
    'pass', 'liye', 'nazdeek', 'aas', 'aaspaas', 'se', 'ko', 'par', 'pe', 'hota', 'hoti', 'karna', 'karo', 'kare',
    'listing', 'listings', 'business', 'businesses', 'shop', 'store', 'dukaan', 'dukan', 'dukano'
]);

// Each group is a set of words that mean the same thing to a customer.
// Any word in a group will match listings that mention any other word in it.
const SYNONYM_GROUPS = [
    ['hotel', 'hotels', 'lodge', 'lodging', 'guest house', 'guesthouse', 'stay', 'resort', 'homestay', 'home stay', 'inn', 'rooms', 'room', 'dharamshala', 'होटल'],
    ['restaurant', 'restaurants', 'dhaba', 'cafe', 'eatery', 'khana', 'bhojnalaya', 'biryani', 'रेस्टोरेंट', 'रेस्तरां'],
    ['pharmacy', 'chemist', 'medical store', 'medicine', 'medicines', 'dawai', 'dawa', 'दवाई', 'फार्मेसी'],
    ['hospital', 'clinic', 'doctor', 'nursing home', 'dispensary', 'aspatal', 'अस्पताल', 'डॉक्टर', 'health'],
    ['salon', 'parlour', 'parlor', 'beauty', 'beauty parlour', 'spa', 'barber', 'hair', 'sundarta', 'सैलून'],
    ['gym', 'fitness', 'yoga', 'workout', 'जिम'],
    ['school', 'college', 'coaching', 'tuition', 'institute', 'classes', 'education', 'padhai', 'स्कूल', 'कोचिंग'],
    ['temple', 'mandir', 'gurudwara', 'masjid', 'mosque', 'church', 'religious', 'ashram', 'dharmik', 'मंदिर', 'गुरुद्वारा'],
    ['bank', 'atm', 'loan', 'finance', 'financial', 'insurance', 'बैंक'],
    ['event', 'events', 'wedding', 'shaadi', 'banquet', 'caterer', 'catering', 'decorator', 'party', 'शादी'],
    ['property', 'real estate', 'flat', 'flats', 'plot', 'broker', 'dealer', 'makaan', 'ghar', 'rent', 'मकान'],
    ['mechanic', 'garage', 'car repair', 'bike repair', 'car wash', 'auto', 'service centre', 'gaadi', 'गैराज'],
    ['travel', 'tour', 'tours', 'tourism', 'travels', 'trip', 'yatra', 'taxi', 'cab', 'ticket', 'tickets', 'booking'],
    ['shopping', 'mall', 'market', 'clothes', 'clothing', 'garment', 'kapde', 'boutique', 'jewellery', 'jewelry'],
    ['lawyer', 'advocate', 'vakil', 'legal', 'ca', 'chartered accountant', 'accountant', 'consultant', 'professional', 'वकील'],
    ['pet', 'pets', 'vet', 'veterinary', 'dog', 'cat', 'पालतू'],
    ['movie', 'cinema', 'theatre', 'theater', 'entertainment', 'arts', 'gaming', 'nightlife', 'pub', 'bar', 'club'],
    ['electrician', 'plumber', 'carpenter', 'repair', 'home service', 'home services', 'mistri', 'local services'],
    ['news', 'media', 'newspaper', 'channel', 'radio', 'advertising', 'printing'],
    ['government', 'police', 'post office', 'municipal', 'court', 'office', 'sarkari', 'public services']
];

const SYNONYMS = new Map();
SYNONYM_GROUPS.forEach((group) => group.forEach((w) => SYNONYMS.set(w.toLowerCase(), group)));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// a word matches as a whole word, allowing up to 2 extra letters (hotel -> hotels, temple -> temples),
// so "hospital" never matches "hospitality" and "dr" never matches "address"
const termPattern = (term) => {
    const t = escapeRegex(term.toLowerCase());
    if (/[^\x00-\x7F]/.test(term)) return t; // Hindi: plain contains
    return term.length >= 4 ? `\\b${t}\\w{0,2}\\b` : `\\b${t}\\b`;
};

const singular = (w) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

/** "mujhe hotel chahiye delhi me" -> [{ word: 'hotel', terms: [...] }, { word: 'delhi', terms: ['delhi'] }] */
function parseQuery(q) {
    const words = String(q || '')
        .toLowerCase()
        .replace(/[^a-z0-9ऀ-ॿ\s&'-]/g, ' ')
        .split(/\s+/)
        .map((w) => w.replace(/^['-]+|['-]+$/g, ''))
        .filter((w) => w && (w.length > 1 || /[^\x00-\x7F]/.test(w)) && !STOP_WORDS.has(w))
        .slice(0, 6);

    return words.map((w) => {
        const base = singular(w);
        const group = SYNONYMS.get(w) || SYNONYMS.get(base);
        const terms = Array.from(new Set([w, base, ...(group || [])]));
        return { word: w, terms };
    });
}

const SEARCH_FIELDS = ['businessName', 'brandName', 'description', 'keywords', 'subcategory', 'businessCategory',
    'natureOfBusiness', 'city', 'state', 'area', 'locality', 'landmark', 'fullAddress', 'pincode', 'serviceAreas'];

// Synonyms only count in these fields; in the description and address only the exact word the user typed counts,
// so a restaurant whose description mentions "rooms" does not show up for a hotel search.
const NAME_FIELDS = ['businessName', 'brandName', 'businessCategory', 'subcategory'];
const STRONG_FIELDS = ['businessName', 'brandName', 'businessCategory', 'subcategory', 'natureOfBusiness', 'keywords'];
const termsFor = (tok, field) => (STRONG_FIELDS.includes(field) ? tok.terms : Array.from(new Set([tok.word, singular(tok.word)])));

// the kind-of-business fields only: used for the relaxed fallback so a stray word in a name can't match
const KIND_FIELDS = ['businessCategory', 'subcategory', 'natureOfBusiness', 'keywords'];

/** The same words but without synonyms: used to put exact matches above synonym matches. */
function exactTokens(tokens) {
    return tokens.map((t) => ({ word: t.word, terms: Array.from(new Set([t.word, singular(t.word)])) }));
}

/** Mongo conditions: every query word must match (any of its synonyms) in at least one field. */
function mongoConditions(tokens, fields = SEARCH_FIELDS) {
    return tokens.map((tok) => ({
        $or: fields.flatMap((f) => termsFor(tok, f).map((term) => ({ [f]: { $regex: termPattern(term), $options: 'i' } })))
    }));
}

/** Same rule for in-memory documents (public search cache). */
function matchesTokens(doc, tokens, fields = SEARCH_FIELDS) {
    return tokens.every((tok) => {
        return fields.some((f) => {
            const v = doc[f];
            if (v == null) return false;
            const text = Array.isArray(v) ? v.join(' ') : String(v);
            return termsFor(tok, f).some((t) => new RegExp(termPattern(t), 'i').test(text));
        });
    });
}

const levenshtein = (a, b) => {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...new Array(n).fill(0)]);
    for (let j = 1; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[i - 1] ? 0 : 1));
            // two neighbouring letters swapped ("hotle", "dehli") counts as one mistake
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
        }
    }
    return dp[m][n];
};

/** Words that really exist in the data (categories, places, names): the spelling dictionary. */
function buildDictionary(docs) {
    const set = new Set();
    const fields = ['businessCategory', 'subcategory', 'natureOfBusiness', 'city', 'state', 'area', 'locality', 'businessName', 'brandName', 'keywords'];
    docs.forEach((d) => {
        fields.forEach((f) => {
            const v = d[f];
            if (v == null) return;
            (Array.isArray(v) ? v.join(' ') : String(v))
                .toLowerCase()
                .split(/[^a-z0-9]+/)
                .forEach((w) => {
                    if (w.length >= 4) set.add(w);
                });
        });
    });
    SYNONYMS.forEach((_, w) => {
        if (/^[a-z]+$/.test(w) && w.length >= 4) set.add(w);
    });
    return Array.from(set);
}

/** Place words (city, state, area...) found in the data, so the relaxed fallback never matches on a place alone. */
function buildPlaceWords(docs) {
    const set = new Set();
    docs.forEach((d) => {
        ['city', 'state', 'area', 'locality'].forEach((f) => {
            if (d[f] == null) return;
            String(d[f]).toLowerCase().split(/[^a-z0-9]+/).forEach((w) => {
                if (w.length >= 3) set.add(w);
            });
        });
    });
    return set;
}

/** Fix likely typos ("restuarant" -> "restaurant"). Returns null if nothing changed. */
function correctTokens(tokens, dictionary) {
    let changed = false;
    const fixed = tokens.map((tok) => {
        if (tok.word.length < 4 || /[^\x00-\x7F]/.test(tok.word) || dictionary.includes(tok.word)) return tok;
        const maxDist = tok.word.length <= 5 ? 1 : tok.word.length <= 8 ? 2 : 3;
        let best = null;
        let bestDist = Infinity;
        for (const w of dictionary) {
            if (Math.abs(w.length - tok.word.length) > maxDist) continue;
            const d = levenshtein(tok.word, w);
            if (d < bestDist) {
                bestDist = d;
                best = w;
            }
        }
        if (best && bestDist > 0 && bestDist <= maxDist) {
            changed = true;
            const group = SYNONYMS.get(best);
            return { word: best, terms: Array.from(new Set([best, ...(group || [])])) };
        }
        return tok;
    });
    return changed ? fixed : null;
}

module.exports = { parseQuery, mongoConditions, matchesTokens, buildDictionary, buildPlaceWords, correctTokens, exactTokens, singular, SEARCH_FIELDS, KIND_FIELDS, STRONG_FIELDS, NAME_FIELDS };
