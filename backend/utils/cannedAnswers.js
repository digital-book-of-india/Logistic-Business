// Ready-made answers for the most common, self-contained questions about the Pincode Partner apps.
// They skip the AI call completely (saves tokens). Each question has several worded variants and one is picked at random,
// so different users do not all see the identical sentence. Anything that is not an exact common question goes to the AI as before.

const { faqAnswer } = require("./faqBank");
const { staffypieCanned, STAFFYPIE_CANNED_GATE } = require("./staffypieCanned");
const { fixCommonTypos } = require("./textNormalize");
const planFeatures = require("./planFeatures");

const PRODUCTS = {
  counterguard: { name: "Pincode Partner CounterGuard", alias: /counter\s*guard/, gate: /counter\s*guard|galla|cash\s*counter|drawer/ },
  watchguard: { name: "Pincode Partner WatchGuard", alias: /watch\s*guard/, gate: /watch\s*guard|night\s*guard|shutter/ },
  rakshak: { name: "Pincode Partner Rakshak", alias: /rakshak|safe\s*her/, gate: /rakshak|safe\s*her|\bsos\b|safety\s*app|women\s*safety|emergency/ },
  hercare: { name: "Pincode Partner HerCare", alias: /her\s*care/, gate: /her\s*care|period|periods|menstrual|women'?s\s*(health|wellness)/ },
  medimate: { name: "Pincode Partner MediMate", alias: /medi\s*mate|med\s*reminder|medicine\s*reminder/, gate: /medi\s*mate|med\s*reminder|medicine|medicines|dawai|dawa\b|dose|refill|tablet/ },
  tripkhata: { name: "Pincode Partner TripKhata", alias: /trip\s*khata|trip\s*karcha/, gate: /trip\s*khata|trip\s*karcha|expense|kharcha|split|settle/ },
  yaaddilao: { name: "Pincode Partner YaadDilao", alias: /yaad\s*dil(?:ao|ayo|a)/, gate: /yaad\s*dil(?:ao|ayo|a)|remind|reminder|yaad/ },
};

const WHAT_IS = {
  counterguard: {
    hi: [
      "Pincode Partner CounterGuard aapke cash counter (galla) ke liye ek AI hai. Ye aapke maujooda CCTV cameras se galla aur cash handling par nazar rakhta hai, aur kuch shak wali activity ko chhote clips mein dikhata hai, taaki aap khud dekh kar faisla karein.",
      "CounterGuard ek AI hai jo dukaan ke cash counter ko watch karta hai. Naye cameras ki zarurat nahi, aapke CCTV hi chalte hain (Pincode Partner hardware device ke through). Har flag ek chhota clip hota hai jo aap review karte ho.",
      "Pincode Partner CounterGuard se aap galla par kya hua, ye ghanton ki footage dekhe bina jaan sakte ho. AI drawer aur cash ki activity flag karta hai, aur aapko sirf chhote clips review karne padte hain.",
      "Simple shabdon mein: CounterGuard aapke cash counter ki nigrani karne wala AI hai, jo aapke purane CCTV par chalta hai aur suspicious activity ke chhote clips deta hai. Ye kisi ko chor nahi kehta, faisla aapka hota hai.",
    ],
    en: [
      "Pincode Partner CounterGuard is an AI for your cash counter. It uses the CCTV cameras you already have to watch the drawer and cash handling, and flags suspicious activity as short clips for you to review.",
      "CounterGuard watches your shop's cash counter through your existing CCTV, connected via the Pincode Partner hardware device. Every flag is a short clip, and you decide what it means.",
      "With Pincode Partner CounterGuard you do not need to scroll through hours of footage. The AI flags drawer and cash activity as short clips, and you review them fairly.",
    ],
  },
  watchguard: {
    hi: [
      "Pincode Partner WatchGuard aapki dukaan ka night guard hai. Ye aapke maujooda CCTV se kaam karta hai, dukaan band hone par shutter ya gate ko dekhta hai, aur koi insaan aaye to turant photo ke saath alert bhejta hai.",
      "WatchGuard ek smart night guard hai: naye cameras nahi lagane, aapke purane CCTV (Pincode Partner hardware device ke through) hi chalte hain. Raat ko shutter par koi dikhe to aapko photo alert milta hai.",
      "Pincode Partner WatchGuard ke saath aap chain se so sakte ho. Dukaan band hone ke baad ye shutter par nazar rakhta hai aur zarurat padne par hi alert deta hai, bekaar ke alerts nahi.",
      "WatchGuard aapke CCTV ko raat ka chowkidaar bana deta hai, aur koi shutter par ho to photo ke saath alert aata hai.",
    ],
    en: [
      "Pincode Partner WatchGuard is your shop's night guard. It works with the CCTV you already own, watches your shutter or gate while the shop is closed, and sends an instant photo alert when someone is there.",
      "WatchGuard turns your existing CCTV into a night guard, through the Pincode Partner hardware device. No new cameras are needed, and you get a photo alert when a person is at the shutter.",
      "With Pincode Partner WatchGuard you sleep easier: it watches the shutter after closing time and alerts you only when it really matters.",
    ],
  },
  rakshak: {
    hi: [
      "Pincode Partner Rakshak ek personal safety app hai. Ek tap se SOS alert aapke trusted logon ko live location ke saath chala jaata hai, aur aap dekh sakte ho ki kisne alert dekha.",
      "Rakshak mein bas ek SOS button dabana hota hai. Aapke chune hue trusted contacts ko turant alert jaata hai, saath mein aapki live location, taaki madad jaldi shuru ho.",
      "Pincode Partner Rakshak emergency mein call, address aur samjhane ka jhanjhat hata deta hai. Ek tap, 7 emergency types, live location aur acknowledgement tracking, sab ek jagah.",
      "Simple shabdon mein: Rakshak aapki jeb mein rakha safety net hai. SOS dabao, aapke apne log live location ke saath turant jaan jaate hain.",
    ],
    en: [
      "Pincode Partner Rakshak is a personal safety app. One tap sends an SOS alert with your live location to the trusted people you chose, and you can see who has acknowledged it.",
      "With Pincode Partner Rakshak you tap SOS and your trusted circle is alerted instantly with your live location, so help can start before you finish dialing a number.",
      "Pincode Partner Rakshak replaces a frantic phone call with one calm, tracked alert: one tap, seven emergency types, live location and acknowledgement tracking.",
    ],
  },
  hercare: {
    hi: [
      "Pincode Partner HerCare sirf mahilaon ke liye ek private period tracker aur self-care companion hai, jo Pincode Partner app ke andar hi milta hai. Ye honest estimates, reminders, symptom log aur daily self-care deta hai.",
      "HerCare mahilaon ke liye bana hai (sirf women use kar sakti hain). Period calendar, poori history, aapke hisaab ke reminders aur reviewed self-care tips, sab private aur encrypted.",
      "Pincode Partner HerCare mein aap apne periods track karti hain, symptoms likhti hain aur next period ka estimate dekhti hain. Ye AI nahi, simple rules par chalta hai, aur estimate hamesha estimate hi likha hota hai.",
      "HerCare ek private, caring period tracker hai sirf women ke liye. Aapka data aapka hai, admin bhi use nahi dekh sakta.",
    ],
    en: [
      "Pincode Partner HerCare is a private period tracker and self-care companion made for women only, built into the Pincode Partner app. It offers honest estimates, reminders, a symptom log and daily self-care.",
      "HerCare is for women only. It gives you a period calendar, a complete history, reminders on your own schedule and clinically reviewed self-care tips, all private and encrypted.",
      "With Pincode Partner HerCare you track your cycle and symptoms and see a clearly labelled estimate of your next period. It uses simple rules, not AI, and your data stays yours.",
    ],
  },
  medimate: {
    hi: [
      "Pincode Partner MediMate aapke aur family ke liye ek private medicine diary hai. Doctor ka diya schedule ek baar daalo, ye har dose ka reminder deta hai, history rakhta hai aur stock khatam hone se pehle refill alert deta hai.",
      "MediMate dawai ka schedule yaad rakhne wala app hai: har dose Taken, Skipped ya Missed mark hoti hai, family ke alag profiles bante hain, aur refill alert aata hai. Ye medical advice nahi deta.",
      "Pincode Partner MediMate se aap kabhi dose bhoolte nahi aur dawai khatam hone se pehle refill ka alert mil jaata hai. Parents ya bachon ke liye alag profile aur caregiver access bhi hai.",
      "Simple shabdon mein: MediMate ek medicine diary hai, jo doctor ke bataye schedule ko follow karne mein madad karti hai. Ye dosage nahi batati aur na hi treatment badalti hai.",
    ],
    en: [
      "Pincode Partner MediMate is a private medicine diary for you and your family. Enter the schedule your doctor gave you once, and it reminds you at each dose, keeps a history and alerts you before stock runs out.",
      "MediMate tracks each dose as Taken, Skipped or Missed, keeps separate family profiles and sends refill alerts. It never gives medical advice.",
      "With Pincode Partner MediMate you never lose track of a dose, and you get a refill alert before you run out. It also supports caregivers with permission-based access.",
    ],
  },
  tripkhata: {
    hi: [
      "Pincode Partner TripKhata ek shared kharcha tracker hai trips aur groups ke liye. Sab apna kharcha ek ledger mein daalte hain, balances apne aap calculate hote hain, aur ye sabse kam payments mein hisaab barabar karne ka suggestion deta hai.",
      "TripKhata mein friends ya family ek hi trip ledger mein kharche likhte hain. Kaun kisko kitna dega, ye app nikaal deta hai. Paisa app se nahi bhejna, UPI, cash ya bank se khud dena hota hai.",
      "Pincode Partner TripKhata se trip ke baad hisaab ka jhanjhat khatam. Equal, exact, percentage ya share ke hisaab se split karo, aur sabko ek jaise numbers dikhte hain.",
      "TripKhata group ke kharche ka ek shared hisaab-kitaab hai, jo khud calculate karke bata deta hai ki kaun kisko kitna dega.",
    ],
    en: [
      "Pincode Partner TripKhata is a shared expense tracker for trips and groups. Everyone logs what they paid in one ledger, balances are calculated automatically, and it suggests the fewest payments to settle up.",
      "With TripKhata friends or family record expenses in one trip ledger and the app works out who owes whom. Money moves outside the app, by UPI, cash or bank transfer.",
      "Pincode Partner TripKhata ends the accounting after a trip. Split equally, by exact amount, by percentage or by shares, and everyone sees the same numbers.",
    ],
  },
  yaaddilao: {
    hi: [
      "Pincode Partner YaadDilao ek reminder app hai jo aapki tarah bolta samajhta hai. Hindi, Hinglish ya English mein bolo ya likho, aur ye date, time aur kitna pehle alert dena hai, sab khud nikaal leta hai. Sign-up ki zarurat nahi.",
      "YaadDilao mein bas bolo \"Kal 9 baje meeting, 5 minute pehle\" aur reminder ban jaata hai. Ye offline bhi kaam karta hai aur aapki voice record nahi karta.",
      "Pincode Partner YaadDilao ek voice aur text reminder app hai: bol ya likh, ye time par yaad dilayega. Multiple alerts, recurring reminders aur snooze sab hai.",
      "Simple shabdon mein: YaadDilao aapka apna yaad dilane wala app hai, jo Hindi, Hinglish aur English samajhta hai aur pehle confirm karta hai ki aapne kya kaha.",
    ],
    en: [
      "Pincode Partner YaadDilao is a reminder app that listens the way you speak. Say or type it in Hindi, Hinglish or English, and it works out the date, time and how early to alert you. No sign-up needed.",
      "With YaadDilao you just say \"Kal 9 baje meeting, 5 minute pehle\" and the reminder is created. It works offline and never records your voice.",
      "Pincode Partner YaadDilao is a voice and text reminder app with multiple advance alerts, recurring reminders and snooze, and it confirms what it understood before saving.",
    ],
  },
};

const NO_PRICE_HI = [
  "{n} ka pricing abhi coming soon hai. Jaise hi announce hoga, Pincode Partner team bata degi.",
  "{n} ki pricing abhi announce nahi hui hai (coming soon). Update ke liye contact@digitalbookofindia.com par likh sakte ho.",
  "Abhi {n} ka price coming soon hai. Announce hote hi yahan aur website par dikh jayega.",
  "{n} ki pricing jald hi aa rahi hai. Tab tak aap iske baare mein kuch bhi pooch sakte ho.",
];
const NO_PRICE_EN = [
  "Pricing for {n} is coming soon. The Pincode Partner team will announce it.",
  "{n} pricing has not been announced yet (coming soon). You can write to contact@digitalbookofindia.com for updates.",
  "The price of {n} is coming soon. It will show here and on the website as soon as it is announced.",
];
const PRICE_HI = [
  "{n} ka price {p} hai.",
  "Abhi {n} ki pricing {p} hai.",
  "{n} {p} mein available hoga.",
];
const PRICE_EN = [
  "{n} is priced at {p}.",
  "The current price of {n} is {p}.",
  "{n} costs {p}.",
];
const SECURITY_PRICE_HI = [
  "{n} ka price {p} hai. Camera request Pincode Partner app mein bhejo; Pincode Partner team approve kare to app mein hi payment hota hai (website ya chat par nahi).",
  "{n} {p} ka hai. App mein request bhejo, approval ke baad payment bhi app se hi hoga.",
  "{n} ki price {p} hai. Payment sirf Pincode Partner app se hota hai, request approve hone ke baad.",
];
const SECURITY_PRICE_EN = [
  "{n} is priced at {p}. Send your camera request in the Pincode Partner app; once the Pincode Partner team approves it, you pay in the app (not on the website or in chat).",
  "{n} costs {p}. Request it in the Pincode Partner app and, after approval, complete the payment there.",
  "The price of {n} is {p}. Payment is only in the Pincode Partner app, after your request is approved.",
];
const SECURITY_PRICES = { counterguard: "₹899", watchguard: "₹799" };

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
// NOTE: "me" and "app" are deliberately NOT in this list even though they occur in Hinglish — both are
// extremely common standalone ENGLISH words ("tell me", "marketplace app"), and including them caused
// plain English questions to be mistaken for Hinglish and answered in Hindi.
const isHinglish = (t) =>
  /[ऀ-ॿ]/.test(t) || /\b(kya|hai|hain|h|batao|bataiye|bataye|ke|ki|ka|mein|kitna|kitne|kitni|kimat|bare|baare|kaise|nahi|aur)\b/.test(t);

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[?!.,;:]+/g, " ")
    .replace(/\bdbi\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Product keys whose alias appears in the text.
const aliasMatches = (t) => Object.keys(PRODUCTS).filter((k) => PRODUCTS[k].alias.test(t));

const FILLERS = /\b(what|whats|is|are|tell|me|about|explain|kya|hai|hain|h|batao|bataiye|bataye|ke|ki|ka|baare|bare|mein|me|ek|the|a|an|app|product|it|yeh|ye|ise|isko|detail|details|info|information|jaankari|samjhao|samjhaiye|please|plz|pls|bhai|yaar)\b/g;
const PRICE_WORDS = /\b(price|pricing|cost|costs|kitna|kitne|kitni|rate|rates|fee|fees|charge|charges|kimat|keemat|paisa|paise|plan|plans|subscription)\b/;
const PRICE_WORDS_G = new RegExp(PRICE_WORDS.source, "g");

// ── Pincode Partner Franchise (franchise.digitalbookofindia.com). Facts from francise/src/data/plansData.js ──
const FRANCHISE_GATE = /franchise|franchisee|francise/;
const FRANCHISE = {
  what: {
    hi: [
      "Pincode Partner Franchise mein aap apne pincode ke territory ke partner bante ho. 3 plans hain: Business Onboarding (local businesses ko Pincode Partner par laana), Security Franchise (WatchGuard/CounterGuard device bechna) aur HRMS Franchise (Staffypie bechna). Chauthi option Custom Franchise hai, jo aapki zarurat ke hisaab se banti hai. Training aur support Pincode Partner team deti hai.",
      "Pincode Partner Franchise ek low-investment business hai. Teen ready plans hain, har ek ₹25,000 (₹10,000 pehle, baaki 2 installments of ₹7,500), aur custom deal alag se banti hai. Platform ready hai, aapko kuch build nahi karna.",
    ],
    en: [
      "With the Pincode Partner Franchise you become the partner for your pincode territory. There are 3 ready plans: Business Onboarding (bring local businesses onto Pincode Partner), Security Franchise (sell the WatchGuard/CounterGuard device) and HRMS Franchise (sell Staffypie), plus a Custom Franchise built around your needs. The Pincode Partner team provides training and support.",
      "The Pincode Partner Franchise is a low-investment business. The three ready plans are ₹25,000 each (₹10,000 first, the rest in 2 installments of ₹7,500), and a custom deal is made separately. The platform is ready, so you build nothing.",
    ],
  },
  price: {
    hi: [
      "Franchise ke teeno ready plans (Business Onboarding, Security Franchise aur HRMS Franchise) ₹25,000 ke hain: ₹10,000 pehle aur baaki 2 installments of ₹7,500. Custom Franchise ka price fixed nahi hota, wo aapki zarurat ke hisaab se tay hota hai.",
      "Franchise fee ₹25,000 hai (Onboarding, Security aur HRMS teeno ke liye). Payment aasaan hai: ₹10,000 shuru mein, phir 2 baar ₹7,500. Custom plan ka price baat karke tay hota hai.",
    ],
    en: [
      "All three ready franchise plans (Business Onboarding, Security Franchise and HRMS Franchise) cost ₹25,000: ₹10,000 initially and the rest in 2 easy installments of ₹7,500. The Custom Franchise has no fixed price, it is set around your requirement.",
      "The franchise fee is ₹25,000 for Onboarding, Security and HRMS. You pay ₹10,000 first and then 2 installments of ₹7,500. The Custom plan is priced after discussing your needs.",
    ],
  },
  installments: {
    hi: ["Franchise fee ₹25,000 hai. Aap ₹10,000 shuru mein dete ho aur baaki 2 aasaan installments of ₹7,500 mein. GST ya aur terms ke baare mein Pincode Partner team pehli call par bata degi."],
    en: ["The franchise fee is ₹25,000. You pay ₹10,000 initially and the rest in 2 easy installments of ₹7,500. The Pincode Partner team explains GST and any other terms on the first call."],
  },
  onboarding: {
    hi: ["Business Onboarding Franchise ₹25,000 (₹10,000 + 2 installments of ₹7,500) ka hai. Aap apne territory ki shops, clinics, restaurants, salons jaise businesses ko Pincode Partner par onboard karte ho. Aapko platform access, partner dashboard, training aur marketing material milta hai. Pehli baar business karne walon ke liye bhi sahi hai."],
    en: ["The Business Onboarding Franchise is ₹25,000 (₹10,000 + 2 installments of ₹7,500). You onboard shops, clinics, restaurants, salons and other local businesses onto Pincode Partner, and you get platform access, a partner dashboard, training and marketing material. It suits first-time entrepreneurs too."],
  },
  security: {
    hi: ["Security Franchise ₹25,000 (₹10,000 + 2 installments of ₹7,500) ka hai. Aap Pincode Partner hardware device ke saath koi ek model bechte ho: WatchGuard (night guard) ya CounterGuard (galla monitoring). Dono shop ke maujooda CCTV par chalte hain, aur agar shop mein camera nahi hai to Pincode Partner install bhi kar deta hai."],
    en: ["The Security Franchise is ₹25,000 (₹10,000 + 2 installments of ₹7,500). You sell the Pincode Partner hardware device with any one model, WatchGuard (night guard) or CounterGuard (cash-counter monitoring). Both work on the shop's existing CCTV, and Pincode Partner can install cameras if a shop has none."],
  },
  hrms: {
    hi: ["HRMS Franchise ₹25,000 (₹10,000 + 2 installments of ₹7,500) ka hai. Isme aap Staffypie (staffypie.com) bechte ho: AI attendance, payroll, leave, shifts, live tracking aur reports ek hi platform mein, saath mein team chat, video meetings aur HR letters. HR ya software ka knowledge zaruri nahi, training aur demo support milta hai."],
    en: ["The HRMS Franchise is ₹25,000 (₹10,000 + 2 installments of ₹7,500). You sell Staffypie (staffypie.com): AI attendance, payroll, leave, shifts, live tracking and reports in one platform, plus team chat, video meetings and HR letters. No HR or software knowledge is needed, and training and demo support are provided."],
  },
  custom: {
    hi: ["Custom Franchise mein price fixed nahi hota. Agar aapko kai cities, Onboarding aur Security ka combination, bulk requirement ya khaas terms chahiye, to form bharo. Pincode Partner team call karke aapke hisaab se deal banati hai. Form bharne se koi commitment nahi hota."],
    en: ["The Custom Franchise has no fixed price. If you want several cities, a combination of Onboarding and Security, bulk requirements or special terms, fill the form and the Pincode Partner team will call and build a deal for you. Submitting the form commits you to nothing."],
  },
  how: {
    hi: ["Franchise site (franchise.digitalbookofindia.com) par apna plan chunkar chhota sa interest form bharo. Pincode Partner team aapko call karke sab samjhati hai, aur aap aage badhna chahein tabhi process shuru hota hai. Aap site se WhatsApp ya call bhi kar sakte ho."],
    en: ["Open the franchise site (franchise.digitalbookofindia.com), pick your plan and fill the short interest form. The Pincode Partner team calls to explain everything, and the process starts only if you want to go ahead. You can also reach them by WhatsApp or call from the site."],
  },
};
const FRANCHISE_FILLERS = /\b(what|whats|is|are|tell|me|about|explain|kya|hai|hain|h|batao|bataiye|bataye|ke|ki|ka|baare|bare|mein|me|ek|the|a|an|it|yeh|ye|ise|isko|detail|details|info|information|jaankari|samjhao|samjhaiye|please|plz|pls|bhai|yaar|dbi|plan|plans|its|their|and|aur|franchise|franchisee|francise)\b/g;
const franchiseCanned = (t, hi) => {
  if (!FRANCHISE_GATE.test(t)) return null;
  if (/\b(profit|earning|earnings|income|kamai|kamayi|munafa|commission|return|returns|refund|gst|roi|salary)\b/.test(t)) return null; // not stated on the franchise site: let the AI say so
  let topic = null;
  if (/\b(installments?|instalments?|emi|kisht|kist)\b/.test(t)) topic = "installments";
  else if (/\bcustom\b/.test(t)) topic = "custom";
  else if (/\bstaffypie\b|\bhrms\b/.test(t)) topic = "hrms";
  else if (/\b(security|watch\s*guard|counter\s*guard)\b/.test(t)) topic = "security";
  else if (/\b(onboarding|onboard)\b/.test(t)) topic = "onboarding";
  else if (/\b(price|prices|pricing|cost|costs|kitna|kitne|kitni|rate|rates|kimat|keemat|paisa|paise|investment|invest|fees?|monthly|yearly|annual|subscription)\b/.test(t)) topic = "price";
  else if (/\b(how|kaise|apply|join|start|enquiry|inquiry|contact|sign ?up|register|form)\b/.test(t)) topic = "how";
  else {
    const rest = t.replace(FRANCHISE_FILLERS, " ").replace(/\s+/g, " ").trim();
    if (!rest) topic = "what";
  }
  if (!topic) return null;
  // franchise plans and the business listing plans are two different things: say so when the plans themselves are asked about
  const note = topic === "what" || topic === "price"
    ? hi
      ? "\n\nYe Pincode Partner Franchise ke plans hain. Business listing ke plans alag hain: unke liye 'listing plans' poochiye."
      : "\n\nThese are the Pincode Partner Franchise plans. The business listing plans are separate: ask me about the 'listing plans'."
    : "";
  return pick(hi ? FRANCHISE[topic].hi : FRANCHISE[topic].en) + note;
};

// "What services / products does Pincode Partner provide?" overview (the 5 everyday apps + security, listing, map, marketplace, HRMS and franchise)
const SERVICES = {
  hi: [
    "Pincode Partner ek hi jagah par kai services deta hai: 1) Business Listing aur Pincode Partner Map (verified local businesses dhoondhna aur register karna), 2) Security: Pincode Partner CounterGuard (galla monitoring) aur Pincode Partner WatchGuard (night guard), dono aapke maujooda CCTV par, 3) 5 everyday apps: Rakshak (safety SOS), HerCare (period tracker, sirf women ke liye), MediMate (dawai reminder), TripKhata (trip ka shared kharcha) aur YaadDilao (voice reminder), 4) Pincode Partner Marketplace, 5) Staffypie HRMS aur Pincode Partner Franchise (business ke mauke). Kisi ke baare mein jaanna ho to uska naam likho.",
    "Pincode Partner ke 5 everyday apps hain: Rakshak (personal safety SOS), HerCare (women ka period tracker), MediMate (medicine reminder), TripKhata (group kharcha) aur YaadDilao (voice reminder). Inke alawa Business Listing aur Map, security ke liye CounterGuard aur WatchGuard, Marketplace, Staffypie HRMS aur Pincode Partner Franchise bhi hain. Kisi ek ke baare mein pooch sakte ho.",
  ],
  en: [
    "Pincode Partner offers several services in one place: 1) Business Listing and Pincode Partner Map (find and register verified local businesses), 2) Security: Pincode Partner CounterGuard (cash-counter monitoring) and Pincode Partner WatchGuard (night guard), both on your existing CCTV, 3) 5 everyday apps: Rakshak (safety SOS), HerCare (period tracker, women only), MediMate (medicine reminders), TripKhata (shared trip expenses) and YaadDilao (voice reminders), 4) Pincode Partner Marketplace, 5) Staffypie HRMS and the Pincode Partner Franchise (business opportunities). Ask me about any of them by name.",
    "Pincode Partner has 5 everyday apps: Rakshak (personal safety SOS), HerCare (women's period tracker), MediMate (medicine reminders), TripKhata (group expenses) and YaadDilao (voice reminders). It also offers Business Listing and Map, CounterGuard and WatchGuard for security, the Marketplace, Staffypie HRMS and the Pincode Partner Franchise. Ask about any one by name.",
  ],
};
const servicesCanned = (raw, t, hi) => {
  if (!/\b(dbi|digital\s*book)/i.test(raw)) return null;
  if (!/\b(services?|products?|offerings?|provide[sd]?|offers?|apps)\b/.test(t)) return null;
  if (!/\b(what|which|kya|kaun|kaunsi|kaunse|list|all|sab)\b/.test(t)) return null;
  if (PRICE_WORDS.test(t) || aliasMatches(t).length || FRANCHISE_GATE.test(t)) return null;
  return pick(hi ? SERVICES.hi : SERVICES.en);
};

// Returns a ready answer string, or null so the AI answers.
exports.matchCanned = (message, prices) => {
  const raw = fixCommonTypos(String(message || ""));
  // "which plan has the enquiry inbox?": answered from the plan features. Not for "which plan is best", franchise or Staffypie questions.
  if (
    raw.length <= 90 &&
    /(which|kaun|konse|kaunsa|kaunse|kis).{0,20}plans?/i.test(raw) &&
    /(has|have|include|includes|included|milta|milti|mein|with)/i.test(raw) &&
    !/best|better|recommend|suitable|sahi|achha|accha|turnover|franchis|staffy|hrms|partner/i.test(raw)
  ) {
    const hi = isHinglish(norm(raw));
    return planFeatures.whichPlanHas(raw, hi) || (hi ? "Ye feature mujhe kisi plan mein nahi mila.\n\n" : "I could not find that feature in any plan.\n\n") + planFeatures.overview(hi);
  }
  const fromBank = faqAnswer(raw, isHinglish(norm(raw)));
  if (fromBank) return fromBank;
  if (raw.length > 90) return null;
  const t = norm(raw);
  if (!t || t.split(" ").length > 9) return null;

  const fr =
    franchiseCanned(t, isHinglish(t)) ||
    (STAFFYPIE_CANNED_GATE.test(t) && !FRANCHISE_GATE.test(t) ? staffypieCanned(t, isHinglish(t), pick) : null) ||
    servicesCanned(raw, t, isHinglish(t));
  if (fr) return fr;

  const hit = aliasMatches(t);
  if (hit.length !== 1) return null;
  const key = hit[0];
  const rest = t.replace(PRODUCTS[key].alias, " ").replace(PRICE_WORDS_G, " ").replace(FILLERS, " ").replace(/\s+/g, " ").trim();
  if (rest) return null; // anything extra means it is a specific question: let the AI answer

  const hi = isHinglish(t);
  const name = PRODUCTS[key].name;

  // "what is it AND what does it cost" is two questions: let the AI answer both
  const asksWhatIs =
    /\b(what is|whats|tell me about|about|batao|bataiye)\b/.test(t) ||
    new RegExp("(" + PRODUCTS[key].alias.source + ")\\s+(kya\\s+hai|kya\\s+h)\\b").test(t);
  if (PRICE_WORDS.test(t) && asksWhatIs) return null;

  if (PRICE_WORDS.test(t)) {
    if (key === "counterguard" || key === "watchguard") return pick(hi ? SECURITY_PRICE_HI : SECURITY_PRICE_EN).split("{n}").join(name).split("{p}").join(SECURITY_PRICES[key]);
    const p = prices && prices[key];
    if (p && p.price) {
      const label = `${p.price}${p.period ? " " + p.period : ""}`;
      return pick(hi ? PRICE_HI : PRICE_EN).split("{n}").join(name).split("{p}").join(label) + (p.note ? ` (${p.note})` : "");
    }
    return pick(hi ? NO_PRICE_HI : NO_PRICE_EN).split("{n}").join(name);
  }
  return pick(hi ? WHAT_IS[key].hi : WHAT_IS[key].en);
};

// Which product knowledge blocks the AI needs for this message (and the last few turns, for follow-ups like "price?").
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
        "Main sirf Pincode Partner se jude sawalon mein madad kar sakta hoon: business dhoondhna, register aur list karna, plans aur prices, aur Pincode Partner ke products aur apps. Pincode Partner ke baare mein kuch poochiye.",
        "Ye sawal mere dayre se bahar hai. Main Pincode Partner ke liye hoon: business search, registration, plans, CounterGuard, WatchGuard aur everyday apps. Pincode Partner ke baare mein kya jaanna hai?",
      ])
    : pick([
        "I can help only with Pincode Partner: finding businesses, registering and listing yours, plans and prices, and the Pincode Partner products and apps. Please ask me something about Pincode Partner.",
        "That is outside what I can help with. I am here for Pincode Partner: business search, registration, plans, CounterGuard, WatchGuard and the everyday apps. What would you like to know about Pincode Partner?",
      ]);
};

