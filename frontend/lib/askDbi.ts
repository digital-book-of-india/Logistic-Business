// Shared pieces of the "Ask DBI" assistant (moved out of the old floating SupportBot).
import { reverseGeocode as mapplsReverse } from "@/lib/mappls-client";

export interface BotListing {
  id: string;
  name: string;
  category: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  coverImage: string;
  verified: boolean;
  distanceKm?: number;
  // set for "on my route" results: how far the business is from the drawn route
  routeOffKm?: number;
  // set only for Logistics & Transportation partners (services, coverage, indicative pricing)
  logistics?: {
    services: string[];
    coverage: string[];
    doorToDoor: boolean;
    insured: boolean;
    pricing: string;
  };
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp?: number;
  listings?: BotListing[];
  // optional button that opens the live map (current location / route to a place)
  mapLink?: { href: string; label: string };
  // buttons under the reply: product presentation (PDF) and the pricing enquiry form
  actions?: AskAction[];
}

export const SUGGESTIONS = [
  "Find FTL transporters in Delhi NCR",
  "Cold storage warehouses near Mumbai",
  "How do I register my logistics business?",
  "What freight & courier modes are supported?",
];

// Only matches an explicit ask for the user's own location — GPS is requested solely when this
// matches, never on every message (English + common Hindi/Hinglish phrasings).
export const NEAR_ME_INTENT = /\b(near\s*me|nearby\s*me|around\s*me|close\s*to\s*me|my\s*(current\s*)?location|current\s*location|my\s*area|mere\s*(aas\s*)?paa?s|aas\s*paa?s|aaspa+s|paa?s\s*mein|mere\s*nazdeek|nazdeek\s*mein)\b/i;

