// Ready-made answers for Staffypie HRMS questions (no AI call). Every fact is from staffypie.com (home, feature pages,
// pricing, help); see staffypieKnowledge.js. Plans come live from Staffypie's own API (staffypieFacts.js), so the prices
// here are never out of date. Where the site is silent, the answer says so honestly and points to the team instead of guessing.
const facts = require("./staffypieFacts");

const CONTACT_HI = "Details ke liye contact@digitalbookofindia.com par likhein ya WhatsApp +91 98180 73779 par baat karein.";
const CONTACT_EN = "For details write to contact@digitalbookofindia.com or WhatsApp +91 98180 73779.";

const A = {
  what: {
    hi: [
      "Staffypie (staffypie.com) ek all-in-one HR platform hai: attendance, leave, payroll, shifts aur field team ka kaam ek hi jagah, saath mein team chat, video meetings, HR letters aur job board. Ye Digital Book of India Private Limited ka product hai aur kisi bhi size ki company ke liye hai.",
      "Staffypie ek HRMS hai jo attendance (Face AI aur GPS se), leave, payroll aur shifts sambhalta hai, employees ke liye mobile app deta hai, aur team chat aur video meetings bhi isi mein hain.",
    ],
    en: [
      "Staffypie (staffypie.com) is an all-in-one HR platform: attendance, leave, payroll, shifts and field teams in one place, plus team chat, video meetings, HR letters and a job board. It is a product of Digital Book of India Private Limited and suits companies of any size.",
      "Staffypie is an HRMS that handles attendance (with Face AI and GPS), leave, payroll and shifts, gives employees a mobile app, and also has team chat and video meetings built in.",
    ],
  },
  attendance: {
    hi: ["AI Attendance mein employee selfie aur GPS ke saath check-in karta hai, geofence ke andar hona zaruri ho sakta hai, aur Face AI face recognition (liveness check ke saath) karta hai. Fake GPS detect hota hai. Office hardware par fingerprint, RFID card ya QR bhi chal sakta hai. Har check-in ka selfie, location aur time save hota hai."],
    en: ["With AI Attendance an employee checks in with a selfie and GPS, geofencing can restrict where, and Face AI does face recognition with a liveness check. Fake GPS is detected. Fingerprint, RFID card or QR also work on office hardware. Each check-in stores the selfie, location and time."],
  },
  tracking: {
    hi: ["Live Tracking field aur remote teams ki real-time location dikhata hai. Field Visits alag se visits ka address, purpose, selfie + GPS check-in aur visit report deta hai."],
    en: ["Live Tracking shows the real-time location of field and remote teams. Field Visits separately records each visit's address and purpose, a selfie + GPS check-in and a visit report."],
  },
  shift: {
    hi: ["Shift Management mein aap kai shifts bana ke employees ko assign karte ho, aur har shift ke liye tay karte ho ki attendance kaise lagegi (face, fingerprint, RFID, GPS, QR ya manual). Late aur half-day ke rules bhi hote hain. Admin kisi employee ko ek din ke liye doosri shift par swap kar sakta hai. Strict Manual aur Mandatory Checkout mein kisi ko apne aap check-out nahi kiya jaata, aur checkout bhoolne par agle din check-in tab tak rok sakte hain jab tak admin allow na kare."],
    en: ["Shift Management lets you create several shifts, assign them to employees and choose how each shift records attendance (face, fingerprint, RFID, GPS, QR or manual). Late and half-day rules are included. An admin can swap an employee onto another shift for a single day. With Strict Manual and Mandatory Checkout nobody is checked out automatically, and an employee who forgot to check out can be blocked from checking in the next day until an admin allows it."],
  },
  leave: {
    hi: ["Leave Management mein leave policies, balance, requests aur approvals hote hain, saath mein company holiday list, weekly off aur department-wise leave analytics. Employee app se leave apply ho jaati hai, aur approved leave attendance mein apne aap mark hoti hai."],
    en: ["Leave Management covers leave policies, balances, requests and approvals, plus a company holiday list, weekly offs and department-wise leave analytics. Employees can apply for leave in the app, and approved leave is marked in attendance automatically."],
  },
  payroll: {
    hi: ["Payroll mein salary structure banta hai aur attendance aur approved leave ke hisaab se monthly payroll banti hai. PF, ESI aur state-wise Professional Tax, doosre deductions, advance aur loan (agar aap chalu karo to employee app se request kar sakta hai), bonus aur incentives sab hain. Salary Sheet Excel ya PDF mein download hoti hai, aur employee app se apni payslip download karta hai. Form 16, PF aur ESI ki statutory files request par chalu hoti hain."],
    en: ["Payroll builds salary structures and monthly payroll from attendance and approved leave. It handles PF, ESI and state-wise Professional Tax, other deductions, salary advances and loans (employees can request them in the app if you turn it on), and bonuses and incentives. The Salary Sheet downloads as Excel or PDF, and employees download their payslips from the app. Form 16, PF and ESI statutory files are available on request."],
  },
  statutory: {
    hi: ["Statutory Reports (Form 16, PF aur ESI) aapki payroll se banti compliance files hain, jo company ke liye request par chalu ki jaati hain. Chalu karwane ke liye Staffypie team se baat karein. " + CONTACT_HI],
    en: ["Statutory Reports (Form 16, PF and ESI) are compliance files generated from your payroll, switched on for your company on request. Ask the Staffypie team to turn them on. " + CONTACT_EN],
  },
  reports: {
    hi: ["Reports & Analytics mein daily aur monthly attendance, late arrivals, leave usage aur payroll summary milti hai, jo PDF ya Excel mein aapke letterhead par export hoti hai. Reports par halka StaffyPie watermark hota hai, jo paid add-on se hataya ja sakta hai. Important admin actions ka audit log bhi rehta hai."],
    en: ["Reports & Analytics gives daily and monthly attendance, late arrivals, leave usage and payroll summaries, exported to PDF or Excel on your letterhead. Reports carry a light StaffyPie watermark that a paid add-on removes. An audit log records important admin actions."],
  },
  roles: {
    hi: ["Roles & Permissions se aap tay karte ho ki kaun kya dekh ya badal sakta hai (role-based access), jaise HR, manager ya accountant ko sirf wahi access milta hai jo unhe chahiye. Important actions ka audit log bhi hota hai."],
    en: ["Roles & Permissions lets you decide who can see or change what (role-based access), so HR, managers and accountants get only the access they need, and an audit log records important actions."],
  },
  app: {
    hi: ["Employee app Android par Google Play se milta hai (iPhone ka App Store version jald aa raha hai), aur browser mein app.staffypie.com par bhi chalta hai; company admin ke liye web admin hai. Employee attendance lagata hai, leave apply karta hai, payslip download karta hai, support ticket raise karta hai aur notifications padhta hai, aur team chat, calls aur meetings bhi isi mein hain."],
    en: ["The employee app is on Google Play for Android (the iPhone version on the App Store is coming soon) and also runs in a browser at app.staffypie.com; company admins have the web admin. Employees mark attendance, apply for leave, download payslips, raise support tickets and read notifications, and team chat, calls and meetings are in the same app."],
  },
  field: {
    hi: ["Field Visits mein aap client, address, purpose aur notes ke saath visit banake employee ko assign karte ho. Employee site par selfie + GPS se check-in karta hai, visit complete karke report likhta hai, aur manager har visit dekh sakta hai."],
    en: ["With Field Visits you create a visit with the client, address, purpose and notes and assign it to an employee. At the site the employee checks in with a selfie and GPS, completes the visit and writes a report, and managers can review every visit."],
  },
  docs: {
    hi: ["Employee Profiles aur Documents mein har employee ki personal, job aur bank details aur uske documents ek jagah rehte hain. Har plan mein storage milti hai, aur extra storage ₹10 per GB per month (ya ₹100 per GB per year, GST alag) add-on hai."],
    en: ["Employee Profiles and Documents keeps each employee's personal, job and bank details and documents in one place. Every plan includes storage, and extra storage is an add-on at ₹10 per GB per month (or ₹100 per GB per year, excluding GST)."],
  },
  chat: {
    hi: ["Team Chat Staffypie app ke andar hi hai, phone aur web dono par. Employee apne department ke logon aur admins se chat karte hain, aur ek Everyone channel company announcements ke liye hai (sirf admin post karta hai). Admin har employee ke liye tay karta hai ki kaun group bana sakta hai aur kin departments se logon ko add kar sakta hai; group ki picture aur description ho sakti hai, aur zaroori messages pin kar sakte ho. Photos, videos aur files 2 GB tak bhej sakte ho, saath mein voice notes, reply, reactions, @mentions, chat mein search, edit, aur galti se delete hone par kuch second undo. Ticks se pata chalta hai message bheja gaya, pahunch gaya ya dekh liya gaya, aur online aur last seen bhi dikhta hai. Chat se voice call bhi kar sakte ho: notification se hi answer ya decline hota hai, chalti call mein aur log add kar sakte ho, aur call history mein search karke dobara call kar sakte ho. Admin team chat ko employees ke liye band ya chalu kar sakta hai, aur private one-to-one chats admin nahi padh sakta. Har plan mein 1 GB chat storage milti hai, extra chat storage ₹10 per GB per month hai (GST alag)."],
    en: ["Team Chat is built into the Staffypie app, on the phone and on the web. People chat with their own department and with admins, and an Everyone channel carries company announcements (only admins post). For each employee the admin chooses who can create groups and from which departments they can add people; a group can have a picture and a description, and you can pin important messages. You can send photos, videos and files up to 2 GB, with voice notes, replies, reactions, @mentions, search inside a chat, editing, and a few seconds to undo a delete. Ticks show sent, delivered and seen, and you see who is online and when they were last seen. You can also make voice calls from a chat: they ring from the notification where you answer or decline, you can add people to a call that is on, and a call history lets you search a name and call back. Admins can switch team chat off or on for employees, and private one-to-one chats are never readable by admins. Every plan includes 1 GB of chat storage, and extra chat storage is ₹10 per GB per month (excluding GST)."],
  },
  meet: {
    hi: ["StaffyPie Meet mein video meetings web ya app se hote hain, aur chat se one-to-one voice call bhi hoti hai. Ye built-in hai, alag se kuch kharidna nahi padta. Admin (ya jise admin allow kare) meeting banata hai, sabko notification (host ke naam ke saath) aur 10 minute pehle reminder jaata hai, aur meeting daily ya weekly repeat ho sakti hai. Host sabse pehle andar jaata hai, lobby se logon ko andar bulata hai, mute ya remove kar sakta hai aur speaker pin kar sakta hai; co-host admin chunta hai. Screen share, hand raise, reactions aur meeting ke andar chat sab ke liye hain. Team ke log ek baar login karte hain; company ke bahar ke log (client ya candidate) link ya meeting code se sirf naam aur email dekar jud sakte hain, staffypie.com/meet par. Har meeting ka attendance report milta hai, jisme har insaan ke minute dikhte hain."],
    en: ["StaffyPie Meet gives you video meetings from the web or the app, plus one-to-one voice calls from a chat. It is built in, with nothing else to buy. An admin (or someone the admin allows) creates a meeting, everyone invited gets a notification that names the host and a reminder 10 minutes before, and meetings can repeat daily or weekly. The host goes in first, admits people from the lobby, can mute or remove someone and pin a speaker, and the admin chooses co-hosts. Everyone can share their screen, raise a hand, react and chat inside the meeting. Team members log in once; people outside the company, such as clients or candidates, can join with a link or a meeting code at staffypie.com/meet with just a name and email. Every meeting has an attendance report with each person's minutes."],
  },
  letters: {
    hi: ["HR Letters and Templates mein 12 ready letter types hain: offer letter, NDA, appointment, confirmation, increment, promotion, experience, relieving, internship, warning, termination aur salary certificate. Aap apne templates bana sakte ho, Word jaise editor mein edit kar sakte ho, apna letterhead aur footer laga sakte ho, aur letter PDF banakar email se bhej sakte ho. Employee ya sirf naam aur email dekar candidate ko bhi letter bhej sakte ho, aur Sent letters mein poori history rehti hai. Letters English mein hote hain. Har plan mein monthly email allowance hai, extra emails ₹99 per 1,000 emails per month (GST alag)."],
    en: ["HR Letters and Templates has 12 letter types: offer letter, NDA, appointment, confirmation, increment, promotion, experience, relieving, internship, warning, termination and salary certificate. You can write your own templates, edit them in a Word-like editor, add your letterhead and footer, and email the letter as a PDF. You can send it to an employee or to a candidate with just a name and email, and a Sent letters tab keeps the history. Letters are in English. Every plan has a monthly email allowance, and extra emails are ₹99 per 1,000 emails per month (excluding GST)."],
  },
  workplace: {
    hi: ["Assets, Expenses aur Exits mein company assets (laptop, phone waghera) employees ko diye jaate hain aur employee app mein My Assets mein dikhte hain, expense claims hote hain, aur resignation aur exit track hota hai. Admin ke liye dashboard par aur employee ke liye app mein alag screens hain."],
    en: ["Assets, Expenses and Exits tracks company assets (laptops, phones and so on) given to employees, who see them under My Assets in the app, plus expense claims and resignations and exits. Admins use the dashboard and employees have their own screens in the app."],
  },
  jobs: {
    hi: ["Staffypie mein job board hai: companies jobs post karke applicants manage karti hain, aur job seekers staffypie.com/jobs par ya Staffypie app mein profile ke hisaab se jobs dekh kar apply kar sakte hain."],
    en: ["Staffypie has a job board: companies post jobs and manage applicants, and job seekers can find jobs that match their profile and apply at staffypie.com/jobs or in the Staffypie app."],
  },
  webcam: {
    hi: ["Webcam AI + Desktop Agent ek optional add-on hai, Windows laptops ke liye. Ye employee ki consent se check-in aur check-out ke beech seat par presence check karta hai. Price ₹279 per employee per month ya ₹2,790 per employee per year hai (GST alag)."],
    en: ["Webcam AI + Desktop Agent is an optional add-on for Windows laptops. With the employee's consent it checks seat presence between check-in and check-out. It costs ₹279 per employee per month or ₹2,790 per employee per year (excluding GST)."],
  },
  trial: {
    hi: ["Site par free trial ya demo ke baare mein kuch likha nahi hai, isliye main pakka nahi bata sakta. " + CONTACT_HI],
    en: ["The site does not mention a free trial or demo, so I cannot confirm one. " + CONTACT_EN],
  },
  security: {
    hi: ["Staffypie mein connections HTTPS par chalte hain, passwords sirf hash ke roop mein save hote hain, har company ka data alag rakha jaata hai, access role-based hai aur important actions audit log mein likhe jaate hain. Poori detail staffypie.com/security par hai."],
    en: ["Staffypie connections use HTTPS, passwords are stored only as hashes, each company's data is kept separate, access is role-based and important actions are written to an audit log. Full details are at staffypie.com/security."],
  },
  upgrade: {
    hi: ["Beech mahine mein bhi higher plan par ja sakte ho. Aapke current paid plan ke bache hue din apne aap credit ho jaate hain, to aap sirf difference dete ho, aur naya plan usi din shuru ho jaata hai."],
    en: ["Yes, you can move to a higher plan in the middle of a month. The unused days of your current paid plan are credited automatically, so you pay only the difference, and the new plan starts the same day."],
  },
  renew: {
    hi: ["Expiry se 3 din pehle email se reminder jaata hai. Expiry ki date par dashboard band ho jaata hai aur employees login nahi kar paate; admin ke liye sirf Payment page khula rehta hai. Payment karte hi sab turant khul jaata hai, aur tab tak aapka data surakshit rehta hai."],
    en: ["A reminder is emailed 3 days before expiry. On the expiry date the dashboard is blocked and employees cannot log in; only the Payment page stays open for the admin. Paying unlocks everything immediately, and your data is kept safely meanwhile."],
  },
  invoice: {
    hi: ["Haan. Har payment ke baad GST invoice email par aati hai aur Settings → Plan & Billing se download bhi ho sakti hai. Company settings mein GSTIN daalo to wo invoice par chhapta hai, warna wo line chhod di jaati hai."],
    en: ["Yes. After every payment a GST invoice is emailed to you and can be downloaded from Settings → Plan & Billing. If you add your GSTIN in company settings it is printed on the invoice; otherwise that line is left out."],
  },
  contact: {
    hi: ["Staffypie team se contact: contact@digitalbookofindia.com (general), support@digitalbookofindia.com (help) ya WhatsApp +91 98180 73779. Support mail mein company ka naam aur ho sake to screenshot bhejein."],
    en: ["Reach the Staffypie team at contact@digitalbookofindia.com (general), support@digitalbookofindia.com (help) or WhatsApp +91 98180 73779. Include your company name and a screenshot if possible."],
  },
  start: {
    hi: ["Shuru karne ke liye staffypie.com/pricing par plan chunein, ya contact@digitalbookofindia.com / WhatsApp +91 98180 73779 par team se baat karein. Company setup ke tutorials staffypie.com par available hain."],
    en: ["To get started, pick a plan at staffypie.com/pricing, or talk to the team at contact@digitalbookofindia.com / WhatsApp +91 98180 73779. Company setup tutorials are available on staffypie.com."],
  },
  company: {
    hi: ["Staffypie Digital Book of India Private Limited ka product hai, aur billing aur invoicing bhi wahi karti hai. Address: Floor 7, Site-IV, Behind Venice Mall, Surajpur, Greater Noida, UP 201310."],
    en: ["Staffypie is a product of Digital Book of India Private Limited, which also handles its billing and invoicing. Address: Floor 7, Site-IV, Behind Venice Mall, Surajpur, Greater Noida, UP 201310."],
  },
};