exports.productsNeeded = (message, history) => {
  const recent = [message, ...(Array.isArray(history) ? history.slice(-4).map((m) => (m && m.content) || "") : [])]
    .join(" ")
    .toLowerCase();
  const out = new Set();
  for (const k of Object.keys(PRODUCTS)) if (PRODUCTS[k].gate.test(recent)) out.add(k);
  if (/\b(cctv|camera|cameras|theft|chori)\b/.test(recent)) {
    out.add("counterguard");
    out.add("watchguard");
  }
  return out;
};

// One short line per product, always sent, so the bot knows what exists without loading every full block.
exports.PRODUCT_INDEX = `Pincode Partner PRODUCT INDEX (one line each; full details are added when a user asks about a product):
- Pincode Partner CounterGuard: AI for a shop's cash counter (galla) using existing CCTV via the Pincode Partner hardware device; flags activity as short clips.
- Pincode Partner WatchGuard: night guard for a closed shop using existing CCTV via the Pincode Partner hardware device; instant photo alerts.
- Pincode Partner Rakshak: personal safety app, one-tap SOS with live location to trusted contacts.
- Pincode Partner HerCare: private period tracker and self-care app for women only.
- Pincode Partner MediMate: medicine schedule, dose tracking and refill-alert app for individuals and families.
- Pincode Partner TripKhata: shared trip and group expense ledger with automatic balances.
- Pincode Partner YaadDilao: voice and text reminder app in Hindi, Hinglish and English.
- Pincode Partner Creator Studio: COMING SOON (page /creator-studio). For creators who want to collaborate with Pincode Partner from their social channels. Creators can connect with Pincode Partner on X, Facebook, Instagram or LinkedIn, or send an enquiry on that page. No terms, fees or eligibility are announced: say so, never guess.
`;
