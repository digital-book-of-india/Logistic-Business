"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
    Banknote,
    UserRound,
    Video,
    Users,
    Cctv,
    Cpu,
    Brain,
    Clapperboard,
    ShieldCheck,
    Lock,
    Clock,
    Scale,
    Eye,
    Store,
} from "lucide-react";
import {
    PageShell,
    Wrap,
    BackLink,
    Section,
    Shot,
    HeroActions,
    Chips,
    IconCards,
    Steps,
    CheckList,
    FlowDiagram,
    Panel,
    CtaBlock,
    type Accent,
} from "./parts";

import { SecurityPriceChip } from "./Pricing";
import { VideoSlot, StatBand, Persona, Timeline, CompareTable, Faq } from "./parts2";
import { SECURITY_VIDEOS } from "@/lib/securityProducts";

const ACCENT: Accent = { main: "#2563eb", dark: "#1e3a8a", soft: "#bfdbfe" };
const PDF = "/docs/DBI-CounterGuard-Presentation.pdf";
const ASK = "What is DBI Counter Guard?";

export default function CounterGuardPage() {
    return (
        <PageShell>
            {/* HERO */}
            <Wrap>
                <BackLink />
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-blue-700">
                            <Store size={13} /> For shops, showrooms &amp; retail cash counters
                        </span>
                        <h1 className="mt-4 text-4xl font-black leading-[1.12] tracking-tight text-[#0d1d3a] sm:text-5xl lg:text-[52px]">
                            DBI <span className="font-serif font-normal italic" style={{ color: ACCENT.main }}>CounterGuard</span>
                        </h1>
                        <p className="mt-3 text-2xl font-bold text-[#0d1d3a] sm:text-3xl">Eyes on your cash counter.</p>
                        <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600">
                            AI that flags suspicious galla and cash-counter activity for you to review, using the CCTV cameras you already have, connected through the DBI hardware device.
                        </p>
                        <Chips accent={ACCENT} items={["No new cameras", "No billing software needed", "Short clips, not hours of footage"]} />
                        <SecurityPriceChip price="₹899" accent={ACCENT} />
                        <HeroActions accent={ACCENT} pdf={PDF} askQuery={ASK} />
                    </motion.div>

                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="relative mx-auto w-full max-w-lg">
                        <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-blue-200/60 via-sky-100/50 to-transparent blur-2xl" />
                        <Shot src="/assets/security/cg-cover-ui.webp" alt="DBI CounterGuard showing two cameras on a cash counter and a drawer activity alert" priority />
                        <div className="absolute -bottom-6 -left-4 hidden w-32 overflow-hidden rounded-3xl border-4 border-white shadow-xl sm:block md:w-40">
                            <Image src="/assets/security/cg-cover-shield.webp" alt="" width={0} height={0} sizes="160px" unoptimized style={{ width: "100%", height: "auto" }} />
                        </div>
                    </motion.div>
                </div>
            </Wrap>

            {/* VIDEO + AT A GLANCE */}
            <Section accent={ACCENT} eyebrow="See it in action" title="DBI CounterGuard in action" subtitle="Watch how it keeps an eye on the cash counter, using the cameras you already have." className="mt-12 sm:mt-16">
                <div className="mx-auto max-w-4xl">
                    <VideoSlot video={SECURITY_VIDEOS.counterguard} accent={ACCENT} title="Watch how DBI CounterGuard keeps an eye on the cash counter." />
                </div>
                <div className="mt-8">
                    <StatBand
                        accent={ACCENT}
                        items={[
                            { big: "2 angles", small: "Two cameras, linked by time" },
                            { big: "0", small: "New cameras needed" },
                            { big: "Short clips", small: "Not hours of footage" },
                            { big: "No POS", small: "No billing software needed" },
                        ]}
                    />
                </div>
            </Section>

            {/* PROBLEM */}
            <Section accent={ACCENT} eyebrow="Why shop owners need it" title="The cash counter is the hardest place to watch" subtitle="Cash moves all day, but owners rarely see what happens at the counter.">
                <IconCards
                    accent={ACCENT}
                    items={[
                        { icon: <Banknote size={24} />, title: "Shortfalls with no answers", text: "At closing the cash does not match, and nobody knows when or how it happened." },
                        { icon: <UserRound size={24} />, title: "You cannot be everywhere", text: "Suppliers, customers and phone calls pull you away from the counter." },
                        { icon: <Video size={24} />, title: "Hours of footage to search", text: "CCTV records the counter, but finding one drawer moment takes hours." },
                        { icon: <Users size={24} />, title: "Doubt hurts the team", text: "Blaming staff without clear footage hurts trust, and honest staff suffer too." },
                    ]}
                />
            </Section>

            {/* WHO IT IS FOR */}
            <Section accent={ACCENT} eyebrow="Who we build it for" title="Shop owners who trust their team but want clarity" subtitle="Meet Suresh. He runs one counter with two staff on the galla.">
                <Persona
                    accent={ACCENT}
                    initial="S"
                    name="Suresh"
                    role="Owner · Sharma Electronics · One counter, two staff on the galla"
                    quote="Some evenings the gala is short. I don't want to accuse anyone. I just want to see what happened."
                    goal="Know what happened at the counter, quickly and fairly."
                    frustration="Hours of video, no clear moment to check, and an uneasy feeling in the shop."
                    need="Short clips of drawer and cash activity he can review in the evening, from both angles."
                />
            </Section>

            {/* CONNECTIVITY + HARDWARE */}
            <Section
                accent={ACCENT}
                eyebrow="Camera connectivity"
                title="Your CCTV, connected through the DBI hardware device"
                subtitle="You do not need new cameras. CounterGuard works on the cameras you already have, through the DBI hardware device (the same device runs DBI WatchGuard too)."
            >
                <FlowDiagram
                    accent={ACCENT}
                    nodes={[
                        { icon: <Cctv size={26} />, title: "Your CCTV cameras", text: "The cameras already at your counter. No new cameras needed." },
                        { icon: <Cpu size={26} />, title: "DBI hardware device", text: "Connects your cameras to CounterGuard." },
                        { icon: <Brain size={26} />, title: "CounterGuard AI", text: "Watches the drawer and cash handling all day." },
                        { icon: <Clapperboard size={26} />, title: "Short clips for you", text: "Every flag is a short clip you can review and decide." },
                    ]}
                />
                <div className="mt-8 grid grid-cols-1 items-center gap-6 lg:grid-cols-2">
                    <Shot src="/assets/security/cg-two-cameras.webp" alt="Two cameras: Counter Overhead and Behind Galla, with the setup health check" />
                    <div>
                        <h3 className="text-xl font-black text-[#0d1d3a] sm:text-2xl">Two cameras, two angles</h3>
                        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
                            The drawer, hands and counter must be in view. No camera can see what is outside its frame.
                        </p>
                        <ul className="mt-4 space-y-3 text-sm font-semibold text-slate-700">
                            <li className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">1</span><span><b>Counter Overhead</b> looks down on the counter: cash, hands and the drawer area.</span></li>
                            <li className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">2</span><span><b>Behind Galla</b> looks at the galla from behind: drawer open and close.</span></li>
                        </ul>
                        <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 text-sm font-medium leading-relaxed text-slate-700">
                            <b>Setup check before monitoring starts:</b> the camera stream is reachable, image size and frame rate are usable, the camera time is in sync, the view is visible enough in low light, and the counter area is marked.
                        </div>
                        <p className="mt-3 text-xs font-medium leading-relaxed text-slate-500">
                            1080p and a stable stream is a good starting point, not a guarantee. Analog cameras need a compatible DVR. Not every Wi-Fi camera will work. The DBI team confirms the exact setup for your shop.
                        </p>
                    </div>
                </div>
            </Section>

            {/* SOLUTION */}
            <Section accent={ACCENT} eyebrow="Our solution" title="A separate AI for the cash counter" subtitle="It runs on the cameras you already connected. No POS or billing software needed. Works on CCTV video only.">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    {[
                        { img: "/assets/security/cg-drawer.webp", title: "Watches the drawer", text: "Spots the galla drawer opening and closing, and hands going into the drawer area." },
                        { img: "/assets/security/cg-hand.webp", title: "Follows cash handling", text: "Flags visible hand-and-cash movement, such as cash moving from the drawer to another area." },
                        { img: "/assets/security/cg-cameras.webp", title: "Two angles, one story", text: "Links clips from the overhead camera and the behind-galla camera by time." },
                    ].map((c, i) => (
                        <motion.div key={c.title} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }} className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                            <div className="bg-slate-50">
                                <Image src={c.img} alt={c.title} width={0} height={0} sizes="(max-width: 768px) 100vw, 380px" unoptimized style={{ width: "100%", height: "auto" }} />
                            </div>
                            <div className="p-5">
                                <h3 className="text-base font-black text-[#0d1d3a]">{c.title}</h3>
                                <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-600">{c.text}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </Section>

            {/* HOW IT WORKS */}
            <Section accent={ACCENT} eyebrow="How it works" title="From a connected camera to a reviewed incident" subtitle="Simple for you, step by step.">
                <Steps
                    accent={ACCENT}
                    items={[
                        { title: "Connect your cameras", text: "Your existing cameras are connected through the DBI hardware device." },
                        { title: "CounterGuard is switched on", text: "DBI activates CounterGuard for your shop, and it appears in your menu." },
                        { title: "Map your two cameras", text: "Camera A is Counter Overhead, Camera B is Behind Galla." },
                        { title: "Setup is checked", text: "Stream, time, resolution, frame rate and the counter area are validated." },
                        { title: "Monitoring starts", text: "It starts only when the setup is valid and the service is healthy." },
                        { title: "Review short clips", text: "Each flag has a short clip. You review it and decide. You can switch it off anytime." },
                    ]}
                />
            </Section>

            {/* INCIDENTS */}
            <Section accent={ACCENT} eyebrow="Alerts you can trust" title="Every flag is a short clip to review" subtitle="Careful wording, both angles, and a clear review choice.">
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2">
                    <Shot src="/assets/security/cg-incident.webp" alt="A CounterGuard incident with two camera clips and review buttons" />
                    <div className="space-y-4">
                        <Panel title="Each incident includes" tone="plain">
                            <CheckList tone="good" items={["Event type and time", "The camera or cameras involved", "Confidence and priority", "The clip, when available", "Review status and full history"]} />
                        </Panel>
                        <p className="text-sm font-medium leading-relaxed text-slate-600">
                            You mark each incident <b>Reviewed</b>, <b>False alert</b>, <b>Unresolved</b> or <b>Escalate</b>. Every false alert you mark helps improve accuracy.
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Panel title="We say" tone="good">
                                <CheckList tone="good" items={["Drawer activity detected", "Cash-handling pattern flagged", "Review recommended"]} />
                            </Panel>
                            <Panel title="We never say" tone="bad">
                                <CheckList tone="bad" items={["Theft confirmed", "This person is a thief", "Exact amount missing"]} />
                            </Panel>
                        </div>
                    </div>
                </div>
            </Section>

            {/* LIMITS */}
            <Section accent={ACCENT} eyebrow="Honest about limits" title="What it can flag, and what it cannot" subtitle="We are clear about the limits of CCTV-only AI.">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Panel title="Can be attempted from video" tone="good">
                        <CheckList tone="good" items={["Visible hand and cash interaction", "Drawer opening and closing", "Movement between visible areas", "A person entering the counter zone", "Patterns flagged for human review"]} />
                    </Panel>
                    <Panel title="Cannot be promised from CCTV alone" tone="bad">
                        <CheckList tone="bad" items={["The exact amount of cash taken or left", "Whether a sale was billed (needs POS data)", "Proof that a person committed theft", "Anything outside the frame or fully hidden", "Perfect detection with zero false alerts"]} />
                    </Panel>
                </div>
            </Section>

            {/* SCREENS + STATUS */}
            <Section accent={ACCENT} eyebrow="What you see" title="Cameras, incidents and reports" subtitle="The three screens shop owners use most, with an honest status always.">
                <Shot src="/assets/security/cg-screens.webp" alt="Camera roles, incidents list and weekly report" className="mx-auto max-w-4xl" />
                <div className="mx-auto mt-6 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                        { s: "LIVE", t: "Both cameras online and the AI is running.", c: "bg-emerald-500" },
                        { s: "DEMO", t: "Sample data, clearly labelled.", c: "bg-amber-500" },
                        { s: "DEGRADED", t: "One camera down, blur or low light.", c: "bg-violet-600" },
                        { s: "OFFLINE", t: "Stream lost or the AI is not running.", c: "bg-red-500" },
                    ].map((x) => (
                        <div key={x.s} className="rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-sm">
                            <span className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold text-white ${x.c}`}>{x.s}</span>
                            <p className="mt-2 text-xs font-medium leading-snug text-slate-600">{x.t}</p>
                        </div>
                    ))}
                </div>
                <p className="mx-auto mt-4 max-w-3xl text-center text-xs font-medium text-slate-500">
                    Low light, blur, people blocking the view and clock drift between cameras can affect results. These limits are shown, never hidden.
                </p>
            </Section>

            {/* PRIVACY */}
            <Section accent={ACCENT} eyebrow="Privacy and trust" title="Each shop's cameras, clips and incidents stay with that shop">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <ShieldCheck size={24} />, title: "Your shop's data kept apart", text: "Settings, incidents, clips, reports and alerts belong to your shop only." },
                        { icon: <Lock size={24} />, title: "Camera passwords stay safe", text: "Stream passwords are encrypted, and camera links never reach the browser." },
                        { icon: <Clock size={24} />, title: "Clips on a timer", text: "Clip retention is configurable. Turning the AI off never silently deletes evidence." },
                        { icon: <Eye size={24} />, title: "A flag, never a verdict", text: "CounterGuard never labels a person a thief. A person reviews every flag and decides." },
                        { icon: <Scale size={24} />, title: "Notice and consent", text: "Give clear notice and follow access rules for staff and customers where required." },
                        { icon: <Brain size={24} />, title: "Fair to your team", text: "Human review and careful wording protect honest staff as well as the shop." },
                    ]}
                />
            </Section>

            {/* COMPARE */}
            <Section accent={ACCENT} eyebrow="Why DBI CounterGuard" title="Compared with watching the counter yourself, and with plain CCTV">
                <CompareTable
                    accent={ACCENT}
                    columns={["Owner watching", "Plain CCTV", "DBI CounterGuard"]}
                    rows={[
                        ["Watches all day", "Only when present", "Records only", "Yes, AI flags activity"],
                        ["Finding the moment", "Memory and guesswork", "Hours of footage", "A short clip per event"],
                        ["Two angles linked", "No", "Separate recordings", "Linked by time"],
                        ["Fair to staff", "Suspicion", "Hard to show", "Human review, careful wording"],
                        ["Needs billing software", "No", "No", "No"],
                        ["Tells you when it can't see", "No", "No", "Always: LIVE, DEGRADED, OFFLINE"],
                    ]}
                />
            </Section>

            {/* ROADMAP */}
            <Section accent={ACCENT} eyebrow="What's next" title="Start fair and simple, then grow with the shop">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    {[
                        { h: "Now", c: "bg-emerald-500", items: ["Drawer and cash-handling flags", "Two-camera clips linked by time", "Incident review and reports"] },
                        { h: "Next, after the pilot", c: "bg-amber-500", items: ["Single-camera setup option", "Push and WhatsApp alerts", "Weekly owner summary", "Tuned thresholds per shop"] },
                        { h: "Later", c: "bg-blue-600", items: ["Optional POS / billing link", "Many counters per store", "Compare counters and shifts", "One app with all DBI AI products"] },
                    ].map((col) => (
                        <div key={col.h} className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                            <span className={`inline-block rounded-full px-3.5 py-1 text-xs font-bold text-white ${col.c}`}>{col.h}</span>
                            <div className="mt-4"><CheckList tone="good" items={col.items} /></div>
                        </div>
                    ))}
                </div>
                <p className="mx-auto mt-5 max-w-3xl text-center text-sm font-semibold text-slate-600">
                    Our rule: no new AI claim goes live until it is tested on real counter footage with agreed accuracy targets.
                </p>
            </Section>

            {/* FAQ */}
            <Section accent={ACCENT} eyebrow="Questions shop owners ask" title="Frequently asked questions">
                <Faq
                    accent={ACCENT}
                    items={[
                        { q: "Do I need to buy new cameras?", a: "No. CounterGuard works on the CCTV cameras you already have, connected through the DBI hardware device. For the best result you need two views: one looking down on the counter and one behind the galla. The DBI team confirms the setup for your shop." },
                        { q: "What is the DBI hardware device?", a: "The DBI hardware device connects your existing cameras to DBI's AI. It is one device that works with both DBI CounterGuard and DBI WatchGuard, and DBI's upcoming security products are planned to run on the same device. The DBI team explains the device and its installation for your shop." },
                        { q: "Do I need POS or billing software?", a: "No. CounterGuard works on CCTV video only. A link to your POS or billing system is planned for later, but it is not needed to start." },
                        { q: "Does CounterGuard prove theft?", a: "No. It flags drawer and cash-handling activity as short clips for you to review. It never says theft is confirmed, never calls a person a thief and cannot tell the exact amount of cash. You review the clip and decide." },
                        { q: "What if a camera goes offline or the view is blocked?", a: "CounterGuard tells you honestly. It shows DEGRADED when one camera is down, blurred or in low light, and OFFLINE when the stream is lost. It never claims full coverage when it cannot see." },
                        { q: "Will I get WhatsApp or push alerts?", a: "Push and WhatsApp alerts are planned for after the pilot. For now you review incidents and their short clips in your CounterGuard screens." },
                        { q: "Is my data private?", a: "Yes. Each shop's cameras, clips and incidents stay with that shop. Camera passwords are encrypted, and clip retention is configurable." },
                        { q: "How do I get the pricing?", a: "DBI CounterGuard is ₹899. Send your camera request in the DBI app; once the DBI team approves it, you pay in the app. Payment is not taken on this website or in chat. You can also fill the enquiry form below to talk to the DBI team first." },
                    ]}
                />
            </Section>

            <CtaBlock
                accent={ACCENT}
                product="counterguard"
                pdf={PDF}
                name="DBI CounterGuard"
                askQuery={ASK}
                otherHref="/watchguard"
                otherName="DBI WatchGuard, your shop's night guard"
            />
        </PageShell>
    );
}