// answers that carry live data (the plans come from Staffypie's API)
const DYNAMIC = {
  features: (hi) => [
    (hi ? "Staffypie mein ye features hain:" : "Staffypie has these features:") + "\n\n" + facts.featureLines(hi) + "\n\n" + (hi ? "Kisi ek ke baare mein poochna ho to uska naam likho." : "Ask about any one by name."),
  ],
  price: (hi) => [
    (hi ? "Staffypie ke plans (price GST ke bina; checkout par 18% GST judta hai):" : "Staffypie plans (prices exclude GST; 18% GST is added at checkout):") +
      "\n\n" + facts.planLines(hi) + "\n\n" +
      (hi ? "Har plan mein saare core features hain aur koi setup fee nahi. Monthly aur yearly billing hai; yearly mein 12 mahine ka price 10 mahine jitna padta hai. Details staffypie.com/pricing par." : "Every plan includes all core features and there are no setup fees. Billing is monthly or yearly, and yearly costs 10 months' price for 12 months. Details at staffypie.com/pricing."),
  ],
  limits: (hi) => [
    (hi ? "Plan ke hisaab se limits ye hain:" : "Limits by plan:") + "\n\n" + facts.planLines(hi) + "\n\n" + (hi ? "Details staffypie.com/pricing par." : "Details at staffypie.com/pricing."),
  ],
  addons: (hi) => [
    (hi ? "Add-ons (GST alag):" : "Add-ons (excluding GST):") + "\n\n" + facts.addonLines(hi) + "\n\n" +
      (hi ? "AI CCTV, white-label ya custom setup ka quote alag se milta hai." : "AI CCTV, white-label or custom setups are quoted individually."),
  ],
  integrations: (hi) => [
    hi
      ? "API access Business aur Enterprise plans mein milta hai. Specific accounting ya ERP products ke ready-made connectors abhi nahi hain; custom integration chahiye to team ko likhein. " + CONTACT_HI
      : "API access is available on the Business and Enterprise plans. There are no ready-made connectors for specific accounting or ERP products right now; write to the team if you need a custom integration. " + CONTACT_EN,
  ],
};

