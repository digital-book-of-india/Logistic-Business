// Ready-made answers for the most common, self-contained questions about Pincode Partner.
// They skip the AI call completely (saves tokens). Each question has several worded variants and one is picked at random,
// so different users do not all see the identical sentence. Anything that is not an exact common question goes to the AI as before.

const { faqAnswer } = require("./faqBank");
const { fixCommonTypos } = require("./textNormalize");
const planFeatures = require("./planFeatures");

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
// NOTE: "me" and "app" are deliberately NOT in this list even though they occur in Hinglish — both are
// extremely common standalone ENGLISH words ("tell me", "marketplace app"), and including them caused
// plain English questions to be mistaken for Hinglish and answered in Hindi.
const isHinglish = (t) =>
  /[ऀ-ॿ]/.test(t) || /\b(kya|hai|hain|h|batao|bataiye|bataye|ke|ki|ka|mein|kitna|kitne|kitni|kimat|bare|baare|kaise|nahi|aur|kaun|kaunsa|kaunse|konsa|konse|chahiye)\b/.test(t);

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[?!.,;:]+/g, " ")
    .replace(/\bdbi\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Returns a ready answer string, or null so the AI answers.
exports.matchCanned = (message) => {
  const raw = fixCommonTypos(String(message || ""));
  // "which plan has the enquiry inbox?": answered from the plan features. Not for "which plan is best".
  if (
    raw.length <= 90 &&
    /(which|kaun|konse|kaunsa|kaunse|kis).{0,20}plans?/i.test(raw) &&
    /(has|have|include|includes|included|milta|milti|mein|with)/i.test(raw) &&
    !/best|better|recommend|suitable|sahi|achha|accha|turnover/i.test(raw)
  ) {
    const hi = isHinglish(norm(raw));
    return planFeatures.whichPlanHas(raw, hi) || (hi ? "Ye feature mujhe kisi plan mein nahi mila.\n\n" : "I could not find that feature in any plan.\n\n") + planFeatures.overview(hi);
  }
  const fromBank = faqAnswer(raw, isHinglish(norm(raw)));
  if (fromBank) return fromBank;
  return null;
};

// One-line intro for a business search (the cards themselves come from the database), written without the AI.
exports.searchReply = (search, message) => {
  // "me" is also a Hindi word (in), so English phrases like "near me" must not make the message look like Hinglish
  let plain = norm(message);
  for (const ph of ["near me", "around me", "close to me", "for me", "to me", "with me", "show me", "give me", "tell me", "help me", "find me"]) plain = plain.split(ph).join(" ");
  const hi = isHinglish(plain);
  const has = search.listings && search.listings.length > 0;
  const p = (en, hin) => pick(hi ? hin : en);
  let line;
  if (search.gpsUnavailable) {
    line = p(
      ["I could not access your location this time. Please allow the location permission and try again, or tell me your city or area by name.",
       "Your location was not available this time. Please turn on location permission and try again, or just type your city or area."],
      ["Is baar aapki location nahi mil payi. Location permission allow karke dobara try kijiye, ya apna sheher ya area ka naam likh dijiye.",
       "Location access nahi ho paya. Location permission on karke phir try kijiye, ya sheher ya area ka naam bata dijiye."]
    );
    if (has) line += p([" Meanwhile, here are some matches from Pincode Partner, but they may not be near you."], [" Tab tak Pincode Partner ke kuch matches ye rahe, par ho sakta hai ye aapke paas na hon."]);
  } else if (!has) {
    line = p(
      ["I could not find an approved listing for that on Pincode Partner yet. Try a different keyword, category or area, or use the Search page. If you run this kind of business, you can list it on Pincode Partner.",
       "No approved listing matched that on Pincode Partner yet. Try another keyword, category or area, or open the Search page. Own such a business? You can list it on Pincode Partner."],
      ["Iske liye Pincode Partner par abhi koi approved listing nahi mili. Doosra keyword, category ya area try kijiye, ya Search page kholiye. Agar aapka aisa business hai to use Pincode Partner par list kar sakte ho."]
    );
  } else if (search.nearby) {
    line = p(
      ["Here are the closest matches, sorted nearest first. Open a card for hours, phone and directions.",
       "These are the nearest results, closest first. Tap a card to see hours, phone and directions."],
      ["Ye sabse paas ke matches hain, sabse nazdeek wala pehle. Timing, phone aur directions ke liye card kholiye."]
    );
  } else if (search.locationRelaxed) {
    line = p(
      ["I could not find exact matches in that specific area, but here are some options in the city. Use the Search page to look at the area more closely.",
       "No exact match in that exact area, but these are some options from the city. The Search page can narrow it down by area."],
      ["Us khaas area mein exact match nahi mila, par sheher ke kuch options ye rahe. Area ke hisaab se dekhne ke liye Search page use kijiye."]
    );
  } else if (search.serviceExpanded) {
    // Broadened past an exact keyword match to related services — no area was named, so the
    // reply must not claim one was searched (that was a real, reported inaccuracy).
    line = p(
      ["Here are some related options I found on Pincode Partner that match what you're looking for.",
       "I found these related matches on Pincode Partner for your request."],
      ["Pincode Partner par aapki zaroorat se milte-julte ye options mile hain.",
       "Aapki request se related ye matches Pincode Partner par mile."]
    );
  } else {
    line = p(
      ["Here are some results I found on Pincode Partner. Open any card to see hours, phone and directions.",
       "I found these on Pincode Partner. Tap a card for hours, phone and directions.",
       "These are the matches on Pincode Partner. Open a card to see timings, contact and how to reach."],
      ["Pincode Partner par ye results mile hain. Timing, phone aur directions ke liye koi bhi card kholiye.",
       "Ye matches Pincode Partner par mile. Card kholkar timing, contact aur raasta dekh lijiye."]
    );
  }
  return line;
};

// A question that has nothing to do with Pincode Partner: say what the bot can help with (no AI call).
// common Hindi / Hinglish words that the shared detector does not know
const HI_EXTRA = new RegExp("(^| )(mujhe|mera|meri|mere|sunao|sunaiye|dikhao|dikhaiye|batao|bataiye|karo|kijiye|kaise|kyun|kyu|kahani|chahiye|aap|tum|hum|ek|kab|kahan|kitna|kitni|kitne|nahi|nhi|wala|wali)( |$)");
exports.outOfScopeReply = (message) => {
  const text = norm(message);
  const hi = isHinglish(text) || HI_EXTRA.test(text);
  return hi
    ? pick([
        "Main sirf Pincode Partner se jude sawalon mein madad kar sakta hoon: logistics partner dhoondhna, register aur list karna, aur plans aur prices. Pincode Partner ke baare mein kuch poochiye.",
        "Ye sawal mere dayre se bahar hai. Main Pincode Partner ke liye hoon: business search, registration aur plans. Pincode Partner ke baare mein kya jaanna hai?",
      ])
    : pick([
        "I can help only with Pincode Partner: finding logistics partners, registering and listing yours, and plans and prices. Please ask me something about Pincode Partner.",
        "That is outside what I can help with. I am here for Pincode Partner: business search, registration and plans. What would you like to know about Pincode Partner?",
      ]);
};
