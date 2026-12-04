// One place for the Staffypie facts the bot needs, so its ready answers (staffypieCanned.js, faqBank.js) and the AI's
// knowledge (staffypieKnowledge.js) never disagree.
//
// Plans: read live from Staffypie's public plans API (the same one its pricing page uses), refreshed every 6 hours,
// so a price change on Staffypie shows up in the bot by itself. If the API cannot be reached, the last good copy is used,
// and before the first successful read the built-in copy below is used.
// Add-ons and feature text: from staffypie.com (pricing and feature pages).
const PLANS_URL = "https://api.staffypie.com/api/v1/plans";
const REFRESH_MS = 6 * 60 * 60 * 1000;

const CORE_BULLETS = [
  "Selfie, GPS & Face check-in",
  "Shifts, leaves & holidays",
  "Payroll & payslips",
  "Field visits & GPS tracking",
  "Biometric & RFID devices",
  "Reports (PDF / Excel)",
  "Employee mobile app",
  "Team chat with 1 GB chat storage",
];

// monthly 0 = custom quote; -1 = unlimited
const FALLBACK_PLANS = [
  { name: "Lite", monthly: 299, yearly: 2990, employees: 10, admins: 1, branches: 1, extras: ["Email support"] },
  { name: "Starter", monthly: 779, yearly: 7790, employees: 25, admins: 1, branches: 1, extras: ["Email support"] },
  { name: "Growth", monthly: 2999, yearly: 29990, employees: 100, admins: 3, branches: 3, extras: ["Custom roles & permissions", "Email + chat support"] },
  { name: "Business", monthly: 12499, yearly: 124990, employees: 500, admins: 10, branches: 10, extras: ["Custom roles & permissions", "API access", "Priority support"] },
  { name: "Enterprise", monthly: 0, yearly: 0, employees: -1, admins: -1, branches: -1, extras: ["AI CCTV attendance (RTSP cameras)", "White label (your own brand)", "Dedicated account manager & SLA"] },
];

let live = null;

const refresh = async () => {
  try {
    if (typeof fetch !== "function") return;
    const res = await fetch(PLANS_URL, { signal: AbortSignal.timeout(8000) });
    const json = await res.json();
    const arr = json && json.data && json.data.plans;
    if (!Array.isArray(arr) || !arr.length) return;
    const mapped = arr
      .filter((p) => p && p.isActive !== false && p.displayName && Number.isFinite(Number(p.priceMonthly)))
      .map((p) => ({
        name: String(p.displayName),
        monthly: Number(p.priceMonthly),
        yearly: Number(p.priceYearly) || 0,
        employees: Number.isFinite(Number(p.maxEmployees)) ? Number(p.maxEmployees) : -1,
        admins: Number.isFinite(Number(p.maxAdmins)) ? Number(p.maxAdmins) : -1,
        branches: Number.isFinite(Number(p.maxBranches)) ? Number(p.maxBranches) : -1,
        extras: Array.isArray(p.features) ? p.features.filter((f) => !CORE_BULLETS.includes(f)) : [],
      }));
    if (!mapped.length) return;
    // custom-quote plans (price 0) go last
    mapped.sort((a, b) => (a.monthly || Infinity) - (b.monthly || Infinity));
    live = mapped;
  } catch {
    /* keep the last good copy */
  }
};
refresh();
const timer = setInterval(refresh, REFRESH_MS);
if (timer.unref) timer.unref();

const plans = () => live || FALLBACK_PLANS;
const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");

// one plan per line, its limits under it
const planLines = (hi) =>
  plans()
    .map((p) => {
      const head = p.monthly > 0
        ? "• " + p.name + ": " + rupees(p.monthly) + "/" + (hi ? "mahina" : "month") + (hi ? " ya " : " or ") + rupees(p.yearly) + "/" + (hi ? "saal" : "year")
        : "• " + p.name + ": " + (hi ? "custom quote (team se baat karein)" : "custom quote (talk to the team)");
      const limits = p.employees < 0
        ? (hi ? "Unlimited employees, admins aur branches" : "Unlimited employees, admins and branches")
        : (hi ? "Up to " + p.employees + " employees, " : "Up to " + p.employees + " employees, ") + p.admins + " admin" + (p.admins === 1 ? "" : "s") + ", " + p.branches + " branch" + (p.branches === 1 ? "" : "es");
      // the unlimited limits are already said above; do not repeat them
      const extraList = (p.extras || []).filter((e) => !/^unlimited/i.test(e));
      const extras = extraList.length ? ". " + extraList.join(", ") : "";
      return head + "\n  " + limits + extras;
    })
    .join("\n");

// the paid add-ons (prices exclude GST)
const addonLines = (hi) => {
  const m = hi ? "mahina" : "month";
  const y = hi ? "saal" : "year";
  return [
    "• Webcam AI + Desktop Agent: " + rupees(279) + " per employee/" + m + " (" + rupees(2790) + "/" + y + ")",
    "• Remove StaffyPie watermark: " + rupees(49) + "/" + m + " (" + rupees(499) + "/" + y + ")",
    "• Extra emails: " + rupees(99) + " per 1,000 emails/" + m,
    "• Extra chat storage: " + rupees(10) + " per GB/" + m,
    "• Extra storage: " + rupees(10) + " per GB/" + m + " (" + rupees(100) + "/" + y + ")",
    "• Extra admin seat: " + rupees(199) + " per admin/" + m + " (" + rupees(1990) + "/" + y + ")",
    "• Extra branch: " + rupees(299) + " per branch/" + m + " (" + rupees(2990) + "/" + y + ")",
  ].join("\n");
};

// feature list, as shown on the Staffypie site
const FEATURES_EN = [
  "AI Attendance (face, GPS, fingerprint, RFID, QR)",
  "Live Tracking and Field Visits",
  "Shift Management",
  "Leave Management",
  "Payroll with PF, ESI and state-wise Professional Tax, and payslips",
  "Reports and audit logs",
  "Roles and Permissions",
  "Team Chat",
  "StaffyPie Meet (video meetings and voice calls)",
  "Employee mobile app",
  "Employee profiles and documents",
  "HR letters and templates",
  "Assets, expenses and exits",
  "Statutory reports (Form 16, PF, ESI), switched on on request",
  "Job board",
];
const FEATURES_HI = [
  "AI Attendance (face, GPS, fingerprint, RFID, QR)",
  "Live Tracking aur Field Visits",
  "Shift Management",
  "Leave Management",
  "Payroll: PF, ESI aur state-wise Professional Tax, aur payslips",
  "Reports aur audit logs",
  "Roles aur Permissions",
  "Team Chat",
  "StaffyPie Meet (video meetings aur voice calls)",
  "Employee mobile app",
  "Employee profiles aur documents",
  "HR letters aur templates",
  "Assets, expenses aur exits",
  "Statutory reports (Form 16, PF, ESI), request par chalu hote hain",
  "Job board",
];
const featureLines = (hi) => (hi ? FEATURES_HI : FEATURES_EN).map((f) => "• " + f).join("\n");

module.exports = { plans, planLines, addonLines, featureLines, rupees, _refresh: refresh };