// topic -> keyword test (on the normalised, lower-case text)
const TOPICS = [
  ["webcam", /\b(webcam|desktop agent|laptop|seat presence)\b/],
  ["addons", /\b(add[- ]?ons?|extra (storage|admin|branch|emails?|chat storage)|admin seat|watermark)\b/],
  ["trial", /\b(free trial|trial|demo|free)\b/],
  ["integrations", /\b(integrations?|api|tally|zoho|sap|erp|integrate)\b/],
  ["limits", /\b(limit|limits|how many employees|employee limit|max(imum)? employees)\b/],
  ["security", /\b(secure|security|encrypt\w*|safe|data privacy|privacy)\b/],
  ["contact", /\b(contact|support|helpline|whatsapp|email|phone|number|address)\b|(?<!video |voice )\bcall\b(?! history)/],
  ["start", /\b(start|get started|buy|purchase|subscribe|sign ?up|register|kaise (le|lu|lun)|how to (use|get|buy))\b/],
  ["company", /\b(who (made|owns|built)|company|owner|kisne banaya|kis company)\b/],
  ["statutory", /\b(form ?16|statutory|compliance reports?)\b/],
  ["payroll", /\b(payroll|salary|payslip|pf|esi|tds|professional tax|epf|deduction)\b/],
  ["leave", /\b(leave|leaves|holiday|holidays|chhutti)\b/],
  ["shift", /\b(shift|shifts|overtime|roster|scheduling)\b/],
  ["tracking", /\b(live tracking|tracking|track|location)\b/],
  ["field", /\b(field|visit|visits|client visit)\b/],
  ["attendance", /\b(attendance|face ai|face|selfie|geofence|geofencing|gps|biometric|fingerprint|rfid|qr)\b/],
  ["reports", /\b(report|reports|analytics|export)\b/],
  ["roles", /\b(role|roles|permission|permissions|access control|audit)\b/],
  ["chat", /\b(team chat|chat|chats|voice notes?|group chats?|channels?|mentions?)\b/],
  ["meet", /\b(meet|meeting|meetings|video calls?|voice calls?|video meetings?|call history|calling)\b/],
  ["letters", /\b(hr letters?|letters?|offer letter|nda|appointment letter|relieving|experience letter|templates?)\b/],
  ["workplace", /\b(assets?|expenses?|expense claims?|resignations?|exits?)\b/],
  ["jobs", /\b(jobs?|job board|job portal|hiring|recruit\w*|applicants?|vacanc\w*)\b/],
  ["app", /\b(app|mobile|android|ios|iphone|play store|browser)\b/],
  ["docs", /\b(document|documents|storage|files)\b/],
  ["features", /\b(features?|modules?|kya kya|kaun kaun|what can|capabilities)\b/],
  ["upgrade", /\b(upgrade|downgrade|switch plans?|change plans?|mid.?month|prorat\w*)\b/],
  ["renew", /\b(renew|renewal|expire|expires|expiry|expired|lapse)\b/],
  ["invoice", /\b(invoice|invoices|gstin)\b/],
  ["price", /\b(price|prices|pricing|cost|costs|kitna|kitne|kitni|rate|rates|plan|plans|charges?|fees?|kimat|keemat|paisa|paise|gst|subscription|monthly|yearly|per employee)\b/],
];

