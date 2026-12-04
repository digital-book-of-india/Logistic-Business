// Pincode Partner product knowledge (CounterGuard, WatchGuard) the bot can answer from, written from the CUSTOMER's (shop owner's) point of view.
// Sources: the "Pincode Partner CounterGuard" (22 slides) and "Pincode Partner WatchGuard" (17 slides) presentations. Keep it to what that document says: no invented
// features, prices or dates. Anything about availability / pricing / setup visits goes to the Pincode Partner team.

const COUNTERGUARD_KNOWLEDGE = `PRODUCT KNOWLEDGE — Pincode Partner CounterGuard (also written "Counter Guard"; the cash counter is called the "galla"). Answer questions about it from the SHOP OWNER's point of view: what they connect, what they see, and what they do. These facts are authoritative.

WHAT IT IS
- "Eyes on your cash counter." Pincode Partner CounterGuard is an AI that watches the cash counter through the CCTV cameras the shop ALREADY has, and flags suspicious or unusual drawer and cash-handling activity for the owner to review.
- Built for shops, showrooms and retail cash counters. No POS or billing software is needed; it works on CCTV video only, through the Pincode Partner hardware device.
- It is a separate AI from Pincode Partner's Theft AI. They are assigned separately and never affect each other.

WHY SHOP OWNERS USE IT
- Cash is short at closing and nobody knows when or how it happened; the owner cannot be at the counter all day; finding one drawer moment in hours of CCTV footage takes hours; and blaming staff without clear footage hurts trust (honest staff suffer too).
- CounterGuard gives a short clip of the exact moment instead of hours of footage, so the owner can review it fairly.

CAMERA CONNECTIVITY (what the shop sets up)
- It uses the shop's existing connected cameras (no new cameras needed), connected through the Pincode Partner hardware device (the same camera connection Pincode Partner's Theft AI uses). The shop does not need duplicate camera logins.
- Two cameras, two angles: Camera 1 "Counter Overhead" looks down at the counter (cash, hands and the drawer area). Camera 2 "Behind Galla" looks at the galla from behind (drawer open / close). The two clips are linked by time into one story. The same camera cannot take both roles by default; a single-camera option is planned after the pilot.
- Setup health check before monitoring starts: the camera stream is reachable by the AI service, image size and frame rate are usable, the camera clock is fresh and in sync, the view is visible enough in low light, and the region of interest is set on the counter.
- Camera quality: 1080p and a stable stream is a good starting point, not a guarantee. Analog cameras need a compatible DVR. Not every Wi-Fi camera will work.
- Steps: (1) cameras are connected; (2) Pincode Partner enables CounterGuard for the company; (3) CounterGuard appears in the company's menu; (4) the owner maps Camera 1 = Counter Overhead and Camera 2 = Behind Galla; (5) setup is validated; (6) monitoring starts only when the AI is assigned, the mapping is valid and the service is healthy; (7) events are detected and short clips are created for review; (8) it can be switched off anytime, which stops processing and blocks access.

WHAT IT CAN FLAG (attempted from video)
- Drawer opening and closing; visible hand-and-cash interaction and handling; cash movement between visible areas; a person entering the counter zone; patterns flagged for human review.

WHAT IT CANNOT PROMISE (be honest about this)
- The exact amount of cash taken or left; whether a sale was billed (that needs POS data); proof that a person committed theft; anything outside the camera frame or fully hidden; perfect detection with zero false alerts. Low light, blur, people blocking the view and clock drift between cameras can affect results, and these limits are shown, never hidden.

ALERTS AND INCIDENTS (what the owner sees)
- Every flag becomes an incident: event type and time, the camera(s) involved, confidence and priority (for example "Priority: High · Cash-handling pattern flagged · review footage · confidence 0.81"), the short clip when available, and the review status with full history.
- The owner reviews and marks each incident: Reviewed, False alert, Unresolved or Escalate. False-alert marks are saved and help measure and improve accuracy.
- Careful wording: it says "drawer activity detected", "cash-handling pattern flagged", "review recommended". It NEVER says "theft confirmed", "this person is a thief" or an exact missing amount. A flag is never a verdict; a person reviews it and decides.
- Reports: daily and weekly (flags, reviewed, false alerts, camera and AI health). Counts are activity, not proof of theft.
- Settings the owner can adjust (as permissions allow): detection thresholds, monitoring schedule, alert recipients, clip retention and camera roles.
- Push and WhatsApp alerts and a weekly owner summary are planned for AFTER the pilot (next phase). Do not say they are live.

STATUS YOU ALWAYS SEE
- LIVE = both cameras online and the AI is running. DEMO = sample data, clearly labelled, never shown as real events. DEGRADED = one camera down, blur or low light, so not full two-angle coverage. OFFLINE = stream lost, stale frames or an AI worker failure.

PRIVACY AND CONTROL
- Each shop's cameras, clips, incidents, reports and alerts stay with that shop; one company can never see another's data. Camera stream passwords are encrypted and camera links never reach the browser. Clip retention is configurable, and turning the AI off never silently deletes evidence. The shop should give clear notice and follow access rules for staff and customers where required.
- CounterGuard is activated for your shop by Pincode Partner, and you can have it switched off anytime; once it is off, processing stops and access is blocked (past incidents follow the clip retention policy).

WHY IT BEATS THE ALTERNATIVES
- Owner watching: only when present, memory and guesswork. Plain CCTV: records only, hours of footage, separate recordings. CounterGuard: watches all day, flags activity, a short clip per event, two angles linked by time, fair to staff through human review, needs no billing software, and always tells you when it cannot see (LIVE / DEGRADED / OFFLINE).

COMING LATER (not available now)
- Optional POS / billing link, many counters per store, comparing counters and shifts, and one app with all Pincode Partner AI products. Pincode Partner's rule: no new AI claim goes live until it is tested on real counter footage with agreed accuracy targets.

NOTES FOR ANSWERING
- The presentation's screens are samples/demos. For availability, installation or booking, say the Pincode Partner team will help and point to contact@digitalbookofindia.com or pincodepartner.com. For price, follow the PRODUCT RULES (quote only the listed amount; payment is only in the Pincode Partner app after approval).
- If the user asks what CounterGuard is in one line: "an AI for your cash counter that uses the CCTV you already have, flags suspicious drawer and cash activity as short clips, and lets you review them fairly."
`;

