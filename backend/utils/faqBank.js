// Predefined question bank: ready answers with NO AI call. Each entry has the chip/question text (q),
// an optional extra matcher (re, tested on the lower-case text), and one or more answer cores in Hindi (Hinglish)
// and English. Every reply is wrapped in a random opener/closer, so the same question reads differently each time.
// Facts only: from the Pincode Partner plans config and registration flow.
// If a fact changes, change it here.
const { PLANS, GST_RATE, getPlan } = require("../config/plans");
const { fixCommonTypos } = require("./textNormalize");
const planFeatures = require("./planFeatures");

const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");
const total = (b) => rupees(Math.round(b * (1 + GST_RATE)));
const PLAN_KEYS = ["imes_monthly", "imes_yearly", "micro_monthly", "micro_yearly", "small_monthly", "small_yearly", "medium_monthly", "medium_yearly", "utility_monthly", "utility_yearly"];
const planBit = (type, hi) => {
  const p = getPlan(type);
  const m = p.cycleMonths === 1 ? (hi ? "1 mahina" : "1 month") : p.cycleMonths === 12 ? (hi ? "1 saal" : "1 year") : p.cycleMonths + (hi ? " mahine" : " months");
  const name = p.label;
  const sale = p.onSale ? (hi ? ` (${p.saleLabel} price, normal ${rupees(p.regularBase)})` : ` (${p.saleLabel} price, normally ${rupees(p.regularBase)})`) : "";
  // the new plan names already say Monthly / Yearly, so the length is added only for the old plans
  return `${name}${p.family ? "" : ` (${m})`}: ${rupees(p.base)} + 18% GST = ${total(p.base)}${sale}`;
};
const allPlans = (hi) => PLAN_KEYS.map((t) => planBit(t, hi)).join("; ");
const plansOf = (kind, hi) => PLAN_KEYS.filter((t) => t.endsWith(kind)).map((t) => planBit(t, hi)).join("; ");
const WHO_EN = "IMEs Plan is for annual turnover up to ₹20 lakh (suppliers of services) or ₹40 lakh (suppliers of goods), both at the same price; Micro Enterprises up to ₹10 crore; Small Enterprises up to ₹100 crore; Medium Enterprises up to ₹500 crore. Utility Plan is a separate plan for utilities in the private or government sector, such as petrol pumps, banks, public sector organisations, and religious places and monuments, and has no turnover limit.";
const WHO_HI = "IMEs Plan un businesses ke liye hai jinka saalana turnover services mein ₹20 lakh tak ya goods mein ₹40 lakh tak hai (dono ka price ek jaisa); Micro Enterprises ₹10 crore tak; Small Enterprises ₹100 crore tak; Medium Enterprises ₹500 crore tak. Utility Plan alag plan hai, private ya government sector ki utilities (jaise petrol pump, bank, public sector sansthayen, dharmik sthal aur smarak) ke liye, aur ismein turnover ki koi limit nahi.";

// ── plan answers are shown as a clean list: one plan per line, who it is for under it ──
const FAMS = ["imes", "micro", "small", "medium", "utility"];
const FNAME = { imes: "IMEs", micro: "Micro Enterprises", small: "Small Enterprises", medium: "Medium Enterprises", utility: "Utility" };
const FWHO = {
  imes: { en: "Turnover up to ₹20 lakh (services) or ₹40 lakh (goods), same price", hi: "Turnover services mein ₹20 lakh tak ya goods mein ₹40 lakh tak, price ek jaisa" },
  micro: { en: "Turnover up to ₹10 crore", hi: "Turnover ₹10 crore tak" },
  small: { en: "Turnover up to ₹100 crore", hi: "Turnover ₹100 crore tak" },
  medium: { en: "Turnover up to ₹500 crore", hi: "Turnover ₹500 crore tak" },
  utility: { en: "No turnover limit. For utilities in the private or government sector, such as petrol pumps, banks, public sector organisations, and religious places and monuments", hi: "Turnover ki limit nahi. private ya government sector ki utilities (jaise petrol pump, bank, public sector sansthayen, dharmik sthal aur smarak) ke liye" },
};
const baseOf = (fam, kind) => getPlan(fam + "_" + kind).base;
const savedOf = (fam) => baseOf(fam, "monthly") * 12 - baseOf(fam, "yearly");
const planTable = (hi) =>
  FAMS.map((fam) => "• " + FNAME[fam] + ": " + rupees(baseOf(fam, "monthly")) + "/" + (hi ? "mahina" : "month") + (hi ? " ya " : " or ") + rupees(baseOf(fam, "yearly")) + "/" + (hi ? "saal" : "year") + "\n  " + FWHO[fam][hi ? "hi" : "en"]).join("\n");
