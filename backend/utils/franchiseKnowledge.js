// Pincode Partner Franchise (franchise.digitalbookofindia.com, the "Franchise" link in the navbar).
// Source of truth: francise/src/data/plansData.js. Keep this in sync when plans or prices change.
// Sent to the AI only when a conversation is about the franchise.

const FRANCHISE_GATE = /franchise|franchisee|francise|multi[- ]?location|partner(ship)?\s*(plan|program)/i;

const FRANCHISE_KNOWLEDGE = `Pincode Partner FRANCHISE (live facts from franchise.digitalbookofindia.com; answer franchise questions ONLY from this, quote amounts exactly, never invent numbers or terms):
There are 4 franchise plans. Partners are enrolled pincode-wise (territory), and each partner gets training and support from the Pincode Partner team. Applying is just showing interest: the Pincode Partner team calls, explains everything, and only then the process starts. Every plan has an enquiry form on the franchise site; contact is also by WhatsApp or call on the franchise site.
1) Business Onboarding: ₹25,000 (pay ₹10,000 initially, the rest in 2 easy installments of ₹7,500). The partner onboards local businesses (shops, clinics, restaurants, salons, coaching centres, service providers) onto the Pincode Partner platform. Gets platform access, a partner dashboard to track every business onboarded, training, ready-to-use marketing material, email and phone support, and a pincode-based territory. Best for first-time entrepreneurs, freelancers, sales people, CA and accounting offices; no franchise experience needed. Exact territory boundaries are confirmed after approval.
2) Security Franchise: ₹25,000 (₹10,000 initially + 2 installments of ₹7,500). Sell the Pincode Partner hardware device together with any one model: Pincode Partner WatchGuard (night guard for a closed shop) or Pincode Partner CounterGuard (cash-counter monitoring). Both use the same hardware device and the shop's existing CCTV cameras; the same device will also work with 3 more security products planned. If a shop has no cameras, Pincode Partner can install them (a service). Best for electronics and CCTV dealers, security installers.
3) HRMS Franchise (Staffypie): ₹25,000 (₹10,000 initially + 2 installments of ₹7,500). Sell Staffypie (staffypie.com), a cloud HRMS: AI attendance (Face AI, GPS, geofence), payroll (EPF, ESI, PT, TDS), leave and shift management, live tracking, field visit GPS, reports, roles and permissions, mobile app, document hub. Customers: startups, SMBs and enterprises. No HR or software knowledge needed; training and demo support are given.
4) Custom Franchise: no fixed price, the deal is customised after Pincode Partner understands the requirement (multiple cities or territories, combining Onboarding + Security, bulk orders, early access to upcoming products). Submitting the form commits to nothing.
Plans are separate: Onboarding covers only Pincode Partner platform onboarding, Security covers only the WatchGuard and CounterGuard device sales, HRMS covers only Staffypie. To combine plans, choose the Custom Franchise.
Not stated anywhere (do not guess; say the Pincode Partner team will explain on the call): GST on the franchise fee, refund policy, expected earnings or commission, exact territory size.`;

exports.FRANCHISE_GATE = FRANCHISE_GATE;
exports.FRANCHISE_KNOWLEDGE = FRANCHISE_KNOWLEDGE;
exports.franchisePrompt = async () => FRANCHISE_KNOWLEDGE;
