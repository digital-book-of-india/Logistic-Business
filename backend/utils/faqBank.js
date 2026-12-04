// Predefined question bank: ready answers with NO AI call. Each entry has the chip/question text (q),
// an optional extra matcher (re, tested on the lower-case text), and one or more answer cores in Hindi (Hinglish)
// and English. Every reply is wrapped in a random opener/closer, so the same question reads differently each time.
// Facts only: from the Pincode Partner plans config, registration flow, product knowledge and the franchise / staffypie sites.
// If a fact changes, change it here.
const { PLANS, GST_RATE, getPlan } = require("../config/plans");
const staffypie = require("./staffypieFacts");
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

const MAIL = "contact@digitalbookofindia.com";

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
    ["I am the Pincode Partner assistant. I can help you find businesses, register and list your own, understand plans and prices, and tell you about Pincode Partner products like CounterGuard, WatchGuard and the everyday apps.",
     "I answer questions about Pincode Partner: business search, registration and KYC, plans and prices, the security products, everyday apps, Staffypie HRMS and the Pincode Partner Franchise."],
    ["Main Pincode Partner ka assistant hoon. Business dhoondhne, apna business register aur list karne, plans aur prices samajhne, aur CounterGuard, WatchGuard aur everyday apps jaise Pincode Partner products ke baare mein bata sakta hoon."]),
  C("Bye", "^(bye|goodbye|good bye|see you|see ya|ok bye|bye bye|take care)$",
    ["Goodbye! Come back anytime you need Pincode Partner.", "Bye! Have a great day."],
    ["Alvida! Jab bhi Pincode Partner ki zaroorat ho, wapas aaiye."]),
  C("Alvida", "^(alvida|tata|phir milte hain|chalo bye)$",
    "Goodbye!", ["Alvida! Jab bhi Pincode Partner ki zaroorat ho, wapas aaiye.", "Phir milte hain! Aapka din shubh ho."], { hi: true }),

  // ───────────────────────── Pincode Partner platform ─────────────────────────
  E("What is Pincode Partner?", "^(what is|about|tell me about)\\s*(Pincode Partner|dbi)?\\s*(platform|website)?$|dbi kya hai",
    ["Pincode Partner (Pincode Partner) is India's verified business directory: you can search local businesses for free, and businesses can list themselves with a verified profile. It also brings AI search, a live map, security products, everyday apps and a marketplace.",
     "Pincode Partner is a verified business listing platform for India. People search businesses by text, voice or map, and businesses get a verified digital presence with a certificate and a digital visiting card."],
    ["Pincode Partner (Pincode Partner) India ki verified business directory hai: aap local businesses free mein search kar sakte ho, aur businesses verified profile ke saath khud ko list kar sakte hain. Isme AI search, live map, security products, everyday apps aur marketplace bhi hai.",
     "Pincode Partner ek verified business listing platform hai. Log text, voice ya map se business dhoondhte hain, aur businesses ko verified digital presence, certificate aur digital visiting card milta hai."]),
  E("Is Pincode Partner live right now?", "is dbi (live|launched)|launch (ho gaya|hua)|kya dbi live hai|launch (kab|when)|kab launch|launched when|when (will|do|did) (the )?(listings?|platform|dbi|website) (go |become |start )?(live|launch)|listings? (kab|when) (se )?(live|dikhengi|public)",
    "Yes, Pincode Partner is live. Approved business listings are publicly visible and searchable right now on the home page search, the Search page and the Search-on-Map page.",
    "Haan, Pincode Partner live hai. Approved listings abhi home page search, Search page aur Search-on-Map par sabko dikhti hain."),
  E("How do I register my business?", "how (do i|to|can i) (register|list)( my)? (business|shop)|business (register|list) kaise",
    ["Registration has two phases. First you fill Identity and Contact (2 steps), choose a plan, accept the Terms and pay; your basic listing is created and an email with the GST invoice and a KYC link comes to you. Then you complete the KYC steps. Start at Register Your Business on the home page.",
     "Click Register Your Business, verify your phone with OTP, fill your identity and contact details, pick a plan and pay. After that you complete KYC (verification, documents, face check, gallery) and our team approves the listing in 3 to 4 days."],
    ["Registration do phases mein hota hai. Pehle Identity aur Contact (2 steps), phir plan chunke Terms accept karke payment; aapki basic listing ban jaati hai aur GST invoice aur KYC link ka email aata hai. Phir KYC steps poore karne hote hain. Shuru karne ke liye home page par Register Your Business dabaiye.",
     "Register Your Business par click karo, phone OTP se verify karo, identity aur contact bharo, plan chunke payment karo. Uske baad KYC (verification, documents, face check, gallery) poora karo aur hamari team 3 se 4 din mein listing approve karti hai."]),
  E("What are the steps to register?", "(registration|register) steps|steps to register|kitne steps",
    "There are 9 steps: 1) Identity, 2) Contact, 3) Plan and payment, then KYC: 4) Operations, 5) Verification (DigiLocker/Aadhaar), 6) Additional Documents (PAN/GST), 7) Face Verification, 8) Gallery, 9) Community. The listing is approved in 3 to 4 days after KYC.",
    "Registration mein 9 steps hain: 1) Identity, 2) Contact, 3) Plan aur payment, phir KYC: 4) Operations, 5) Verification (DigiLocker/Aadhaar), 6) Additional Documents (PAN/GST), 7) Face Verification, 8) Gallery, 9) Community. KYC ke baad 3 se 4 din mein listing approve hoti hai."),
  E("What documents do I need to register?", "documents?.*(needed|required|chahiye)|what documents|kaun se documents",
    "You need your Aadhaar through DigiLocker for verification, your PAN and GST details as additional documents, a live face verification, and photos of your business for the gallery.",
    "Aapko verification ke liye DigiLocker se Aadhaar, additional documents mein PAN aur GST details, live face verification aur gallery ke liye business ki photos chahiye."),
  E("What is KYC on Pincode Partner?", "what is kyc|kyc kya hai|why kyc|kyc (process|procedure|steps?)|(what is|explain) (the )?kyc",
    "KYC is the verification phase after you pay. You complete Operations, Verification (DigiLocker/Aadhaar), Additional Documents (PAN/GST), Face Verification, Gallery and Community. Our team then checks the details and approves the listing.",
    "KYC wo verification phase hai jo payment ke baad hota hai. Isme Operations, Verification (DigiLocker/Aadhaar), Additional Documents (PAN/GST), Face Verification, Gallery aur Community aate hain. Phir hamari team details check karke listing approve karti hai."),
  E("How long does approval take?", "(approval|approved|approve).*(time|long|kitna|kab)|kitne din|how many days|listing (kab|when)",
    "After you submit your KYC, our team verifies the details and your listing is approved within 3 to 4 days.",
    "KYC submit karne ke baad hamari team details verify karti hai aur aapki listing 3 se 4 din mein approve ho jaati hai."),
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
  E("What are the listing plans and prices?", "(listing|dbi|subscription|business)( ke)? (plans?|prices?|pricing)|plans? and prices?|pricing plans|plans? kya hain|^(pricing|prices?|plans?|rates?|charges?|cost|fees?|plan price|kitna lagega)$|^(what are |show |tell me |list )?(the |all |your |dbi )*plans?( list)?$|^plans? (kya hai|batao|bataiye|dikhao)$",
    () => "Pincode Partner plans (prices exclude GST; 18% GST is added at checkout):\n\n" + planTable(false) + "\n\nChoose the plan that fits your annual turnover. These are the Pincode Partner business listing plans; Pincode Partner Franchise has its own separate plans, so ask me about the franchise plans if you mean those.",
    () => "Pincode Partner plans (price GST ke bina; checkout par 18% GST alag se judta hai):\n\n" + planTable(true) + "\n\nApne saalana turnover ke hisaab se plan chuniye. Ye Pincode Partner ke business listing plans hain; Pincode Partner Franchise ke plans alag hain, unke liye franchise plans poochiye."),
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
  E("What is the Pincode Partner certificate?", "(dbi )?certificate|praman patra",
    "After approval you receive a Pincode Partner certificate for your verified listing, which shows customers that your business has been verified.",
    "Approval ke baad aapko verified listing ka Pincode Partner certificate milta hai, jo customers ko dikhata hai ki aapka business verify ho chuka hai."),
  E("Is listing free on Pincode Partner?", "(listing|list|registration|register|business).{0,20}free|free (listing|registration|me list)|what is free listing|listing free hai",
    () => "No, listing a business is not free. Searching on Pincode Partner is free for everyone, but a business needs a plan to be listed: plans start at " + rupees(Math.min(...FAMS.map((fam) => baseOf(fam, "monthly")))) + " per month (excluding GST). Ask me for the plans and prices.",
    () => "Nahi, business ko list karna free nahi hai. Pincode Partner par search sabke liye free hai, par business ko list hone ke liye plan lena padta hai: plans " + rupees(Math.min(...FAMS.map((fam) => baseOf(fam, "monthly")))) + " per month se shuru hote hain (GST ke bina). Plans aur prices poochna ho to bata dijiye."),
  E("What can the Pincode Partner bot do?", "what (can|does) (the )?(dbi )?(bot|assistant) do|what do you do|bot kya karta|tum kya kar sakte|aap kya kar sakte",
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
  E("What is Pincode Partner Map?", "dbi map|search on map|nearby map|map (kya|par)",
    "Pincode Partner Map shows verified businesses on a live map, so you can see what is near you, search along a route, and open directions.",
    "Pincode Partner Map verified businesses ko live map par dikhata hai, jisse aap apne aas-paas ki listings dekh sakte ho aur route par bhi search kar sakte ho."),
  E("What is the Pincode Partner Marketplace?", "dbi marketplace|marketplace (kya|app)",
    "The Pincode Partner Marketplace is Pincode Partner's marketplace app. You can get it on Google Play or use it on the web at app.digitalbookofindia.com.",
    "Pincode Partner Marketplace Pincode Partner ka marketplace app hai. Ise Google Play se le sakte ho ya web par app.digitalbookofindia.com par chala sakte ho."),
  // ── Marketplace sub-topics: the Pincode Partner Marketplace is a separate app from this website, and detailed seller/buyer/
  // order/payment/dashboard/communication/delivery workflows for it are not documented in this knowledge base.
  // These answer honestly instead of guessing, and point to what IS documented (the business-listing flow) where
  // it genuinely overlaps. Written with wide word-order-independent patterns so EN/HI/Hinglish all match the
  // same, most specific entry instead of falling back to the generic "what is marketplace" answer above.
  E("How do I register as a seller on the Pincode Partner Marketplace?",
    "(marketplace|market\\s*place).{0,50}(seller|selling|\\bsell\\b).{0,15}(regist|sign\\s*up|account|ban(u|o|e|na))|(seller|selling|\\bsell\\b).{0,15}(regist|sign\\s*up|account|ban(u|o|e|na)).{0,50}(marketplace|market\\s*place)|(marketplace|market\\s*place).{0,50}(regist|sign\\s*up|account|ban(u|o|e|na)).{0,15}(seller|selling|\\bsell\\b)|(regist|sign\\s*up|account|ban(u|o|e|na)).{0,15}(seller|selling|\\bsell\\b).{0,50}(marketplace|market\\s*place)",
    "I don't have published, Marketplace-app-specific seller sign-up steps in my knowledge base, so I won't guess at them — please check the Pincode Partner Marketplace app itself (Google Play or app.digitalbookofindia.com) for that flow. What I can confirm is the documented way to sell through Pincode Partner: register your business listing on the website (Identity + Contact, choose a plan, pay, then complete KYC), after which you can add your product catalog in the Gallery step.",
    "Pincode Partner Marketplace app ke seller sign-up steps meri knowledge base mein published nahi hain, isliye main guess nahi karunga — iske liye Pincode Partner Marketplace app (Google Play ya app.digitalbookofindia.com) khud check kijiye. Jo confirm hai wo ye hai: Pincode Partner par bechne ka documented tareeka apni business listing register karna hai (Identity + Contact, plan chuno, payment karo, phir KYC poora karo), jiske Gallery step mein aap product catalog daal sakte ho."),
  E("How do I register as a buyer on the Pincode Partner Marketplace?",
    "(marketplace|market\\s*place).{0,50}(buyer|buying|\\bbuy\\b).{0,15}(regist|sign\\s*up|account|\\bid\\b)|(buyer|buying|\\bbuy\\b).{0,15}(regist|sign\\s*up|account|\\bid\\b).{0,50}(marketplace|market\\s*place)|(marketplace|market\\s*place).{0,50}(regist|sign\\s*up|account|\\bid\\b).{0,15}(buyer|buying|\\bbuy\\b)|(regist|sign\\s*up|account|\\bid\\b).{0,15}(buyer|buying|\\bbuy\\b).{0,50}(marketplace|market\\s*place)",
    "I don't have published details on a separate buyer sign-up flow for the Pincode Partner Marketplace app in my knowledge base, so I can't walk you through it. Please check the app itself (Google Play or app.digitalbookofindia.com) — searching and browsing on Pincode Partner's website is free and needs no registration.",
    "Pincode Partner Marketplace app ke alag buyer sign-up flow ki details meri knowledge base mein nahi hain, isliye main sahi se nahi bata sakta. Iske liye app (Google Play ya app.digitalbookofindia.com) khud check kijiye — Pincode Partner website par search karna free hai aur registration nahi chahiye."),
  E("How do I list a product for sale on the Pincode Partner Marketplace?",
    "(marketplace|market\\s*place).{0,50}(list|add|upload|catalog).{0,20}(product|item|goods)?|(list|add|upload)\\s*(a\\s*)?(product|item)s?.{0,50}(marketplace|market\\s*place)",
    "The exact product-listing steps inside the Pincode Partner Marketplace app aren't in my knowledge base, so I won't make them up. What I do know: a business catalog is added during the Gallery/catalog step of KYC on the website after your business listing is approved — that's the documented path for getting products listed through Pincode Partner.",
    "Pincode Partner Marketplace app ke andar product list karne ke exact steps meri knowledge base mein nahi hain, isliye main bana kar nahi bataunga. Jo pata hai: business listing approve hone ke baad website ke KYC ke Gallery/catalog step mein product catalog daala jaata hai — Pincode Partner se products list karne ka yahi documented tareeka hai."),
  E("How do I manage my orders on the Pincode Partner Marketplace?",
    "(marketplace|market\\s*place).{0,50}(order|orders)|(order|orders).{0,50}(marketplace|market\\s*place)",
    "Order management inside the Pincode Partner Marketplace app isn't covered in my knowledge base, so I can't give you exact steps — please check the Marketplace app itself (Google Play or app.digitalbookofindia.com) or contact Pincode Partner support for that.",
    "Pincode Partner Marketplace app mein order management ke baare mein meri knowledge base mein kuch nahi hai, isliye exact steps nahi bata sakta — iske liye Marketplace app (Google Play ya app.digitalbookofindia.com) khud check kijiye ya Pincode Partner support se poochhiye."),
  E("What is the payment process for sellers on the Pincode Partner Marketplace?",
    "(marketplace|market\\s*place).{0,50}(payment|pay\\b|payout|paid).{0,20}(seller)?|(payment|pay\\b|payout).{0,20}(process)?.{0,20}(for\\s*)?(seller|sellers).{0,50}(marketplace|market\\s*place)",
    "A Marketplace-specific seller payout process isn't documented in my knowledge base, so I won't guess at it — please ask Pincode Partner support or check the Marketplace app directly. What IS documented is the payment for a Pincode Partner business listing: fill Identity and Contact, choose a plan, accept the Terms and pay online; your basic listing is created right after payment.",
    "Pincode Partner Marketplace ka seller payout process meri knowledge base mein documented nahi hai, isliye main guess nahi karunga — Pincode Partner support se poochhiye ya Marketplace app mein khud check kijiye. Jo documented hai wo business listing ka payment hai: Identity aur Contact bharo, plan chuno, Terms accept karke online payment karo; payment ke turant baad basic listing ban jaati hai."),
  E("Does the Pincode Partner Marketplace have a seller dashboard?",
    "(marketplace|market\\s*place).{0,50}(seller\\s*)?dashboard|dashboard.{0,50}(marketplace|market\\s*place|seller)",
    "I don't have confirmed details of a dedicated seller dashboard inside the Pincode Partner Marketplace app, so I can't describe one without guessing — please check the app itself. On the Pincode Partner website, an approved business gets its own business account to log into after approval.",
    "Pincode Partner Marketplace app ke andar dedicated seller dashboard ki confirmed details meri paas nahi hain, isliye guess nahi karunga — app khud check kijiye. Pincode Partner website par approved business ko approval ke baad apna business account login karne ke liye milta hai."),
  E("Can buyers and sellers chat with each other on the Pincode Partner Marketplace?",
    "(marketplace|market\\s*place).{0,50}(chat|message|messag(e|ing)|communicat|contact).{0,25}(buyer|seller)?|(buyer|seller).{0,25}(chat|message|communicat).{0,50}(marketplace|market\\s*place)",
    "I don't have confirmed information on an in-app buyer-seller chat or messaging feature on the Pincode Partner Marketplace, so I won't claim it exists or describe how it works — please check the app directly for this.",
    "Pincode Partner Marketplace par buyer-seller chat ya messaging feature ke baare mein meri paas confirmed info nahi hai, isliye main ye nahi bata sakta ki ye hai ya kaise kaam karta hai — iske liye app khud check kijiye."),
  E("How does delivery and order tracking work on the Pincode Partner Marketplace?",
    "(marketplace|market\\s*place).{0,50}(deliver(y)?|shipping|track(ing)?).{0,20}|(deliver(y)?|shipping|track(ing)?).{0,50}(marketplace|market\\s*place|order)",
    "Delivery and order-tracking details for the Pincode Partner Marketplace app aren't in my knowledge base, so I can't describe how that works without guessing — please check the Marketplace app itself or contact Pincode Partner support.",
    "Pincode Partner Marketplace app ki delivery aur order-tracking details meri knowledge base mein nahi hain, isliye guess kiye bina nahi bata sakta — Marketplace app khud check kijiye ya Pincode Partner support se poochhiye."),
  E("What are Business Suites?", "business suites?",
    "There is no Business Suites plan at the moment. The plans available are IMEs, Micro Enterprises, Small Enterprises, Medium Enterprises and Utility, each monthly or yearly. Ask me for the prices.",
    "Abhi Business Suites naam ka koi plan nahi hai. Available plans IMEs, Micro Enterprises, Small Enterprises, Medium Enterprises aur Utility hain, sab monthly ya yearly. Prices poochna ho to bata dijiye."),
  E("How can I contact Pincode Partner support?", "(contact|reach|support|help) (dbi|support|team)|customer care|contact kaise|support kaise|support (number|email|contact)|(contact|helpline) (number|email)|dbi (support|contact)",
    () => `You can write to ${MAIL}, or open the Support page on the website to raise a request.`,
    () => `Aap ${MAIL} par likh sakte ho, ya website ke Support page par request daal sakte ho.`),
  E("What is Face Verification?", "face verification|face check",
    "Face Verification is one of the KYC steps: a live face check that confirms the person registering the business is real.",
    "Face Verification KYC ka ek step hai: ek live face check jo confirm karta hai ki business register karne wala asli vyakti hai."),
  E("Why does Pincode Partner ask for Aadhaar and DigiLocker?", "aadhaar|digilocker",
    "Verification in KYC is done through DigiLocker/Aadhaar so that listings belong to real, verified owners, which is what makes a Pincode Partner listing trustworthy.",
    "KYC ka Verification step DigiLocker/Aadhaar se hota hai taaki listings asli, verified owners ki hon, aur yahi Pincode Partner listing ko bharosemand banata hai."),
  E("Can I add photos to my listing?", "(add|upload) (photos?|images?|gallery)|gallery",
    "Yes. The Gallery step in KYC lets you add photos of your business, and there is also a step to add your catalog.",
    "Haan. KYC ke Gallery step mein aap business ki photos daal sakte ho, aur catalog jodne ka step bhi hai."),

  // ───────────────────────── Pincode Partner products ─────────────────────────
  E("What products does Pincode Partner offer?", "what products|dbi (products|apps)|kaun kaun se (products|apps)",
    "Pincode Partner has security products (CounterGuard and WatchGuard), 5 everyday apps (Rakshak, HerCare, MediMate, TripKhata, YaadDilao), the Marketplace, Pincode Partner Map, and Staffypie HRMS. Pincode Partner Creator Studio is coming soon. You can also become a Pincode Partner franchise partner.",
    "Pincode Partner ke paas security products (CounterGuard aur WatchGuard), 5 everyday apps (Rakshak, HerCare, MediMate, TripKhata, YaadDilao), Marketplace, Pincode Partner Map aur Staffypie HRMS hain. Pincode Partner Creator Studio jaldi aa raha hai. Aap Pincode Partner franchise partner bhi ban sakte ho."),
  E("What is Pincode Partner Creator Studio?", "creator\\s*studio|dbi creators?",
    ["Pincode Partner Creator Studio is coming soon. It is for creators who want to collaborate with Pincode Partner from their social channels and grow together. The details have not been announced yet.",
     "Pincode Partner Creator Studio is on its way. Creators will be able to collaborate with Pincode Partner from their own channels and grow together. We have not announced the details yet."],
    ["Pincode Partner Creator Studio jaldi aa raha hai. Ye un creators ke liye hai jo apne social channels se Pincode Partner ke saath collab karke saath mein grow karna chahte hain. Details abhi announce nahi hui hain.",
     "Pincode Partner Creator Studio aane wala hai. Creators apne channels se Pincode Partner ke saath collab karke grow kar payenge. Details abhi announce nahi hui hain."]),
  E("How can a creator collaborate with Pincode Partner?", "(creator|influencer|youtuber|content creator).*(collab|join|apply|connect|partner)|collab(orate|oration)?.*(creator|dbi)|work with dbi.*(creator|channel)",
    ["Creator Studio is coming soon. If you are a creator and want to collaborate, you can connect with Pincode Partner on X, Facebook, Instagram or LinkedIn, or send an enquiry on the Creator Studio page and the Pincode Partner team will contact you. Eligibility, fees and other terms have not been announced.",
     "You can reach Pincode Partner through its channels (X, Facebook, Instagram, LinkedIn) or fill the enquiry form on the Pincode Partner Creator Studio page, and the team will get back to you. Creator Studio itself is coming soon, and its terms are not announced yet."],
    ["Creator Studio jaldi aa raha hai. Agar aap creator hain aur collab karna chahte hain, to Pincode Partner se X, Facebook, Instagram ya LinkedIn par jud sakte hain, ya Creator Studio page par enquiry bhej sakte hain, Pincode Partner team aapse contact karegi. Eligibility, fees aur baaki terms abhi announce nahi hue.",
     "Aap Pincode Partner ke channels (X, Facebook, Instagram, LinkedIn) par jud sakte hain, ya Pincode Partner Creator Studio page ka enquiry form bhar sakte hain, team aapko wapas contact karegi. Creator Studio abhi coming soon hai, uske terms announce nahi hue."]),
  E("Does CounterGuard need new cameras?", "counter ?guard.*(new )?cameras?|counter ?guard.*cctv",
    "No. Pincode Partner CounterGuard works on your existing CCTV cameras through the Pincode Partner hardware device, using the cameras that cover your cash counter. If a shop has no cameras, Pincode Partner can install them as a service.",
    "Nahi. Pincode Partner CounterGuard aapke maujooda CCTV cameras par Pincode Partner hardware device ke through chalta hai. Agar shop mein camera nahi hain to Pincode Partner install bhi kar deta hai."),
  E("Does WatchGuard need new cameras?", "watch ?guard.*(new )?cameras?|watch ?guard.*cctv",
    "No. Pincode Partner WatchGuard works on your existing CCTV through the Pincode Partner hardware device. If a shop has no cameras, Pincode Partner can install them as a service.",
    "Nahi. Pincode Partner WatchGuard aapke maujooda CCTV par Pincode Partner hardware device ke through chalta hai. Camera na hon to Pincode Partner install kar deta hai."),
  E("What does CounterGuard flag?", "counter ?guard.*(flag|detect|alert|dikhata)|what does counter ?guard (do|flag)",
    "CounterGuard watches the cash counter and the drawer, and flags unusual cash-handling activity as short clips for you to review. It does not accuse anyone: the decision is yours.",
    "CounterGuard cash counter aur galla par nazar rakhta hai aur kisi bhi shak wali cash-handling activity ko chhote clips mein dikhata hai. Ye kisi ko chor nahi kehta, faisla aapka hota hai."),
  E("What does WatchGuard do at night?", "watch ?guard.*(night|raat|shutter|alert)|what does watch ?guard do",
    "After the shop closes, WatchGuard watches your shutter or gate through the existing CCTV and sends you an instant photo alert when a person is there.",
    "Dukaan band hone ke baad WatchGuard maujooda CCTV se shutter ya gate par nazar rakhta hai aur koi insaan dikhe to turant photo alert bhejta hai."),
  E("Do CounterGuard and WatchGuard use the same device?", "same (hardware )?device|one device|dono.*device",
    "Yes. Both use the same Pincode Partner hardware device, and the upcoming security products are planned to use the same device too.",
    "Haan. Dono Pincode Partner ke ek hi hardware device par chalte hain, aur aane wale security products bhi usi device par chalenge."),
  E("What is the difference between CounterGuard and WatchGuard?", "(difference|different|alag|fark|vs|versus|compare).{0,40}(counter ?guard|watch ?guard)|(counter ?guard|watch ?guard).{0,40}(difference|different|alag|fark|vs|versus|compare)",
    "CounterGuard watches the cash counter and the drawer and flags unusual cash-handling activity as short clips for you to review. WatchGuard works after the shop closes: it watches your shutter or gate through the existing CCTV and sends an instant photo alert when a person is there. Both use the same Pincode Partner hardware device.",
    "CounterGuard cash counter aur galla par nazar rakhta hai aur shak wali cash-handling activity ko chhote clips mein dikhata hai. WatchGuard dukaan band hone ke baad kaam karta hai: maujooda CCTV se shutter ya gate par nazar rakhta hai aur koi insaan dikhe to turant photo alert bhejta hai. Dono Pincode Partner ke ek hi hardware device par chalte hain."),
  E("How do I get the CounterGuard or WatchGuard price?", "(counter|watch) ?guard.*(price|pricing|cost|kitna)|security.*(price|pricing)",
    "Pincode Partner CounterGuard is ₹899 and Pincode Partner WatchGuard is ₹799. Send your camera request in the Pincode Partner app; once the Pincode Partner team approves it, you pay in the app. Payment is not taken on the website or in chat.",
    "Pincode Partner CounterGuard ₹899 aur Pincode Partner WatchGuard ₹799 hai. Camera request Pincode Partner app mein bhejein; Pincode Partner team approve kare to payment app mein hi hota hai. Website ya chat par payment nahi hota."),
  E("How does Rakshak SOS work?", "rakshak.*(sos|work|kaise)|how does (the )?sos",
    "In Pincode Partner Rakshak you tap SOS once and your chosen trusted contacts are alerted with your live location. You can see who has acknowledged it. There are 7 emergency types.",
    "Pincode Partner Rakshak mein ek baar SOS dabate hi aapke chune hue trusted contacts ko live location ke saath alert jaata hai, aur aap dekh sakte ho kisne dekha. 7 emergency types hain."),
  E("Does Rakshak call the police?", "rakshak.*(police|ambulance|112)|police",
    "No. Rakshak notifies your personal trusted contacts; it does not contact police or ambulance automatically. In a life-threatening emergency, also call your local emergency number such as 112.",
    "Nahi. Rakshak aapke personal trusted contacts ko alert karta hai; ye police ya ambulance ko apne aap contact nahi karta. Jaan ka khatra ho to saath mein 112 jaise emergency number par bhi call karein."),
  E("Is my Rakshak location private?", "rakshak.*(private|privacy|location)",
    "Yes. Location and medical details are collected only with your consent, and only you and your approved trusted contacts can see them, and only while an SOS is active.",
    "Haan. Location aur medical details sirf aapki consent se li jaati hain, aur sirf aap aur aapke approved trusted contacts hi use dekh sakte hain, wo bhi sirf SOS active hone par."),
  E("Who can use HerCare?", "her ?care.*(who|women|men|kaun)|who can use her ?care",
    "Pincode Partner HerCare is for women only. It is a private period tracker and self-care app, and your data stays yours.",
    "Pincode Partner HerCare sirf mahilaon ke liye hai. Ye ek private period tracker aur self-care app hai, aur aapka data aapka hi rehta hai."),
  E("Is HerCare an AI app?", "her ?care.*(ai|accurate|estimate)",
    "No. HerCare works on simple rules, not AI, and the next-period prediction is always clearly labelled as an estimate.",
    "Nahi. HerCare simple rules par chalta hai, AI par nahi, aur agle period ki prediction hamesha estimate likhi hoti hai."),
  E("Does MediMate give medical advice?", "medi ?mate.*(advice|dosage|doctor)",
    "No. MediMate is a medicine diary: it follows the schedule your doctor gave you. It never gives dosage or medical advice, and never changes your treatment.",
    "Nahi. MediMate ek medicine diary hai jo doctor ka diya schedule follow karne mein madad karti hai. Ye dosage ya medical advice nahi deti aur treatment nahi badalti."),
  E("Can MediMate track my family's medicines?", "medi ?mate.*(family|parents|caregiver)",
    "Yes. MediMate supports separate profiles for family members, and caregivers can be given permission-based access. Each dose is marked Taken, Skipped or Missed.",
    "Haan. MediMate mein family ke alag profiles bante hain, aur caregiver ko permission-based access mil sakta hai. Har dose Taken, Skipped ya Missed mark hoti hai."),
  E("Does TripKhata move money?", "trip ?khata.*(money|payment|pay|paisa|upi)",
    "No. TripKhata only keeps the shared ledger and works out who owes whom; money moves outside the app by UPI, cash or bank transfer.",
    "Nahi. TripKhata sirf shared hisaab rakhta hai aur batata hai kaun kisko kitna dega; paisa app se nahi, UPI, cash ya bank se jaata hai."),
  E("How can TripKhata split expenses?", "trip ?khata.*(split|divide|share|equal)",
    "TripKhata can split equally, by exact amount, by percentage or by shares, and everyone sees the same numbers. It also suggests the fewest payments to settle up.",
    "TripKhata barabar, exact amount, percentage ya shares ke hisaab se split kar sakta hai, aur sabko same numbers dikhte hain. Ye sabse kam payments mein hisaab barabar karne ka suggestion bhi deta hai."),
  E("Does YaadDilao need sign-up?", "yaad ?dil(ao|ayo).*(sign|login|account|offline|voice|language)",
    "No sign-up is needed. YaadDilao understands Hindi, Hinglish and English, works offline and does not record your voice, and it confirms what it understood before saving.",
    "Sign-up ki zarurat nahi. YaadDilao Hindi, Hinglish aur English samajhta hai, offline bhi chalta hai, aapki voice record nahi karta aur save karne se pehle confirm karta hai."),


  // ───────────────────────── Franchise ─────────────────────────
  E("What is the Pincode Partner Franchise?", "^(what is )?(the )?(dbi )?franchise( kya hai)?$",
    "With the Pincode Partner Franchise you become the partner for your pincode territory. There are 3 ready plans (Business Onboarding, Security Franchise and HRMS Franchise) plus a Custom Franchise, with training and support from the Pincode Partner team.",
    "Pincode Partner Franchise mein aap apne pincode territory ke partner bante ho. 3 ready plans hain (Business Onboarding, Security Franchise aur HRMS Franchise) aur ek Custom Franchise, Pincode Partner team ki training aur support ke saath."),
  E("How much is the franchise fee?", "franchise (fee|fees|price|cost|investment)|investment (for|in) franchise",
    "The three ready franchise plans cost ₹25,000 each: ₹10,000 initially and the rest in 2 easy installments of ₹7,500. The Custom Franchise has no fixed price.",
    "Teeno ready franchise plans ₹25,000 ke hain: ₹10,000 pehle aur baaki 2 installments of ₹7,500. Custom Franchise ka price fixed nahi hota."),
  E("Can I pay the franchise fee in installments?", "franchise.*(installments?|emi|kisht)|installments?.*franchise",
    "Yes. You pay ₹10,000 initially and the rest in 2 easy installments of ₹7,500.",
    "Haan. Aap ₹10,000 shuru mein dete ho aur baaki 2 aasaan installments of ₹7,500 mein."),
  E("What is the Business Onboarding Franchise?", "business onboarding|onboarding franchise",
    "It is a ₹25,000 plan (₹10,000 + 2 installments of ₹7,500). You onboard local businesses (shops, clinics, restaurants, salons and more) onto Pincode Partner, with platform access, a partner dashboard, training and marketing material.",
    "Ye ₹25,000 ka plan hai (₹10,000 + 2 installments of ₹7,500). Aap local businesses (shops, clinics, restaurants, salons aur aur) ko Pincode Partner par onboard karte ho, platform access, partner dashboard, training aur marketing material ke saath."),
  E("What is the Security Franchise?", "security franchise",
    "It is a ₹25,000 plan (₹10,000 + 2 installments of ₹7,500). You sell the Pincode Partner hardware device with any one model, WatchGuard or CounterGuard, both working on the shop's existing CCTV.",
    "Ye ₹25,000 ka plan hai (₹10,000 + 2 installments of ₹7,500). Aap Pincode Partner hardware device ke saath koi ek model, WatchGuard ya CounterGuard, bechte ho, jo dono shop ke maujooda CCTV par chalte hain."),
  E("What is the HRMS Franchise?", "hrms franchise|staffypie franchise",
    "It is a ₹25,000 plan (₹10,000 + 2 installments of ₹7,500). You sell Staffypie, a complete HRMS platform, to companies in your territory, with training and demo support.",
    "Ye ₹25,000 ka plan hai (₹10,000 + 2 installments of ₹7,500). Aap apne territory ki companies ko Staffypie, ek poora HRMS platform, bechte ho, training aur demo support ke saath."),
  E("What is the Custom Franchise?", "custom franchise",
    "The Custom Franchise has no fixed price. It is for several cities, bulk requirements or combining plans (for example Onboarding plus Security). Fill the form and the Pincode Partner team will build a deal around your needs.",
    "Custom Franchise ka price fixed nahi hota. Ye kai cities, bulk requirement ya plans ko milane (jaise Onboarding aur Security) ke liye hai. Form bharo, Pincode Partner team aapke hisaab se deal banayegi."),
  E("How do I apply for a franchise?", "apply (for )?(a )?franchise|franchise (apply|kaise)|become (a )?franchise",
    "Open franchise.digitalbookofindia.com, pick your plan and fill the short interest form. The Pincode Partner team calls you to explain everything, and the process starts only if you want to go ahead.",
    "franchise.digitalbookofindia.com kholo, apna plan chunke chhota interest form bharo. Pincode Partner team call karke sab samjhati hai, aur aap aage badhna chahein tabhi process shuru hota hai."),
  E("Who is the franchise for?", "(who|kiske liye).*franchise|franchise.*(for whom|kiske liye)",
    "Business Onboarding suits first-time entrepreneurs, freelancers, sales people and CA offices. Security suits CCTV and electronics dealers and installers. HRMS suits sales, IT and HR consultants. Custom is for bigger or special needs.",
    "Business Onboarding pehli baar business karne walon, freelancers, sales professionals aur CA offices ke liye hai. Security CCTV aur electronics dealers aur installers ke liye. HRMS sales, IT aur HR consultants ke liye. Custom badi ya khaas zarurat ke liye."),
  E("Do I get an exclusive territory in the franchise?", "(exclusive )?territory|pincode",
    "Franchise partners are enrolled pincode-wise. You choose your pincode and, once it is confirmed after approval, you work in that territory without competing with another partner there. Exact boundaries are confirmed after your application is approved.",
    "Franchise partners pincode ke hisaab se judte hain. Aap apna pincode chunte ho aur approval ke baad confirm hone par usi territory mein kaam karte ho. Exact boundaries application approve hone ke baad confirm hoti hain."),
  E("Does the franchise include training?", "franchise.*(training|support|help)",
    "Yes. Every franchise plan comes with training and support from the Pincode Partner team.",
    "Haan. Har franchise plan ke saath Pincode Partner team ki training aur support milta hai."),
  E("Can I combine franchise plans?", "combine.*(plans?|franchise)|(onboarding|security).*together",
    "The plans are separate, but you can combine them through the Custom Franchise: the Pincode Partner team builds a combined deal for you.",
    "Plans alag-alag hain, par Custom Franchise se aap unhe mila sakte ho: Pincode Partner team aapke liye combined deal banati hai."),

  // ───────────────────────── Staffypie ─────────────────────────
  E("What is Staffypie HRMS?", "^(what is )?staffy ?pie( hrms)?( kya hai)?$",
    "Staffypie (staffypie.com) is an all-in-one HR platform for attendance, leave, payroll, shifts and field teams, with team chat, video meetings, HR letters and a job board. It is a product of Digital Book of India Private Limited and suits companies of any size.",
    "Staffypie (staffypie.com) ek all-in-one HR platform hai: attendance, leave, payroll, shifts aur field team, saath mein team chat, video meetings, HR letters aur job board. Ye Digital Book of India Private Limited ka product hai aur kisi bhi size ki company ke liye hai."),
  E("What features does Staffypie have?", "staffy ?pie.*(features?|modules?)",
    () => "Staffypie has these features:\n\n" + staffypie.featureLines(false) + "\n\nAsk about any one by name.",
    () => "Staffypie mein ye features hain:\n\n" + staffypie.featureLines(true) + "\n\nKisi ek ke baare mein poochna ho to uska naam likho."),
  E("How much does Staffypie cost?", "staffy ?pie(?!.*(add[- ]?ons?|gst|setup|set up|webcam)).*(price|pricing|cost|plans?)",
    () => "Staffypie plans (prices exclude GST; 18% GST is added at checkout):\n\n" + staffypie.planLines(false) + "\n\nEvery plan includes all core features and there are no setup fees. Billing is monthly or yearly. Details at staffypie.com/pricing.",
    () => "Staffypie ke plans (price GST ke bina; checkout par 18% GST judta hai):\n\n" + staffypie.planLines(true) + "\n\nHar plan mein saare core features hain aur koi setup fee nahi. Monthly aur yearly billing hai. Details staffypie.com/pricing par."),
  E("Does Staffypie handle payroll?", "staffy ?pie.*(payroll|salary|payslip|pf|esi)",
    "Yes. Staffypie builds salary structures and monthly payroll from attendance and approved leave, with PF, ESI and state-wise Professional Tax, advances and loans, bonuses and incentives, a downloadable Salary Sheet and payslips. Form 16, PF and ESI files are available on request. Please confirm TDS with the Staffypie team.",
    "Haan. Staffypie salary structure aur attendance aur approved leave se monthly payroll banata hai, PF, ESI aur state-wise Professional Tax, advance aur loan, bonus aur incentives, downloadable Salary Sheet aur payslips ke saath. Form 16, PF aur ESI files request par milti hain. TDS Staffypie team se confirm kar lein."),
  E("How does Staffypie AI attendance work?", "staffy ?pie.*(attendance|face)",
    "Employees check in with a selfie and GPS, Face AI does face recognition with a liveness check, geofencing can restrict where they check in, and fake GPS is detected. Every check-in stores the selfie, location and time.",
    "Employee selfie aur GPS ke saath check-in karta hai, Face AI liveness check ke saath face recognition karta hai, geofence se check-in ki jagah limit ho sakti hai, aur fake GPS detect hota hai. Har check-in ka selfie, location aur time save hota hai."),
  E("Is there a Staffypie mobile app?", "staffy ?pie.*(app|android|ios|mobile)",
    "Yes. The employee app is on Google Play for Android (the iPhone version on the App Store is coming soon) and also runs in the browser at app.staffypie.com. Team chat, calls and meetings are in the same app.",
    "Haan. Employee app Android par Google Play se milta hai aur browser mein app.staffypie.com par bhi chalta hai. iPhone ka App Store version jald aa raha hai. Team chat, calls aur meetings bhi isi app mein hain."),
  E("What are the Staffypie add-ons?", "staffy ?pie.*add[- ]?ons?",
    () => "Staffypie add-ons (excluding GST):\n\n" + staffypie.addonLines(false) + "\n\nAI CCTV, white-label or custom setups are quoted individually.",
    () => "Staffypie add-ons (GST alag):\n\n" + staffypie.addonLines(true) + "\n\nAI CCTV, white-label ya custom setup ka quote alag se milta hai."),
  E("Does Staffypie track field employees?", "staffy ?pie.*(field|live|tracking|gps)",
    "Yes. Live Tracking shows the real-time location of field and remote teams, and Field Visit GPS records scheduled visits with address, purpose, selfie + GPS check-in and the travel path.",
    "Haan. Live Tracking field aur remote teams ki real-time location dikhata hai, aur Field Visit GPS scheduled visits ko address, purpose, selfie + GPS check-in aur travel path ke saath record karta hai."),
  E("How do I contact the Staffypie team?", "staffy ?pie.*(contact|support|whatsapp)",
    "Write to contact@digitalbookofindia.com (general) or support@digitalbookofindia.com (help), or WhatsApp +91 98180 73779. For support, include your company name and a screenshot if possible.",
    "contact@digitalbookofindia.com (general) ya support@digitalbookofindia.com (help) par likhein, ya WhatsApp +91 98180 73779 par. Support mein company ka naam aur ho sake to screenshot bhejein."),
  E("Does Staffypie have a free trial?", "staffy ?pie.*(trial|demo|free)",
    "The Staffypie site does not mention a free trial or demo, so I cannot confirm one. Please write to " + MAIL + " or WhatsApp +91 98180 73779 to ask the team.",
    "Staffypie ki site par free trial ya demo ke baare mein kuch likha nahi hai, isliye main pakka nahi bata sakta. Team se poochne ke liye " + MAIL + " par likhein ya WhatsApp +91 98180 73779 par baat karein."),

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
  E("Can CounterGuard watch more than one camera?", "counter ?guard.*(two|2|more than one|multiple) cameras?",
    "CounterGuard works on two of the shop's existing cameras at the cash counter, and the AI flags unusual cash-handling patterns for the owner to review.",
    "CounterGuard cash counter par shop ke do maujooda cameras par chalta hai, aur AI shak wale cash-handling patterns owner ke review ke liye flag karta hai."),
  E("Will WatchGuard send alerts all night?", "watch ?guard.*(false alerts?|all night|too many|bekaar)",
    "No. WatchGuard is designed to alert you only when it really matters, for example when a person is at the shutter after closing time, not for everything it sees.",
    "Nahi. WatchGuard sirf tab alert dene ke liye bana hai jab zarurat ho, jaise band dukaan ke shutter par koi insaan ho, har cheez par nahi."),
  E("Can Pincode Partner install CCTV cameras for my shop?", "install.*(camera|cctv)|(camera|cctv).*install|shop (has no|mein camera nahi)",
    "Yes. If your shop has no cameras, Pincode Partner can install them for you. Camera installation is also a service Pincode Partner provides, and then CounterGuard or WatchGuard run on those cameras.",
    "Haan. Agar aapki dukaan mein camera nahi hain to Pincode Partner install kar deta hai. Camera installation Pincode Partner ki ek service hai, aur phir CounterGuard ya WatchGuard unhi cameras par chalte hain."),
  E("Are more Pincode Partner security products coming?", "(more|new|upcoming) (security )?products?|aur products",
    "Yes. Three more security products are planned, and they will run on the same Pincode Partner hardware device, so no new hardware is needed.",
    "Haan. 3 aur security products planned hain, aur wo usi Pincode Partner hardware device par chalenge, isliye naya hardware nahi chahiye."),
  E("What is included in the franchise fee?", "franchise.*(include|included|milta|get)|what (do i get|is included).*franchise",
    "Every plan includes training and support from the Pincode Partner team and a pincode territory. Business Onboarding adds platform access, a partner dashboard and marketing material; Security gives rights to sell the Pincode Partner hardware device with one model; HRMS gives rights to sell Staffypie with demo support.",
    "Har plan mein Pincode Partner team ki training, support aur pincode territory milti hai. Business Onboarding mein platform access, partner dashboard aur marketing material, Security mein Pincode Partner hardware device ek model ke saath bechne ke rights, aur HRMS mein Staffypie bechne ke rights aur demo support milta hai."),
  E("Do I need experience for the franchise?", "(need|require|chahiye).*(experience|knowledge)|franchise.*experience",
    "No prior franchise experience is needed for Business Onboarding, and no HR or software knowledge is needed for the HRMS Franchise: the Pincode Partner team trains you. If you can talk to business owners, you can do it.",
    "Business Onboarding ke liye franchise ka pehle se experience nahi chahiye, aur HRMS Franchise ke liye HR ya software ka knowledge zaruri nahi: Pincode Partner team aapko train karti hai. Agar aap business owners se baat kar sakte ho, to kar sakte ho."),
  E("What happens after I fill the franchise form?", "after (i )?(fill|submit).*form|form (bharne|submit) ke baad",
    "Filling the form only shows your interest. The Pincode Partner team calls you, explains everything and answers your questions, and only if you want to go ahead do you start the process together.",
    "Form bharna sirf interest dikhana hai. Pincode Partner team aapko call karke sab samjhati hai aur sawaalon ke jawab deti hai, aur aap aage badhna chahein tabhi process saath mein shuru hota hai."),
  E("Does submitting the franchise form commit me?", "(commit|commitment|binding)",
    "No. Submitting the form only shows your interest, and nothing is final until you agree to a deal.",
    "Nahi. Form submit karna sirf interest dikhana hai, aur jab tak aap deal par haan nahi kehte kuch final nahi hota."),
  E("Does Staffypie charge GST?", "staffy ?pie.*gst",
    "Staffypie prices exclude GST, and 18% GST is added at checkout. Billing and invoicing are handled by Digital Book of India Private Limited.",
    "Staffypie ke prices GST ke bina hain, aur checkout par 18% GST judta hai. Billing aur invoicing Digital Book of India Private Limited karti hai."),
  E("Does Staffypie have a setup fee?", "staffy ?pie.*(setup|set up|setup fee)",
    "No. Staffypie says there are no setup fees, and every plan includes all core features; plans differ by team size and limits.",
    "Nahi. Staffypie ke mutabiq koi setup fee nahi hai, har plan mein saare core features hain, aur plans team size aur limits ke hisaab se alag hain."),
  E("Is Staffypie for small companies?", "staffy ?pie.*(small|startup|sme|smb|enterprise|size)",
    "Staffypie is built for companies of any size, from startups and growing businesses to large enterprises. Plans differ by team size and limits.",
    "Staffypie kisi bhi size ki company ke liye bana hai, startups aur badhte businesses se lekar bade enterprises tak. Plans team size aur limits ke hisaab se alag hain."),
];

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[?!.,;:'"()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const FRANCHISE_WORD = /franchis|frenchis|francise|partner/;
const LISTING_PLAN_QS = new Set([
  "What are the listing plans and prices?",
  "How much is the monthly plan?",
  "How much is the quarterly plan?",
  "How much is the yearly plan?",
  "Is there any discount or sale on plans?",
  "Which plan is best for me?",
  "What is the difference between monthly and yearly plan?",
  "Are there any other plans?",
  "What features do the plans have?",
  "What is the difference between the plans?",
  "What does the IMEs plan include?",
  "What does the Micro Enterprises plan include?",
  "What does the Small Enterprises plan include?",
  "What does the Medium Enterprises plan include?",
  "What does the Utility plan include?",
]);
BANK.forEach((e) => {
  if (LISTING_PLAN_QS.has(e.q)) e.noFranchise = true;
});
// These honest "not documented" Marketplace-app answers must never fire for a question about an EXTERNAL
// marketplace (Amazon, Flipkart, ...) just because the word "marketplace(s)" also appears in it — that
// must always fall through to the normal DBI-only scope guard instead.
const EXTERNAL_MARKETPLACE_WORD = /\bamazon\b|\bflipkart\b|\bmyntra\b|\bmeesho\b|\bsnapdeal\b|\bebay\b|\bjiomart\b|\bother\s+marketplace|\banother\s+marketplace|\bdifferent\s+marketplace/i;
const MARKETPLACE_SUBTOPIC_QS = new Set([
  "How do I register as a seller on the Pincode Partner Marketplace?",
  "How do I register as a buyer on the Pincode Partner Marketplace?",
  "How do I list a product for sale on the Pincode Partner Marketplace?",
  "How do I manage my orders on the Pincode Partner Marketplace?",
  "What is the payment process for sellers on the Pincode Partner Marketplace?",
  "Does the Pincode Partner Marketplace have a seller dashboard?",
  "Can buyers and sellers chat with each other on the Pincode Partner Marketplace?",
  "How does delivery and order tracking work on the Pincode Partner Marketplace?",
]);
BANK.forEach((e) => {
  if (MARKETPLACE_SUBTOPIC_QS.has(e.q)) e.noExternal = true;
});
// A question about Staffypie is answered by staffypieCanned.js (it has every Staffypie topic and the live plans), so the
// general bank steps aside, except for the few Staffypie answers only the bank has.
const STAFFYPIE_WORD = /staffy ?pie|staffpie|\bhrms?\b/;
const STAFFYPIE_FAQ_KEEP = new Set([
  "Does Staffypie charge GST?",
  "Does Staffypie have a setup fee?",
  "Is Staffypie for small companies?",
  "Does Staffypie track field employees?",
]);
const byQ = new Map(BANK.map((e) => [norm(e.q), e]));

const pickOf = (arr) => arr[Math.floor(Math.random() * arr.length)];
const render = (core, hi) => (typeof core === "function" ? core(hi) : core);

// Returns a ready answer, or null (the question is not in the bank).
// Several entries can legitimately match the same message (e.g. a generic "what is marketplace" pattern
// and a specific "marketplace seller registration" pattern both contain "marketplace"). Picking the FIRST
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
  const t2 = t.replace(/\bdbi\b/g, " ").replace(/\s+/g, " ").trim();
  let best = null;
  let bestLen = -1;
  for (const x of BANK) {
    if (!x.re || (x.noFranchise && FRANCHISE_WORD.test(t)) || (x.noExternal && EXTERNAL_MARKETPLACE_WORD.test(t))) continue;
    const len = Math.max(matchedLen(x.re, t), matchedLen(x.re, t2));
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
  const finish = (e) => (e && STAFFYPIE_WORD.test(t) && !FRANCHISE_WORD.test(t) && !STAFFYPIE_FAQ_KEEP.has(e.q) ? null : e);
  const direct = lookup(t);
  if (direct) return finish(direct);
  // "hi dbi bot, what is dbi": a greeting in front of a real question is dropped and the question is matched
  const stripped = t.replace(/^(hi+|hello|hey|hlo|namaste)( (there|dbi|bot|ji))*\s+(?=\S)/, "");
  return stripped !== t ? finish(lookup(stripped)) : null;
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
