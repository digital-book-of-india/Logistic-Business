// Ready answers about what each Pincode Partner listing plan includes (no AI call). The facts come from config/plans.js (FEATURES, PLANS),
// the same data the Mapping Plans page shows, so the bot and the page never disagree.
const { FEATURES, getPlan } = require("../config/plans");

const FAMILIES = ["imes", "micro", "small", "medium", "utility"];
const LADDER = FEATURES.ladder;
const TITLE = { imes: "IMEs Plan", micro: "Micro Enterprises", small: "Small Enterprises", medium: "Medium Enterprises", utility: "Utility Plan" };
const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");
const base = (fam, cycle) => getPlan(fam + "_" + cycle).base;
const bullets = (arr) => arr.map((x) => "• " + x).join("\n");

const priceLine = (fam, hi) =>
  TITLE[fam] + ": " + rupees(base(fam, "monthly")) + "/" + (hi ? "mahina" : "month") + (hi ? " ya " : " or ") + rupees(base(fam, "yearly")) + "/" + (hi ? "saal" : "year") + (hi ? " (GST ke bina)" : " (excluding GST)");

const who = (fam) => getPlan(fam + "_monthly").eligibility;

const EVERY_EN = "Every plan includes:";
const EVERY_HI = "Har plan mein ye milta hai:";

// everything one plan includes, as a list of features (the ladder plans include the plans below them too)
const includedOf = (fam) => {
  const i = LADDER.indexOf(fam);
  return i >= 0 ? LADDER.slice(0, i + 1).flatMap((f) => FEATURES.own[f]) : FEATURES.own[fam];
};

// the answer for one plan
const planAnswer = (fam, hi) => {
  const i = LADDER.indexOf(fam);
  const lines = [priceLine(fam, hi), who(fam) + ".", "", (hi ? EVERY_HI : EVERY_EN), bullets(FEATURES.basic), ""];
  if (i > 0) {
    const prev = LADDER[i - 1];
    lines.push(hi ? TITLE[fam] + " mein " + TITLE[prev] + " ke saare features bhi hain, aur apne ye " + FEATURES.own[fam].length + ":" : "It also includes everything in the " + TITLE[prev] + ", plus its own " + FEATURES.own[fam].length + ":");
  } else {
    lines.push(hi ? "Apne ye " + FEATURES.own[fam].length + " features:" : "Its own " + FEATURES.own[fam].length + " features:");
  }
  lines.push(bullets(FEATURES.own[fam]));
  if (i >= 0 && i < LADDER.length - 1) {
    lines.push("", hi ? "Bade plans ke features isme nahi hain; wo " + TITLE[LADDER[i + 1]] + " se shuru hote hain." : "The features of the bigger plans are not in this plan; they start from the " + TITLE[LADDER[i + 1]] + ".");
  }
  return lines.join("\n");
};

// all plans side by side
const overview = (hi) => {
  const lines = [hi ? "Har plan mein ye 5 features same hain:" : "These 5 features are the same in every plan:", bullets(FEATURES.basic), ""];
  LADDER.forEach((fam, i) => {
    lines.push(priceLine(fam, hi));
    lines.push("  " + (i === 0 ? (hi ? "Apne features: " : "Own features: ") : (hi ? "Neeche wale plan ke saare features aur: " : "Everything in the plan below, plus: ")) + FEATURES.own[fam].join("; "));
  });
  lines.push(priceLine("utility", hi));
  lines.push("  " + (hi ? "Alag plan, apne features: " : "A separate plan, with its own features: ") + FEATURES.own.utility.join("; "));
  lines.push("", hi ? "Kisi ek plan ka naam likho to uske features ki poori list mil jaayegi." : "Ask about one plan by name for its full feature list.");
  return lines.join("\n");
};

// "which plan has <feature>?": find the feature in the question and say from which plan it is included
const STOP = new Set(("a an the is are was be do does did to of in on at for from with and or but if which what who how kaun kaunsa kaunse konsa konse kis kisme mein me ka ki ke ko hai hain ho milta milti milte wala wali wale plan plans feature features included include includes have has will can get gets want need chahiye batao bataiye aur bhi your you my our any all every each this that these those more also please").split(" "));
const tokens = (s) => String(s).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOP.has(w));

const FEATURE_INDEX = (() => {
  const rows = [];
  FEATURES.basic.forEach((line) => rows.push({ line, owner: "all", tokens: new Set(tokens(line)) }));
  FAMILIES.forEach((fam) => FEATURES.own[fam].forEach((line) => rows.push({ line, owner: fam, tokens: new Set(tokens(line)) })));
  const df = new Map();
  rows.forEach((r) => r.tokens.forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
  rows.forEach((r) => (r.weights = new Map([...r.tokens].map((t) => [t, 1 / df.get(t)]))));
  return rows;
})();

const whichPlanHas = (text, hi) => {
  const q = new Set(tokens(text));
  if (!q.size) return null;
  let best = null;
  for (const r of FEATURE_INDEX) {
    let score = 0;
    let matched = 0;
    q.forEach((t) => {
      if (r.weights.has(t)) {
        score += r.weights.get(t);
        matched += 1;
      }
    });
    if (score > 0 && (!best || score > best.score)) best = { score, matched, row: r };
  }
  // a single shared word is not enough, and most of the question's words must be in the feature
  if (!best || best.score < 0.6 || best.matched / q.size < 0.6) return null;
  const { line, owner } = best.row;
  if (owner === "all") return hi ? "\"" + line + "\" har plan mein milta hai." : "\"" + line + "\" is included in every plan.";
  if (owner === "utility") return hi ? "\"" + line + "\" sirf Utility Plan mein hai." : "\"" + line + "\" is in the Utility Plan only.";
  const i = LADDER.indexOf(owner);
  const from = LADDER.slice(i).map((f) => TITLE[f]);
  const only = from.length === 1;
  return hi
    ? "\"" + line + "\" " + TITLE[owner] + " se shuru hota hai" + (only ? "." : " aur uske upar ke plans mein bhi hai: " + from.join(", ") + ".")
    : "\"" + line + "\" starts from the " + TITLE[owner] + (only ? "." : " and is also in the higher plans: " + from.join(", ") + ".");
};

// a short form for the AI prompt
const prompt = () =>
  "Features in every plan: " + FEATURES.basic.join("; ") + ". " +
  LADDER.map((f, i) => TITLE[f] + (i === 0 ? " own features: " : " (everything in " + TITLE[LADDER[i - 1]] + " plus): ") + FEATURES.own[f].join("; ")).join(". ") + ". " +
  "Utility Plan (separate plan) own features: " + FEATURES.own.utility.join("; ") + ".";

module.exports = { planAnswer, overview, whichPlanHas, prompt, includedOf, TITLE, FAMILIES };
