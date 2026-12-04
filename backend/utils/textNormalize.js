// A small, explicit whitelist of common misspellings for words that gate scope/FAQ/search decisions.
// Deliberately NOT fuzzy/distance-based: only these exact words are corrected, so a typo can never
// accidentally turn into an unrelated real word (which is what a generic edit-distance correction risks).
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
};

exports.fixCommonTypos = (text) =>
  String(text || "").replace(/[A-Za-z]+/g, (w) => TYPO_FIX[w.toLowerCase()] || w);