// Rules that apply to BOTH security products (CounterGuard and WatchGuard).
const SECURITY_PRODUCTS_RULES = `PRODUCT RULES — Pincode Partner CounterGuard and Pincode Partner WatchGuard (these are authoritative and override anything else):
- PRICING: Pincode Partner CounterGuard is ₹899 and Pincode Partner WatchGuard is ₹799. Quote exactly these two amounts when asked about price, cost, rate, charges or "kitna". Do NOT state a billing period (one-time or monthly), discount, offer, "starts from" figure, or any price for the Pincode Partner hardware device or installation, and never add GST or other charges unless told here; if asked about those, say the Pincode Partner team will confirm. Payment happens ONLY in the Pincode Partner app: the shop owner sends a camera request in the app, the Pincode Partner team reviews and approves it, and only then can they pay in the app. Never say payment can be made on the website or in the chat. They can also fill the enquiry form to talk to the Pincode Partner team first; the app shows the form button under your reply. (This rule is only about these security products; it does not change what you say about Pincode Partner business listing plans.)
- HARDWARE DEVICE: Pincode Partner CounterGuard and Pincode Partner WatchGuard run on the Pincode Partner hardware device. A shop gets the Pincode Partner hardware device together with the product (model) it chooses, WatchGuard or CounterGuard. It is one and the same hardware device for both products, and Pincode Partner's upcoming security products are planned to run on that same device too. No new cameras are needed: the products work on the shop's existing CCTV cameras. Always mention the Pincode Partner hardware device when explaining how a shop gets or sets up either product. Do not invent device specifications, size, model name or technical details; for those, say the Pincode Partner team will explain.
- SETUP DETAILS: the product presentations describe a simple setup. For the exact installation of the Pincode Partner hardware device and cameras at a particular shop, the Pincode Partner team confirms it.
- CUSTOMER VIEW ONLY: always explain from the shop owner's point of view (what they connect, see and do). Never mention internal admin tools, the Super Admin, back-office controls, APIs, databases or the technology stack.
- PRESENTATIONS: a detailed presentation (PDF) exists for each product and the app shows a button for it under your reply. You may tell the user they can open the presentation or keep asking you.
`;