const FILLERS = /\b(what|whats|is|are|tell|me|about|explain|kya|hai|hain|h|batao|bataiye|bataye|ke|ki|ka|baare|bare|mein|me|ek|the|a|an|it|yeh|ye|ise|isko|detail|details|info|information|jaankari|samjhao|samjhaiye|please|plz|pls|bhai|yaar|dbi|staffypie|staffy pie|staffpie|hrms|hrm|software|platform|tool|product|does|do|can|how|work|works|kaise|kaam|karta|karti|and|aur|of|in|for|on)\b/g;

exports.STAFFYPIE_CANNED_GATE = /staffy\s*pie|staffpie|\bhrms?\b/;

// Returns an answer, or null so the AI answers (unknown / multi-topic questions).
exports.staffypieCanned = (t, hi, pick) => {
  const hits = TOPICS.filter(([, re]) => re.test(t)).map(([k]) => k);
  let topic = null;
  if (hits.length === 1) topic = hits[0];
  else if (hits.length === 2 && hits.includes("price")) {
    // a priced add-on already includes its price in the answer
    const other = hits.find((k) => k !== "price");
    if (["webcam", "addons", "upgrade", "renew", "invoice"].includes(other)) topic = other;
  } else if (hits.length === 0) {
    const rest = t.replace(FILLERS, " ").replace(/\s+/g, " ").trim();
    if (!rest) topic = "what";
  }
  if (!topic) return null;
  if (DYNAMIC[topic]) return pick(DYNAMIC[topic](hi));
  if (!A[topic]) return null;
  return pick(hi ? A[topic].hi : A[topic].en);
};