const cycleTable = (kind, hi, withSaving) =>
  FAMS.map((fam) => "• " + FNAME[fam] + ": " + rupees(baseOf(fam, kind)) + (withSaving ? (hi ? " (12 monthly payments se " + rupees(savedOf(fam)) + " sasta)" : " (saves " + rupees(savedOf(fam)) + " compared with 12 monthly payments)") : "")).join("\n");
const whoLines = (hi) => FAMS.map((fam) => "• " + FNAME[fam] + ": " + FWHO[fam][hi ? "hi" : "en"]).join("\n");
const savingLines = (hi) =>
  FAMS.map((fam) => "• " + FNAME[fam] + ": " + rupees(baseOf(fam, "monthly")) + "/" + (hi ? "mahina" : "month") + (hi ? " ya " : " or ") + rupees(baseOf(fam, "yearly")) + "/" + (hi ? "saal" : "year") + " (" + (hi ? "yearly mein " : "saves ") + rupees(savedOf(fam)) + (hi ? " bachta hai)" : " yearly)")).join("\n");

// Answers start straight away (no "Quick answer:" style lead-in).
const LEAD = {
  en: [""],
  hi: [""],
};
const TAIL = {
  en: ["", "", "", " Anything else you would like to know?", " Ask me if you want more detail.", " Happy to explain more."],
  hi: ["", "", "", " Aur kuch poochna ho to bataiye.", " Zyada detail chahiye to poochiye.", " Aur jaankari ke liye poochh sakte ho."],
};

// [question, extra regex (optional, string), en core(s), hi core(s)]   (core may be a function(hi))
const E = (q, re, en, hi) => ({ q, re: re ? new RegExp(re, "i") : null, en: [].concat(en), hi: [].concat(hi) });

// Short chit-chat ("hi", "ok", "thanks"): answered without any AI call. plain = no extra closing line, hi = always Hinglish.
const C = (q, re, en, hi, opts = {}) => ({ ...E(q, re, en, hi), plain: true, forceHi: !!opts.hi });