const WATCHGUARD_KNOWLEDGE = `PRODUCT KNOWLEDGE — Pincode Partner WatchGuard (also written "Watch Guard"). Answer from the SHOP OWNER's point of view: what they connect, what they see and what they do. These facts are authoritative. (Source: "Pincode Partner WatchGuard" presentation, November 2026.)

WHAT IT IS
- "Your shop's night guard, powered by the CCTV you already own. Know the moment someone is at your shutter." Pincode Partner WatchGuard turns the shop's existing CCTV into a smart night guard: during the hours the shop is closed it watches the shutter or gate and sends an instant alert with a photo when a person is there.
- It is different from Pincode Partner CounterGuard: WatchGuard guards the shutter / gate when the shop is closed; CounterGuard watches the cash counter (galla) for drawer and cash-handling activity.

WHY SHOP OWNERS WANT IT
- Nights leave shops unwatched: break-ins are found the next morning; CCTV records everything but nobody is watching at 2 AM; a night guard is costly, also gets tired and takes leave; advanced security is too expensive for small shops.
- Built for small shop owners (kirana, mobile, medical, jewellery). The goal: sleep peacefully knowing the shop is watched. The need: a simple phone alert only when something is really wrong, without complicated tools, new hardware costs or constant false alarms.

WHAT YOU GET
- No new cameras: it works with the cameras you already have, through the Pincode Partner hardware device (the same device that runs CounterGuard).
- Instant photo alert: it watches your shutter or gate during closed hours and shows proof (a numbered alert with a photo, for example "Alert #3 · Person at shutter · after closing time").
- It learns from you: every false alarm you mark makes it smarter.

HOW IT WORKS (six simple steps)
1) Connect: install the Pincode Partner WatchGuard Connector on the shop PC; the cameras are found automatically. 2) Schedule: set the time your shop is closed. 3) Mark the zone: draw the shutter or gate area on the camera picture and save it. 4) Relax: WatchGuard watches quietly all night. 5) Get alerted: a numbered alert with a photo arrives instantly. 6) Teach it: mark false alarms in one click and it learns.

CAMERA CONNECTIVITY AND SETUP (made simple)
- The presentation describes the setup as simple: no router changes, and one desktop app (the Connector) on the shop PC alongside the Pincode Partner hardware device. The Pincode Partner team confirms the exact installation for each shop.
- Pair it with a short code from your panel. Cameras and their channels on the shop network are found automatically. Tap "Test camera" to instantly confirm a camera works. No ports are opened to the internet.
- The Connector reads the camera stream (standard RTSP) from the shop PC. If a customer asks about a specific camera model or DVR, say the Pincode Partner team can confirm compatibility.

SMART ALERTS, NOT NOISY ONES
- You are alerted only when it really matters: a person is clearly visible (not wind, animals or shadows); the person arrived and stopped near the shutter; the person is not facing the camera. It sends one alert per event, never repeated spam.
- It only does person detection: no face recognition.

IT LEARNS YOUR SHOP
- Alert arrives, you tap "False alarm", and it remembers that spot so it will not bother you for it again. The more you use it, the more accurate it gets for your shop. Alerts can be deleted one by one, in bulk or by filter.

HONEST LIVE VIEW
- "Live" is shown only when a real video frame arrives. "Offline" is shown immediately if a camera or the Connector goes down. It never shows a false "Protected": if the camera or AI is offline, WatchGuard says so. You can watch live video from your phone or browser.

YOUR SHOP AT A GLANCE (the owner panel)
- A dashboard with your security status (for example "Protected · Monitoring until 10:00 AM" with Camera Online and AI Online), alerts tonight, cameras online (like 2 of 2), and recent alerts marked New or Reviewed. Menu: Dashboard, Setup, Opening hours, Cameras, Connectors, Alerts, Settings. In Cameras you add a camera, test it and see its status; in the zone screen you mark only the area that matters; in Alerts every alert is numbered with photo proof and can be marked as a false alarm.

PRIVACY AND TRUST ("Your cameras. Your data. Your call.")
- No face recognition: it only detects that a person is there. Camera passwords are never stored in plain text, sent to the browser or logged. Photos and evidence are private and access-controlled, with a retention policy. Only the cameras the owner is authorised to use are fed in. Every shop's data is kept separate from other shops.

WHY IT BEATS THE ALTERNATIVES
- Night guard: a monthly salary, gets tired, alerts not always. Normal CCTV: records only, no one watches, no alert. Pincode Partner WatchGuard: uses your CCTV, always watching, instant alert with a photo, and fewer false alarms because it learns from you.

WHAT IS READY TODAY, AND WHAT IS NEXT
- Ready now: the Owner Panel, AI person detection, the desktop Connector for the shop PC, live view, numbered alerts and false-alarm learning.
- Next (planned, NOT live yet): WhatsApp, SMS and call alerts, and better low-light detection.
- Later (planned): multiple shops per owner, a mobile app, and an owner consent and privacy notice.
- Do not say WhatsApp, SMS or call alerts are available yet; today's alerts arrive in the WatchGuard panel with a photo.

NOTES FOR ANSWERING
- The presentation's screens are samples. For availability, installation or booking, say the Pincode Partner team will help and point to contact@digitalbookofindia.com or pincodepartner.com. Do not invent dates or camera compatibility. For price, follow the PRODUCT RULES (quote only the listed amount; payment is only in the Pincode Partner app after approval).
- One-line answer: "a night guard that uses the CCTV you already own, watches your shutter or gate when the shop is closed, and sends you an instant photo alert when a person is there."
`;

module.exports = { COUNTERGUARD_KNOWLEDGE, WATCHGUARD_KNOWLEDGE, SECURITY_PRODUCTS_RULES };