// "Where am I / what is my exact location" — the whole message is the question, so a search like
// "restaurants near my current location" still goes to the normal near-me flow.
export const WHERE_AM_I =
  /(\bwhere\s*am\s*i\b|^\s*(what('?s|\s+is)|tell\s+me|show\s+me|find)?\s*(my\s+)?(exact\s+|current\s+|live\s+)?location\s*(please|plz)?\s*\??\s*$|\bmeri\s+(exact\s+|current\s+|live\s+)?location\b|\bmai(n)?\s*kah(a|aa)n\s*h(u|oo)n?\b)/i;

// "I want to go to Mahipalpur", "take me to Delhi", "Jaipur jana hai", "Noida ka route" — pulls out
// the place name so the map can draw a route to it from the user's live GPS position.
const GO_TO_PATTERNS: RegExp[] = [
  // "route karde na tilak nagar thak", "route to Tilak Nagar", "navigate karo Noida"
  /\b(?:route|rasta|raasta|direction|directions|navigate|navigation)\s*(?:to\s+)?(?:kar\s*de|kar\s*do|karde|kardo|karo|kar|bana\s*de|bana\s*do|banado|banao|dikha\s*de|dikha\s*do|dikhao|batao|bata\s*do|chalu\s*kar)?(?:\s+na)?\s+(.+)$/i,
  // "tilak nagar tak route", "Noida thak ka rasta", "Saket tak jana hai", "Saket tak le chalo"
  /^\s*(.+?)\s+(?:tak|thak|tk)\s+(?:ka\s+)?(?:route|rasta|raasta|direction|directions|jana|jaana|le\s*chalo|le\s*ja|pahunchna|chalo)\b/i,
  /^\s*(.+?)\s+le\s*(?:chalo|ja|jao)\b/i,
  /\b(?:i\s+want\s+to\s+go\s+to|want\s+to\s+go\s+to|i\s+want\s+to\s+reach|go\s+to|take\s+me\s+to|navigate\s+to|directions?\s+to|route\s+to|way\s+to|how\s+(?:to|do\s+i)\s+(?:go|reach|get)\s+(?:to\s+)?|reach)\s+(.+)$/i,
  /\bmujhe\s+(.+?)\s+(?:jana|jaana|jaanaa|pahunchna|pohchna|pahuchna)\b/i,
  /^\s*(.+?)\s+(?:jana|jaana|jaanaa|pahunchna|pohchna|pahuchna)\s+(?:hai|h|he)\b/i,
  /^\s*(.+?)\s+ka\s+(?:route|rasta|raasta|direction|directions|map)\b/i,
  /^\s*(.+?)\s+kaise\s+(?:jaaye|jayein|jaun|jau|jaye|pahunche|pahunchu)\b/i,
];
const NOT_A_PLACE = /\b(dbi|digital\s*book|register|registration|website|page|plan|pricing|price|app|login|sign\s*up|signup|account|dashboard|profile|support|business\s+listing)\b/i;

export const extractDestination = (text: string): string | null => {
  for (const re of GO_TO_PATTERNS) {
    const m = text.match(re);
    if (!m) continue;
    const place = m[1]
      .replace(/[?.!,]+$/g, "")
      .replace(/^(the|to|mujhe|mereko|muje|mujhko|na)\s+/i, "")
      .replace(/\s+(please|plz|se|tak|thak|tk|ko|me|mein|pe|par|ke\s+liye|na)$/i, "")
      .trim();
    if (place.length >= 2 && place.split(/\s+/).length <= 6 && !NOT_A_PLACE.test(place)) return place;
  }
  return null;
};

// "any Chinese restaurant on my route", "raste me petrol pump hai kya" — a search along the route
// that is already drawn on the map (answered by NearbyMap through a window event).
export const ROUTE_SEARCH_INTENT =
  /\b(on|along|in|at|near)\s+(my|the|this)\s+(route|way|path)\b|\bon\s+(the\s+|my\s+)?way\b|\b(route|rasta|raasta|raste|raaste)\s*(me|mein|pe|par|ke\s*beech)\b|\bjaate\s*(hue|huye)\b|\bbeech\s*(me|mein)\b/i;

// strips the route / filler words so only the thing being looked for is left ("chineese resturant")
const ROUTE_FILLER =
  /\b(is|are|there|any|a|an|the|on|in|at|along|near|nearby|my|this|route|way|path|like|that|i|want|to|go|me|mein|pe|par|raste|rasta|raaste|raasta|ke|beech|jaate|hue|huye|koi|hai|hain|ho|kya|please|plz|show|find|dikhao|batao|bata|do|mil|milega|milegi|sakta|sakte)\b/gi;

export const extractRouteKeyword = (text: string): string =>
  text
    .replace(ROUTE_FILLER, " ")
    .replace(/[^\p{L}\p{N}\s&'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

// Asks the map (only mounted on /nearby-map) to search along the active route. `handled` is set
// synchronously by the map's listener, so a missing map is detected immediately.
export type RouteSearchReply = {
  status: "ok" | "no-route" | "no-keyword" | "error" | "no-map";
  exact?: boolean;
  results?: BotListing[];
};
export const askMapRouteSearch = (query: string): Promise<RouteSearchReply> =>
  new Promise((resolve) => {
    const detail: { query: string; handled?: boolean; respond: (r: RouteSearchReply) => void } = {
      query,
      respond: (r) => {
        clearTimeout(timer);
        resolve(r);
      },
    };
    const timer = setTimeout(() => resolve({ status: "error" }), 25000);
    window.dispatchEvent(new CustomEvent("dbi-route-search", { detail }));
    if (!detail.handled) {
      clearTimeout(timer);
      resolve({ status: "no-map" });
    }
  });

// Turns GPS coordinates into a readable address (street / area / city) for "my exact location".
export const reverseGeocode = async (lat: number, lng: number): Promise<string | null> => {
  const place = await mapplsReverse(lat, lng);
  return place?.formatted || null;
};

export type GpsResult =
  | { ok: true; lat: number; lng: number }
  | { ok: false; reason: "unsupported" | "denied" | "unavailable" | "timeout" };

// One GPS attempt that reports *why* it failed (permission denied vs. no signal vs. timeout).
const tryGps = (options: PositionOptions): Promise<GpsResult> =>
  new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ ok: true, lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) =>
        resolve({
          ok: false,
          reason: err.code === 1 ? "denied" : err.code === 3 ? "timeout" : "unavailable",
        }),
      options
    );
  });

// Asks the browser for the device's GPS position, but only for messages that ask for "near me",
// the user's own location, or a route to a place. Returns null when it isn't such a message;
// otherwise a result that says why GPS failed so the chat can tell the user how to turn location on.
// A high-accuracy fix often can't lock within a few seconds (indoors, weak signal, desktops with
// no GPS chip), so a failed high-accuracy attempt is retried once with faster network-based
// positioning — unless the permission itself was denied, where a retry cannot help.
export const getGpsIfNearMe = async (text: string): Promise<GpsResult | null> => {
  if (!NEAR_ME_INTENT.test(text) && !WHERE_AM_I.test(text) && !extractDestination(text)) return null;
  if (typeof navigator === "undefined" || !navigator.geolocation) return { ok: false, reason: "unsupported" };
  // maximumAge 0 → a fresh fix, so "exact location" is not a stale cached position
  const precise = await tryGps({ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
  if (precise.ok || precise.reason === "denied") return precise;
  const coarse = await tryGps({ enableHighAccuracy: false, timeout: 8000, maximumAge: 60 * 1000 });
  return coarse.ok ? coarse : precise;
};


export const GPS_HELP: Record<Exclude<GpsResult, { ok: true }>["reason"], string> = {
  denied:
    "📍 Location access is blocked, so I can't find where you are.\n\nPlease turn it on:\n1. Tap the 🔒 / location icon in your browser's address bar → set Location to \"Allow\".\n2. Make sure Location (GPS) is ON in your device settings.\n\nThen send your message again.",
  unavailable:
    "📍 I couldn't get your location. Please make sure Location (GPS) is turned ON in your device settings, then try again.",
  timeout:
    "📍 Getting your location took too long. Please turn on Location (GPS) in your device settings, move to an open area, and try again.",
  unsupported:
    "📍 This browser doesn't support location access. Please try another browser or device.",
};

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.digitalbookofindia.com/api";
const IMAGE_BASE = API_BASE.replace(/\/api\/?$/, "");
export const coverUrl = (cover: string) =>
  !cover ? "" : cover.startsWith("http") ? cover : `${IMAGE_BASE}/${cover}`;

// Base URL of the bot API ("/bot/message", "/bot/scan"). Localhost testing talks to the backend on 5001.
export const getBotBase = (): string => {
  if (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
    return "http://localhost:5001/api/bot";
  }
  return `${API_BASE.replace(/\/$/, "")}/bot`;
};

// Base URL of the whole API ("/voice/stt", ...), same localhost handling as getBotBase().
export const getApiBase = (): string => getBotBase().replace(/\/bot$/, "");

// ---------- DBI CounterGuard / WatchGuard helpers ----------
export type SecurityProduct = "counterguard" | "watchguard";
export type AskAction =
  | { kind: "pdf"; product: SecurityProduct }
  | { kind: "enquiry"; product: SecurityProduct | "both" };

export const PRODUCT_INFO: Record<SecurityProduct, { name: string; pdf: string }> = {
  counterguard: { name: "DBI CounterGuard", pdf: "/docs/DBI-CounterGuard-Presentation.pdf" },
  watchguard: { name: "DBI WatchGuard", pdf: "/docs/DBI-WatchGuard-Presentation.pdf" },
};

const COUNTER_GUARD = /counter\s*guard|galla\s*guard/i;
const WATCH_GUARD = /watch\s*guard/i;

// which of the two security products a piece of text is about
export const detectProducts = (text: string): SecurityProduct[] => {
  const out: SecurityProduct[] = [];
  if (COUNTER_GUARD.test(text)) out.push("counterguard");
  if (WATCH_GUARD.test(text)) out.push("watchguard");
  return out;
};

// "price?", "kitna padega", "cost", "rate", "quote"... The bot never quotes a price for these products.
export const PRICE_INTENT =
  /\b(price|prices|pricing|cost|costs|kitna|kitne|kitni|rate|rates|charges?|fees?|quote|quotation|budget|rupees?|rs|expensive|mehnga|sasta|paisa|paise)\b|₹/i;

export const PRICE_REPLY =
  "Pricing is different for each product and for each shop, so our team shares it after a quick enquiry. Please fill the enquiry form and your question will reach the DBI team.";