const BANK = [
  // ───────────────────────── Chit-chat ─────────────────────────
  C("Hello", "^(hi|hii+|hello|hey|hlo|helo|hey there|hi there|good (morning|afternoon|evening))( ji| bhai| sir)?$",
    ["Hello! I am the Pincode Partner assistant. Ask me about Pincode Partner, its products and plans, or find a business near you.",
     "Hi there! You can ask me about Pincode Partner, registering your business, plans and prices, or search for a business."],
    ["Namaste! Main Pincode Partner ka assistant hoon. Pincode Partner, uske products aur plans ke baare mein poochiye, ya koi business search kijiye."]),
  C("Namaste", "^(namaste|namaskar|pranam|ram ram|jai hind|hi ji|hello ji)( ji| bhai| sir)?$",
    "Namaste!", ["Namaste! Main Pincode Partner ka assistant hoon. Pincode Partner, uske products aur plans ke baare mein poochiye, ya koi business search kijiye.",
     "Namaste ji! Pincode Partner ke baare mein kuch bhi poochiye, ya apne paas ka koi business dhoondhiye."], { hi: true }),
  C("Okay", "^(yes|yeah|yep|yup|ok|okay|k|sure|got it|cool|nice|great|fine|alright|yes please|ok sure|ok thanks)$",
    ["Great! Ask me anything about Pincode Partner whenever you like.", "Okay! Let me know what you would like to know about Pincode Partner."],
    ["Theek hai! Pincode Partner ke baare mein jo poochna ho poochiye."]),
  C("Achha", "^(haan|han|haa|ha|ji|ji haan|haan ji|acha|accha|achha|achcha|acha ji|theek hai|thik hai|theek|thik|samajh gaya|samajh gayi|badhiya|bahut badhiya|sahi hai|ok ji)$",
    "Okay!", ["Theek hai! Pincode Partner ke baare mein aur kuch jaanna ho to poochiye.", "Achha! Aur kuch poochna ho to bataiye."], { hi: true }),
  C("How are you", "^(how are you|how r u|how are you doing|how is it going|kaise ho|kya haal hai|kya haal chal)$",
    ["I am doing well, thank you! How can I help you with Pincode Partner today?"],
    ["Main theek hoon, shukriya! Pincode Partner ke baare mein main aapki kya madad kar sakta hoon?"]),
  C("Thanks", "^(thanks|thank you|thankyou|thx|thanks a lot|thank you so much|many thanks)$",
    ["You are welcome! Ask me anything else about Pincode Partner.", "Happy to help! Let me know if you need anything else."],
    ["Aapka swagat hai! Pincode Partner ke baare mein aur kuch poochna ho to bataiye."]),
  C("Shukriya", "^(shukriya|dhanyavad|dhanyawad|bahut shukriya|bahut dhanyavad|thanks ji|thank you ji|thanks bhai|shukriya ji)$",
    "You are welcome!", ["Aapka swagat hai! Aur kuch poochna ho to bataiye.", "Koi baat nahi! Pincode Partner ke baare mein aur jaanna ho to poochiye."], { hi: true }),
  C("What can you do?", "^(what can you do|who are you|what do you do|what are you|kya kar sakte ho|tum kaun ho|aap kaun ho|aap kya kar sakte ho)$",
    ["I am the Pincode Partner assistant. I can help you find logistics businesses, register and list your own, and understand plans and prices.",
     "I answer questions about Pincode Partner: business search, registration and KYC, and plans and prices."],
    ["Main Pincode Partner ka assistant hoon. Business dhoondhne, apna business register aur list karne, aur plans aur prices samajhne mein madad kar sakta hoon."]),
  C("Bye", "^(bye|goodbye|good bye|see you|see ya|ok bye|bye bye|take care)$",
    ["Goodbye! Come back anytime you need Pincode Partner.", "Bye! Have a great day."],
    ["Alvida! Jab bhi Pincode Partner ki zaroorat ho, wapas aaiye."]),
  C("Alvida", "^(alvida|tata|phir milte hain|chalo bye)$",
    "Goodbye!", ["Alvida! Jab bhi Pincode Partner ki zaroorat ho, wapas aaiye.", "Phir milte hain! Aapka din shubh ho."], { hi: true }),

  // ───────────────────────── Pincode Partner platform ─────────────────────────
  E("What is Pincode Partner?", "^(what is|about|tell me about)\\s*(Pincode Partner)?\\s*(platform|website)?$",
    ["Pincode Partner (Pincode Partner) is India's verified logistics and freight directory: you can search logistics businesses for free, and businesses can list themselves with a verified profile. It also brings AI search and a live map.",
     "Pincode Partner is a verified business listing platform for India. People search businesses by text, voice or map, and businesses get a verified digital presence with a certificate and a digital visiting card."],
    ["Pincode Partner (Pincode Partner) India ki verified logistics aur freight directory hai: aap logistics businesses free mein search kar sakte ho, aur businesses verified profile ke saath khud ko list kar sakte hain. Isme AI search aur live map bhi hai.",
     "Pincode Partner ek verified business listing platform hai. Log text, voice ya map se business dhoondhte hain, aur businesses ko verified digital presence, certificate aur digital visiting card milta hai."]),
  E("Is Pincode Partner live right now?", "launch (ho gaya|hua)|launch (kab|when)|kab launch|launched when|when (will|do|did) (the )?(listings?|platform|website) (go |become |start )?(live|launch)|listings? (kab|when) (se )?(live|dikhengi|public)",
    "Yes, Pincode Partner is live. Approved business listings are publicly visible and searchable right now on the home page search, the Search page and the Search-on-Map page.",
    "Haan, Pincode Partner live hai. Approved listings abhi home page search, Search page aur Search-on-Map par sabko dikhti hain."),
  E("How do I register my business?", "how (do i|to|can i) (register|list)( my)? (business|shop)|business (register|list) kaise|(business|shop|apna|mera)?\\s?register\\w*.{0,15}(karna|karne|kare|karu|karein|chahta|chahti|chahte)|register\\w*.{0,15}(business|shop) (karna|karne|kare|karu|karein)",
    ["Setting up your business on Pincode Partner has 3 phases: 1) fill your basic business details (Identity and Contact, 2 steps), 2) payment — choose a plan, accept the Terms and pay (your basic listing is created and an email with the GST invoice and a KYC link comes to you), 3) KYC — Operations, Verification, Documents, Face Verification, Gallery and Community, which our team approves in 3 to 4 days. After approval, log in and complete your Logistics Partner Profile (services, coverage, pricing) — that's when your business setup is fully complete. Start at Register Your Business on the home page.",
     "Click Register Your Business, verify your phone with OTP, fill your identity and contact details, pick a plan and pay. After that you complete KYC (verification, documents, face check, gallery) and our team approves the listing in 3 to 4 days. Once approved, log in and fill your Logistics Partner Profile to finish the setup."],
    ["Pincode Partner par business setup karne ke 3 phases hain: 1) apna basic business details bhariye (Identity aur Contact, 2 steps), 2) payment — plan chuniye, Terms accept karke pay kariye (aapki basic listing ban jaati hai aur GST invoice aur KYC link ka email aata hai), 3) KYC — Operations, Verification, Documents, Face Verification, Gallery aur Community, jise hamari team 3 se 4 din mein approve karti hai. Approval ke baad, login karke apna Logistics Partner Profile (services, coverage, pricing) complete kariye — tabhi aapka business setup poora hota hai. Shuru karne ke liye home page par Register Your Business dabaiye.",
     "Register Your Business par click karo, phone OTP se verify karo, identity aur contact bharo, plan chunke payment karo. Uske baad KYC (verification, documents, face check, gallery) poora karo aur hamari team 3 se 4 din mein listing approve karti hai. Approve hone ke baad login karke Logistics Partner Profile bhar do, tabhi setup poora hota hai."]),
  E("What are the steps to register?", "(registration|register)\\w*.{0,25}(steps|process)|steps.{0,25}(to |for )?register\\w*|kitne steps|registration (kaise|process)|register(ing)? process|process batao|registration kya hai|register\\w*.{0,20}(karna|karne|kare|karu|karein).{0,15}steps",
    "Setting up has 3 phases, then one more step: Phase 1) Basic business details — Identity, Contact. Phase 2) Payment — choose a plan and pay. Phase 3) KYC — Operations, Verification (DigiLocker/Aadhaar), Additional Documents (PAN/GST), Face Verification, Gallery, Community — approved in 3 to 4 days. Then: log in and complete your Logistics Partner Profile (services, coverage, pricing) to finish the setup.",
    "Setup ke 3 phases hain, phir ek aur step: Phase 1) Basic business details — Identity, Contact. Phase 2) Payment — plan chuniye aur pay kariye. Phase 3) KYC — Operations, Verification (DigiLocker/Aadhaar), Additional Documents (PAN/GST), Face Verification, Gallery, Community — 3 se 4 din mein approve hoti hai. Phir: login karke apna Logistics Partner Profile (services, coverage, pricing) bhariye, tabhi setup poora hota hai."),
  E("What documents do I need to register?", "documents?.{0,20}(needed|required|chahiye|lagenge|lagega|lagte|chahiyen|mangenge|mangta)|what documents|(kaun|kaunse|kaunse|kya|konse|kon se) se? documents?",
    "You need your Aadhaar through DigiLocker for verification, your PAN and GST details as additional documents, a live face verification, and photos of your business for the gallery.",
    "Aapko verification ke liye DigiLocker se Aadhaar, additional documents mein PAN aur GST details, live face verification aur gallery ke liye business ki photos chahiye."),
  E("What is KYC on Pincode Partner?", "what is kyc|kyc kya hai|why kyc|kyc (process|procedure|steps?)|(what is|explain) (the )?kyc",
    "KYC is the verification phase after you pay. You complete Operations, Verification (DigiLocker/Aadhaar), Additional Documents (PAN/GST), Face Verification, Gallery and Community. Our team then checks the details and approves the listing.",
    "KYC wo verification phase hai jo payment ke baad hota hai. Isme Operations, Verification (DigiLocker/Aadhaar), Additional Documents (PAN/GST), Face Verification, Gallery aur Community aate hain. Phir hamari team details check karke listing approve karti hai."),
  E("How long does approval take?", "(approval|approved|approve).*(time|long|kitna|kab)|kitne din|how many days|listing (kab|when)",
    "After you submit your KYC, our team verifies the details and your listing is approved within 3 to 4 days.",
    "KYC submit karne ke baad hamari team details verify karti hai aur aapki listing 3 se 4 din mein approve ho jaati hai."),
  E("What is the Logistics Partner Profile?", "logistics (partner )?profile|profile complete kaise|complete (my |your )?profile|service profile",
    "The Logistics Partner Profile is the last step, filled from your business dashboard after your listing is approved: your services offered, coverage area, cargo types, fleet, door-to-door capability and indicative pricing. It's what lets Pincode Partner match your business accurately when a customer searches for a specific route, service or price — your setup is complete only after this is filled in.",
    "Logistics Partner Profile aakhri step hai, jo listing approve hone ke baad aapke business dashboard se bhara jaata hai: aapki services, coverage area, cargo types, fleet, door-to-door capability aur indicative pricing. Isi se Pincode Partner aapke business ko customer ki specific route, service ya price ke hisaab se accurately match karta hai — ye bhar lene ke baad hi aapka setup poora hota hai."),
  E("What is the difference between the plans?", "(difference|compare|comparison|vs|versus|farq|fark)(?!.*(monthly|yearly)).{0,45}plans?|plans?(?!.*(monthly|yearly)).{0,40}(difference|compare|comparison|vs|versus|farq|fark)",
    () => planFeatures.overview(false), () => planFeatures.overview(true)),
  E("What does the IMEs plan include?", "(^| )imes( |$)",
    () => planFeatures.planAnswer("imes", false), () => planFeatures.planAnswer("imes", true)),
  E("What does the Micro Enterprises plan include?", "(^| )micro( enterprises?| plan)|plans? micro",
    () => planFeatures.planAnswer("micro", false), () => planFeatures.planAnswer("micro", true)),
  E("What does the Small Enterprises plan include?", "(^| )small( enterprises?| plan)|plans? small",
    () => planFeatures.planAnswer("small", false), () => planFeatures.planAnswer("small", true)),
  E("What does the Medium Enterprises plan include?", "(^| )medium( enterprises?| plan)|plans? medium",
    () => planFeatures.planAnswer("medium", false), () => planFeatures.planAnswer("medium", true)),
  E("What does the Utility plan include?", "(^| )utility( enterprises?| plan| plans)|plans? utility",
    () => planFeatures.planAnswer("utility", false), () => planFeatures.planAnswer("utility", true)),
  E("What features do the plans have?", "(features?|benefits?|facilities|kya milta|kya kya).{0,25}plans?|plans?.{0,25}(features?|benefits?|kya milta|kya kya)|what (do|does) (the )?plans? (include|offer|give)|plans? (me|mein) kya",
    () => planFeatures.overview(false), () => planFeatures.overview(true)),
  E("What are the listing plans and prices?", "(listing|subscription|business)( ke)? (plans?|prices?|pricing)|plans? and prices?|pricing plans|plans? kya hain|^(pricing|prices?|plans?|rates?|charges?|cost|fees?|plan price|kitna lagega)$|^(what are |show |tell me |list )?(the |all |your )*plans?( list)?$|^plans? (kya hai|batao|bataiye|dikhao)$",
    () => "Pincode Partner plans (prices exclude GST; 18% GST is added at checkout):\n\n" + planTable(false) + "\n\nChoose the plan that fits your annual turnover.",
    () => "Pincode Partner plans (price GST ke bina; checkout par 18% GST alag se judta hai):\n\n" + planTable(true) + "\n\nApne saalana turnover ke hisaab se plan chuniye."),
  E("Are there any other plans?", "(or bhi|aur bhi|koi aur|koi or|any other|other|more|additional|anything else|aur kuch).{0,25}plans?|plans?.{0,25}(or bhi|aur bhi|koi aur|koi or|any other|other|more)",
    () => "These are all the plans we have right now, each monthly or yearly:\n\n" + planTable(false) + "\n\nThere is no other plan. Choose the one that fits your annual turnover.",
    () => "Abhi hamare paas yehi plans hain, sab monthly ya yearly:\n\n" + planTable(true) + "\n\nIske alawa koi aur plan nahi hai. Apne saalana turnover ke hisaab se plan chuniye."),
  E("How much is the monthly plan?", "monthly (plan|price|subscription)|1 month plan",
    () => "Monthly plans (excluding GST; 18% GST is added at checkout):\n\n" + cycleTable("monthly", false) + "\n\nChoose by your annual turnover.",
    () => "Monthly plans (GST ke bina; checkout par 18% GST judta hai):\n\n" + cycleTable("monthly", true) + "\n\nApne saalana turnover ke hisaab se chuniye."),
  E("How much is the quarterly plan?", "quarterly (plan|price|subscription)|3 months? plan",
    () => "There is no quarterly plan. Plans are monthly or yearly (excluding GST):\n\nMonthly\n" + cycleTable("monthly", false) + "\n\nYearly\n" + cycleTable("yearly", false),
    () => "Quarterly plan nahi hai. Plans monthly ya yearly hain (GST ke bina):\n\nMonthly\n" + cycleTable("monthly", true) + "\n\nYearly\n" + cycleTable("yearly", true)),
  E("How much is the yearly plan?", "(yearly|annual) (plan|price|subscription)|1 year plan|saal ka plan",
    () => "Yearly plans (excluding GST; 18% GST is added at checkout):\n\n" + cycleTable("yearly", false, true) + "\n\nA yearly plan costs less than paying monthly for 12 months.",
    () => "Yearly plans (GST ke bina; checkout par 18% GST judta hai):\n\n" + cycleTable("yearly", true, true) + "\n\nYearly plan 12 mahine monthly bharne se sasta padta hai."),
  E("Is GST charged on the plans?", "gst (lagta|charged|extra|included)|plans? (with|me|mein) gst|price (includes|with) gst",
    "Yes. The plan prices shown exclude GST, and 18% GST is added at checkout and shown on your invoice.",
    "Haan. Dikhaye gaye plan prices GST ke bina hote hain, aur checkout par 18% GST judta hai aur invoice mein dikhta hai."),
  E("Is there any discount or sale on plans?", "(discount|sale|offer|offers) (on|for)? ?(plans?)?|koi (offer|discount)|sasta",
    () => PLAN_KEYS.some((t) => getPlan(t).onSale)
      ? "Right now these plans are on sale:\n\n" + PLAN_KEYS.filter((t) => getPlan(t).onSale).map((t) => "• " + planBit(t, false)).join("\n") + "\n\nThe price you see at checkout is final."
      : "No sale is running right now, so the regular prices apply (excluding GST):\n\n" + planTable(false) + "\n\nOffers can appear from time to time, and the price at checkout is final.",
    () => PLAN_KEYS.some((t) => getPlan(t).onSale)
      ? "Abhi in plans par sale chal rahi hai:\n\n" + PLAN_KEYS.filter((t) => getPlan(t).onSale).map((t) => "• " + planBit(t, true)).join("\n") + "\n\nCheckout par dikhne wala price hi final hota hai."
      : "Abhi koi sale nahi chal rahi, isliye regular price lagte hain (GST ke bina):\n\n" + planTable(true) + "\n\nOffer kabhi bhi aa sakte hain, aur checkout ka price hi final hota hai."),
  E("Can pricing change with offers?", "pricing (vary|change|varies)|price (change|badal)",
    "Yes. Prices can vary with offers and sales, so always check the price shown at checkout.",
    "Haan, offers ke hisaab se pricing badal sakti hai, isliye checkout par dikhne wala price dekh lein."),
  E("How do I pay for the plan?", "how (to|do i) pay|payment (kaise|process|how)|pay kaise",
    "After filling Identity and Contact you choose a plan, accept the Terms and Conditions and pay online. Right after payment a basic listing is created and an email with your GST invoice and a link to complete KYC arrives.",
    "Identity aur Contact bharne ke baad aap plan chunte ho, Terms and Conditions accept karte ho aur online payment karte ho. Payment ke turant baad basic listing ban jaati hai aur GST invoice aur KYC link ka email aata hai."),
  E("Will I get a GST invoice?", "(gst )?invoice|bill milega",
    "Yes. After payment an email with your GST invoice is sent to you, together with the link to complete your KYC.",
    "Haan. Payment ke baad aapko GST invoice ka email milta hai, saath mein KYC poora karne ka link bhi."),
  E("What do I get after approval?", "after approval|approval ke baad|what do i get|kya milta hai",
    "Once approved, your business gets a verified listing that anyone can search, a certificate, and a digital visiting card. You can then log in to your business account.",
    "Approve hone ke baad aapki verified listing sabko search mein dikhti hai, aapko certificate aur digital visiting card milta hai, aur aap business account mein login kar sakte ho."),
  E("Can I log in before approval?", "login (before|pehle)|log in before|approval se pehle login|login.*(approval|approve)|approval.*login",
    "No. A business cannot log in until its listing is approved. After you pay, logging in only opens the page that asks you to complete your KYC.",
    "Nahi. Listing approve hone se pehle business login nahi kar sakta. Payment ke baad login karne par sirf KYC poora karne ka page khulta hai."),
  E("What is the digital visiting card?", "digital visiting card|visiting card kya",
    "The digital visiting card is a card for your business that you receive after your listing is approved, along with your certificate.",
    "Digital visiting card aapke business ka card hai, jo listing approve hone ke baad certificate ke saath milta hai."),
  E("What is the Pincode Partner certificate?", "certificate|praman patra",
    "After approval you receive a Pincode Partner certificate for your verified listing, which shows customers that your business has been verified.",
    "Approval ke baad aapko verified listing ka Pincode Partner certificate milta hai, jo customers ko dikhata hai ki aapka business verify ho chuka hai."),
  E("Is listing free on Pincode Partner?", "(listing|list|registration|register|business).{0,20}free|free (listing|registration|me list)|what is free listing|listing free hai",
    () => "No, listing a business is not free. Searching on Pincode Partner is free for everyone, but a business needs a plan to be listed: plans start at " + rupees(Math.min(...FAMS.map((fam) => baseOf(fam, "monthly")))) + " per month (excluding GST). Ask me for the plans and prices.",
    () => "Nahi, business ko list karna free nahi hai. Pincode Partner par search sabke liye free hai, par business ko list hone ke liye plan lena padta hai: plans " + rupees(Math.min(...FAMS.map((fam) => baseOf(fam, "monthly")))) + " per month se shuru hote hain (GST ke bina). Plans aur prices poochna ho to bata dijiye."),
  E("What can the Pincode Partner bot do?", "what (can|does) (the )?(bot|assistant) do|what do you do|bot kya karta|tum kya kar sakte|aap kya kar sakte",
    "I can answer your questions about Pincode Partner, its products and plans, help you with registering a business, and find businesses for you.",
    "Main Pincode Partner, uske products aur plans ke baare mein aapke sawaalon ke jawab de sakta hoon, business register karne mein madad kar sakta hoon, aur aapke liye businesses dhoondh sakta hoon."),
  E("Is searching on Pincode Partner free?", "(search|searching) (free|kitna)|free search|search free hai",
    "Yes. Anyone can search any listing on Pincode Partner for free; only businesses that want to be listed choose a plan.",
    "Haan. Pincode Partner par koi bhi listing free mein search kar sakta hai; plan sirf un businesses ke liye hai jo khud ko list karna chahte hain."),
  E("How does Pincode Partner AI search work?", "ai search|how (does )?(the )?search work",
    "Type what you need in plain words, for example 'best hotels in Delhi' or 'restaurants near me', in English, Hindi or Hinglish, and the search shows matching verified listings as cards. You can also use the mic to speak.",
    "Jo chahiye wo seedhe shabdon mein likho, jaise 'best hotels in Delhi' ya 'restaurants near me', English, Hindi ya Hinglish mein, aur search matching verified listings cards mein dikhata hai. Mic se bol bhi sakte ho."),
  E("Can I search by voice?", "voice (search|se)|mic|bolkar search",
    "Yes. Tap the mic in the search bar, say what you are looking for and Pincode Partner searches it for you.",
    "Haan. Search bar ka mic dabao, jo chahiye bolo aur Pincode Partner use search kar deta hai."),
  E("What is Pincode Partner Map?", "search on map|nearby map|map (kya|par)",
    "Pincode Partner Map shows verified businesses on a live map, so you can see what is near you, search along a route, and open directions.",
    "Pincode Partner Map verified businesses ko live map par dikhata hai, jisse aap apne aas-paas ki listings dekh sakte ho aur route par bhi search kar sakte ho."),
  E("Is there a video showing how to register?", "(registration|register).{0,20}video|video.{0,20}(registration|register|how to (list|register))|video dikhao|register.*video dekh|video.*register.*dekh",
    "Yes — there's a short step-by-step video on the website called \"How to register your business\". Look for the round play button in the bottom-right corner of the page and tap it to watch it, or just click Register Your Business to start directly.",
    "Haan — website par ek chhota step-by-step video hai \"How to register your business\". Page ke bottom-right corner mein round play button milega, use dabake dekh sakte ho, ya seedhe Register Your Business par click karke shuru kar sakte ho."),
  E("What are Business Suites?", "business suites?",
    "There is no Business Suites plan at the moment. The plans available are IMEs, Micro Enterprises, Small Enterprises, Medium Enterprises and Utility, each monthly or yearly. Ask me for the prices.",
    "Abhi Business Suites naam ka koi plan nahi hai. Available plans IMEs, Micro Enterprises, Small Enterprises, Medium Enterprises aur Utility hain, sab monthly ya yearly. Prices poochna ho to bata dijiye."),
  E("How can I contact Pincode Partner support?", "(contact|reach|support|help) (support|team)|customer care|contact kaise|support kaise|support (number|email|contact)|(contact|helpline) (number|email)",
    "Open the Support page on the website to raise a request.",
    "Website ke Support page par request daal sakte ho."),
  E("What is Face Verification?", "face verification|face check",
    "Face Verification is one of the KYC steps: a live face check that confirms the person registering the business is real.",
    "Face Verification KYC ka ek step hai: ek live face check jo confirm karta hai ki business register karne wala asli vyakti hai."),
  E("Why does Pincode Partner ask for Aadhaar and DigiLocker?", "aadhaar|digilocker",
    "Verification in KYC is done through DigiLocker/Aadhaar so that listings belong to real, verified owners, which is what makes a Pincode Partner listing trustworthy.",
    "KYC ka Verification step DigiLocker/Aadhaar se hota hai taaki listings asli, verified owners ki hon, aur yahi Pincode Partner listing ko bharosemand banata hai."),
  E("Can I add photos to my listing?", "(add|upload) (photos?|images?|gallery)|gallery",
    "Yes. The Gallery step in KYC lets you add photos of your business, and there is also a step to add your catalog.",
    "Haan. KYC ke Gallery step mein aap business ki photos daal sakte ho, aur catalog jodne ka step bhi hai."),

  // ───────────────────────── More scenarios ─────────────────────────
  E("Which plan is best for me?", "which plan|best plan|konsa plan|kaunsa plan|turnover",
    () => "It depends on your business's annual turnover:\n\n" + whoLines(false) + "\n\nPaying yearly costs less per month than paying monthly. Prices exclude GST; 18% GST is added at checkout.",
    () => "Ye aapke business ke saalana turnover par depend karta hai:\n\n" + whoLines(true) + "\n\nYearly bharne par har mahine ka kharcha monthly se kam padta hai. Price GST ke bina hain; checkout par 18% GST judta hai."),
  E("What is the difference between monthly and yearly plan?", "monthly (and|vs|or) yearly|difference.*(monthly|yearly)",
    () => "Monthly keeps your verified listing for 1 month and yearly for 12 months. Paying yearly costs less than 12 monthly payments (excluding GST):\n\n" + savingLines(false),
    () => "Monthly mein verified listing 1 mahine aur yearly mein 12 mahine chalti hai. Yearly bharna 12 monthly payments se sasta hai (GST ke bina):\n\n" + savingLines(true)),
  E("How can I get a verified business listing?", "verified (business )?listing|get verified|verified kaise",
    "Register your business, pay for a plan and complete the KYC steps (DigiLocker/Aadhaar verification, PAN/GST documents and a face check). Once our team verifies the details, which takes 3 to 4 days, your listing goes live as a verified listing.",
    "Business register karo, plan ka payment karo aur KYC steps poore karo (DigiLocker/Aadhaar verification, PAN/GST documents aur face check). Hamari team details verify kar de, jisme 3 se 4 din lagte hain, to aapki listing verified listing ke roop mein live ho jaati hai."),
  E("Which languages does Pincode Partner support?", "(which )?languages?|hindi (me|mein)|english or hindi|bhasha|search.*(hindi|english|hinglish)|(hindi|english|hinglish).*search",
    "You can search Pincode Partner in English, Hindi or Hinglish, and the registration form is available in English and Hindi.",
    "Pincode Partner par aap English, Hindi ya Hinglish mein search kar sakte ho, aur registration form English aur Hindi dono mein hai."),
  E("How do I search for businesses near me?", "(search|find).*(near me|nearby|aas ?paas)|near me kaise",
    "Type something like 'restaurants near me' in the search bar and allow location access when asked. Pincode Partner then shows verified listings near you as cards, and you can open them on the map.",
    "Search bar mein 'restaurants near me' jaisa kuch likho aur location access allow karo. Pincode Partner aapke paas ki verified listings cards mein dikhata hai, aur aap unhe map par bhi khol sakte ho."),
];

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[?!.,;:'"()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const byQ = new Map(BANK.map((e) => [norm(e.q), e]));

const pickOf = (arr) => arr[Math.floor(Math.random() * arr.length)];
const render = (core, hi) => (typeof core === "function" ? core(hi) : core);

// Returns a ready answer, or null (the question is not in the bank).
// Several entries can legitimately match the same message with overlapping regex patterns. Picking the FIRST
// array match let a short, generic regex hijack a longer, more specific question purely because of array
// order. Instead we pick the match whose matched text is LONGEST — the most specific one — regardless of
// where it sits in BANK. The exact-question map (byQ) is still tried first and always wins outright.
const matchedLen = (re, s) => {
  const m = re.exec(s);
  return m ? m[0].length : -1;
};
const lookup = (t) => {
  let e = byQ.get(t);
  if (e) return e;
  let best = null;
  let bestLen = -1;
  for (const x of BANK) {
    if (!x.re) continue;
    const len = matchedLen(x.re, t);
    if (len > bestLen) {
      bestLen = len;
      best = x;
    }
  }
  return best;
};
const findEntry = (text) => {
  if (text.length > 120) return null;
  const t = norm(fixCommonTypos(text));
  if (!t || t.split(" ").length > 14) return null;
  const direct = lookup(t);
  if (direct) return direct;
  // "hi bot, what is pincode partner": a greeting in front of a real question is dropped and the question is matched
  const stripped = t.replace(/^(hi+|hello|hey|hlo|namaste)( (there|bot|ji))*\s+(?=\S)/, "");
  return stripped !== t ? lookup(stripped) : null;
};
exports.faqEntryQ = (raw) => {
  const e = findEntry(String(raw || ""));
  return e ? e.q : null;
};
// NOTE: "me" is deliberately NOT in this list \u2014 it is a very common standalone ENGLISH word ("tell me",
// "show me"), and including it made plain English questions get mistaken for Hindi/Hinglish.
const HINGLISH = /[\u0900-\u097F]|\b(kya|hai|hain|ka|ki|ke|ko|mein|se|kaise|kaun|kitna|kitne|kitni|nahi|nhi|chahiye|milega|milta|hota|hoti|hote|karta|karti|karte|kare|karo|kar|deta|sakta|sakte|lagta|batao|bataiye|raat|aur|pehle|baad|wala|wali|liye)\b/i;
exports.faqAnswer = (raw, isHindi) => {
  const e = findEntry(String(raw || ""));
  if (!e) return null;
  isHindi = isHindi || e.forceHi || HINGLISH.test(String(raw || ""));
  const lang = isHindi ? "hi" : "en";
  const core = render(pickOf(e[lang]), isHindi);
  if (e.plain) return core;
  return pickOf(LEAD[lang]) + core + pickOf(TAIL[lang]);
};

exports.FAQ_COUNT = BANK.length;
exports.FAQ_QUESTIONS = BANK.map((e) => e.q);
