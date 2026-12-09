// A whitelist of common misspellings for words that gate scope/FAQ/search decisions.
//
// This is deliberately NOT fuzzy/distance-based. A blind edit-distance check against a vocabulary
// was tried and measurably fails: "couior" -> "courier" and "corner" -> "courier" land at the exact
// same edit distance (2) and the exact same word length (6) — there is no distance/length threshold
// that accepts one and rejects the other, so a generic fuzzy layer WILL occasionally turn an
// unrelated, correctly-spelled word (corner, bucket, brother, movies, money, starch ...) into a
// completely different domain word. Every entry below was instead generated as a plausible typo of
// its target (adjacent-letter transposition, one dropped/doubled letter) and then checked by hand
// to make sure it is not itself a real, different English/Hindi word — so this list is wide
// (every important domain word gets several realistic variants, not just the one a user happened
// to report), while staying exact-match safe.
const TYPO_FIX = {
  wat: "what",
  whta: "what",
  markeplce: "marketplace",
  markeplace: "marketplace",
  marketplce: "marketplace",
  markplace: "marketplace",
  marketpalce: "marketplace",
  marketplcae: "marketplace",
  regester: "register",
  regiser: "register",
  registor: "register",
  resgister: "register",
  seler: "seller",
  saller: "seller",
  byer: "buyer",
  buer: "buyer",
  produkt: "product",
  prodduct: "product",
  prodcut: "product",
  lst: "list",
  paymant: "payment",
  paymnet: "payment",
  payemnt: "payment",
  dashbord: "dashboard",
  dashboad: "dashboard",
  delivary: "delivery",
  dilivery: "delivery",
  delivry: "delivery",
  // logistics / courier domain — the actual class of words behind this round's reported bug
  // ("couior", "chaeper"), expanded with the realistic variants of each, not just those two.
  couior: "courier",
  corier: "courier",
  courrier: "courier",
  curier: "courier",
  couirer: "courier",
  chaeper: "cheaper",
  cheper: "cheaper",
  cheapper: "cheaper",
  trasnport: "transport",
  tranport: "transport",
  transpot: "transport",
  trasnportation: "transportation",
  tranportation: "transportation",
  trasnporter: "transporter",
  tranporter: "transporter",
  truker: "trucker",
  trucer: "trucker",
  loigstics: "logistics",
  logisitcs: "logistics",
  logisitics: "logistics",
  wherehouse: "warehouse",
  warehous: "warehouse",
  prcel: "parcel",
  parcle: "parcel",
  shiment: "shipment",
  shipement: "shipment",
  shiping: "shipping",
  shippng: "shipping",
  freght: "freight",
  frieght: "freight",
  flieght: "freight",
  consigment: "consignment",
  consignmnet: "consignment",
  truking: "trucking",
  trucing: "trucking",
  trackking: "tracking",
  traking: "tracking",
  insurence: "insurance",
  insurnace: "insurance",
  custms: "customs",
  buget: "budget",
  budjet: "budget",
  qoutation: "quotation",
  quotaion: "quotation",
  // real user-reported bug: "vedio" (video) broke the registration-video FAQ match entirely,
  // since that regex requires the literal word "video" — fixCommonTypos runs before the FAQ bank,
  // so fixing the typo here is enough; no FAQ-bank regex change needed.
  vedio: "video",
  vidio: "video",
  veido: "video",
  viedo: "video",
  vedeo: "video",
};

exports.fixCommonTypos = (text) =>
  String(text || "").replace(/[A-Za-z]+/g, (w) => TYPO_FIX[w.toLowerCase()] || w);
