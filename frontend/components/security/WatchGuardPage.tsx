"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
    Clock3,
    Eye,
    UserRoundX,
    WalletCards,
    Cctv,
    Cpu,
    BellRing,
    Smartphone,
    ShieldCheck,
    GraduationCap,
    Lock,
    ScanFace,
    Database,
    Camera,
    ShieldAlert,
    MoonStar,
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
const NAVY = "#0d1d3a";
const PDF = "/docs/DBI-WatchGuard-Presentation.pdf";
const ASK = "What is DBI Watch Guard?";

export default function WatchGuardPage() {
    return (
        <PageShell>
            {/* HERO */}
            <Wrap>
                <BackLink />
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-blue-700">
                            <MoonStar size={13} /> For small shops that close at night
                        </span>
                        <h1 className="mt-4 text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-[52px]" style={{ color: NAVY }}>
                            DBI <span className="font-serif font-normal italic" style={{ color: ACCENT.main }}>WatchGuard</span>
                        </h1>
                        <p className="mt-3 text-2xl font-bold leading-snug sm:text-3xl" style={{ color: NAVY }}>
                            Your shop&apos;s night guard, powered by the CCTV you already own.
                        </p>
                        <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600">
                            Know the moment someone is at your shutter. WatchGuard watches your shutter or gate while the shop is closed and sends an instant photo alert, using your existing cameras and the DBI hardware device.
                        </p>
                        <Chips accent={ACCENT} items={["No new cameras", "Instant alert with a photo", "No face recognition"]} />
                        <SecurityPriceChip price="₹799" accent={ACCENT} />
                        <HeroActions accent={ACCENT} pdf={PDF} askQuery={ASK} />
                    </motion.div>

                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="relative mx-auto w-full max-w-md">
                        <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-blue-200/60 via-sky-100/50 to-transparent blur-2xl" />
                        <Shot src="/assets/security/wg-cover-photo.webp" alt="A CCTV dome camera watching a shop front" priority />
                        <div className="absolute -bottom-6 -right-3 w-52 overflow-hidden rounded-3xl border-4 border-white shadow-xl sm:-right-6 sm:w-60">
                            <Image src="/assets/security/wg-alert.webp" alt="Alert number 3: person at shutter, after closing time" width={0} height={0} sizes="240px" unoptimized style={{ width: "100%", height: "auto" }} />
                        </div>
                    </motion.div>
                </div>
            </Wrap>

            {/* VIDEO + AT A GLANCE */}
            <Section accent={ACCENT} eyebrow="See it in action" title="DBI WatchGuard in action" subtitle="Watch how it guards your shutter while the shop is closed, using the cameras you already own." className="mt-12 sm:mt-16">
                <div className="mx-auto max-w-4xl">
                    <VideoSlot video={SECURITY_VIDEOS.watchguard} accent={ACCENT} title="Watch how DBI WatchGuard guards your shop at night." />
                </div>
                <div className="mt-8">
                    <StatBand
                        accent={ACCENT}
                        items={[
                            { big: "0", small: "New cameras needed" },
                            { big: "6 steps", small: "From setup to peace of mind" },
                            { big: "1 click", small: "To mark a false alarm" },
                            { big: "0 ports", small: "Opened to the internet" },
                        ]}
                    />
                </div>
            </Section>

            {/* PROBLEM */}
            <Section accent={ACCENT} eyebrow="Why shop owners need it" title="Nights leave shops unwatched" subtitle="Shop owners close up every evening and hope for the best.">
                <IconCards
                    accent={ACCENT}
                    items={[
                        { icon: <Clock3 size={24} />, title: "Found too late", text: "Break-ins are discovered the next morning." },
                        { icon: <Eye size={24} />, title: "Nobody is watching", text: "CCTV records everything, but no one watches at 2 AM." },
                        { icon: <UserRoundX size={24} />, title: "Guards get tired", text: "A night guard also needs rest and takes leave." },
                        { icon: <WalletCards size={24} />, title: "Too complicated", text: "Advanced security needs new tools and new hardware, which small shops cannot manage." },
                    ]}
                />
            </Section>

            {/* WHO IT IS FOR */}
            <Section accent={ACCENT} eyebrow="Who we build it for" title="Small shop owners who want to sleep peacefully" subtitle="Meet Ramesh, who owns a small shop and closes up every evening.">
                <Persona
                    accent={ACCENT}
                    initial="R"
                    name="Ramesh"
                    role="Small shop owner · Kirana · Mobile · Medical · Jewellery"
                    goal="Sleep peacefully, knowing the shop is watched."
                    frustration="Complicated tools, extra equipment and constant false alarms."
                    need="A simple phone alert only when something is really wrong."
                />
            </Section>

            {/* SOLUTION + CONNECTIVITY */}
            <Section
                accent={ACCENT}
                eyebrow="Our solution"
                title="Turn your existing CCTV into a smart night guard"
                subtitle="No new cameras. WatchGuard works with the cameras you already have, through the DBI hardware device (the same device runs DBI CounterGuard too)."
            >
                <FlowDiagram
                    accent={ACCENT}
                    nodes={[
                        { icon: <Cctv size={26} />, title: "Your CCTV cameras", text: "The cameras already at your shutter or gate." },
                        { icon: <Cpu size={26} />, title: "DBI hardware device", text: "Connects your cameras to WatchGuard." },
                        { icon: <ShieldCheck size={26} />, title: "WatchGuard AI", text: "Watches your shutter zone while the shop is closed." },
                        { icon: <BellRing size={26} />, title: "Instant photo alert", text: "A numbered alert with a photo proof arrives instantly." },
                    ]}
                />
                <div className="mt-8">
                    <IconCards
                        cols={3}
                        accent={ACCENT}
                        items={[
                            { icon: <Cctv size={24} />, title: "No new cameras", text: "Works with the cameras you already have." },
                            { icon: <BellRing size={24} />, title: "Instant photo alert", text: "Watches your shutter or gate during closed hours and shows proof." },
                            { icon: <GraduationCap size={24} />, title: "Learns from you", text: "Every false alarm you mark makes it smarter." },
                        ]}
                    />
                </div>
            </Section>

            {/* HOW IT WORKS */}
            <Section accent={ACCENT} eyebrow="How it works" title="From setup to peace of mind in six simple steps">
                <Steps
                    accent={ACCENT}
                    items={[
                        { title: "Connect", text: "Install the DBI WatchGuard Connector on the shop PC. Your cameras are found automatically." },
                        { title: "Schedule", text: "Set the time your shop is closed." },
                        { title: "Mark the zone", text: "Draw the shutter or gate area on the camera picture." },
                        { title: "Relax", text: "DBI WatchGuard watches quietly all night." },
                        { title: "Get alerted", text: "A numbered alert with a photo arrives instantly." },
                        { title: "Teach it", text: "Mark false alarms in one click. It learns." },
                    ]}
                />
                <div className="mt-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-2">
                    <div>
                        <h3 className="text-xl font-black sm:text-2xl" style={{ color: NAVY }}>Setup made simple</h3>
                        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
                            No router changes. The Connector runs on the shop PC alongside the DBI hardware device.
                        </p>
                        <ul className="mt-4 space-y-2.5">
                            {[
                                "Pair it with a short code from your panel",
                                "Cameras and channels are found automatically",
                                "Tap “Test camera” to instantly confirm it works",
                                "No ports are opened to the internet",
                            ].map((t) => (
                                <li key={t} className="flex items-start gap-2.5 text-sm font-semibold text-slate-700">
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[11px] font-bold text-white">✓</span>
                                    {t}
                                </li>
                            ))}
                        </ul>
                        <p className="mt-4 text-xs font-medium leading-relaxed text-slate-500">
                            The DBI team confirms the exact installation and camera compatibility for your shop.
                        </p>
                    </div>
                    <Shot src="/assets/security/wg-connector.webp" alt="The DBI WatchGuard Connector finding the front shutter camera and the back gate camera" />
                </div>
            </Section>

            {/* SMART ALERTS */}
            <Section accent={ACCENT} eyebrow="Smart alerts" title="Alerts only when it really matters">
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2">
                    <Shot src="/assets/security/wg-alert.webp" alt="Alert number 3, person at shutter after closing time" className="mx-auto w-full max-w-md" />
                    <div className="space-y-4">
                        <Panel title="You are alerted when" tone="good">
                            <CheckList
                                tone="good"
                                items={[
                                    "A person is clearly visible, not wind, animals or shadows",
                                    "The person arrived and stopped near the shutter",
                                    "The person is not facing the camera",
                                    "One alert per event, never repeated spam",
                                ]}
                            />
                        </Panel>
                        <Panel title="An AI that learns your shop" tone="plain">
                            <ol className="space-y-2 text-sm font-semibold text-slate-700">
                                <li><b>1.</b> An alert arrives.</li>
                                <li><b>2.</b> You tap “False alarm”.</li>
                                <li><b>3.</b> It remembers that spot and will not bother you for it again.</li>
                            </ol>
                            <p className="mt-3 text-xs font-medium text-slate-500">
                                The more you use it, the more accurate it gets for your shop. You can delete alerts one by one, in bulk or by filter.
                            </p>
                        </Panel>
                    </div>
                </div>
            </Section>

            {/* A NIGHT WITH WATCHGUARD */}
            <Section accent={ACCENT} eyebrow="An example night" title="A night with DBI WatchGuard" subtitle="This is a sample, to show how it feels for a shop owner.">
                <Timeline
                    accent={ACCENT}
                    items={[
                        { time: "Evening", title: "You close the shop", text: "Your closing schedule is already set. WatchGuard starts watching the shutter zone you marked." },
                        { time: "All night", title: "A quiet watch", text: "Wind, animals and shadows are ignored, so you are not disturbed for nothing." },
                        { time: "02:14 AM", title: "A person stops at the shutter", text: "A person arrives, stops near the shutter and is not facing the camera. You get one numbered alert (like Alert #3) with a photo." },
                        { time: "Right away", title: "You see the proof", text: "The photo shows you what is happening, so you can decide what to do. If it was harmless, tap “False alarm” and it remembers that spot." },
                        { time: "Morning", title: "Check your shop at a glance", text: "Open your panel to see the security status, the alerts tonight and the cameras online. You can also watch live video from your phone or browser." },
                    ]}
                />
            </Section>

            {/* LIVE VIEW + DASHBOARD */}
            <Section accent={ACCENT} eyebrow="Honest live view" title="Always know the truth about your cameras" subtitle="If the camera or AI is offline, DBI WatchGuard says so. It never shows a false “Protected”.">
                <div className="mx-auto mb-6 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                        <span className="rounded-full bg-emerald-500 px-3.5 py-1 text-xs font-bold text-white">Live</span>
                        <p className="text-sm font-semibold text-slate-700">Shown only when a real video frame arrives.</p>
                    </div>
                    <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
                        <span className="rounded-full bg-red-500 px-3.5 py-1 text-xs font-bold text-white">Offline</span>
                        <p className="text-sm font-semibold text-slate-700">Shown immediately if a camera or the Connector goes down.</p>
                    </div>
                </div>
                <Shot src="/assets/security/wg-dashboard.webp" alt="DBI WatchGuard dashboard: security status Protected, alerts tonight and recent alerts" className="mx-auto max-w-4xl" />
                <p className="mx-auto mt-4 max-w-3xl text-center text-sm font-semibold text-slate-600">
                    Track your shop&apos;s status, alerts and more in one place, and watch live video from your phone or browser.
                </p>
            </Section>

            <Section accent={ACCENT} eyebrow="What you see" title="Cameras, zones and alerts">
                <Shot src="/assets/security/wg-screens.webp" alt="Cameras list, draw the shutter zone and numbered alerts with photo proof" className="mx-auto max-w-4xl" />
                <div className="mx-auto mt-5 grid max-w-4xl grid-cols-1 gap-3 text-center sm:grid-cols-3">
                    {[
                        ["Cameras", "Add it, test it, see its status."],
                        ["Zone", "Mark only the area that matters."],
                        ["Alerts", "Numbered, with photo proof."],
                    ].map(([h, t]) => (
                        <div key={h} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                            <p className="text-sm font-bold" style={{ color: ACCENT.main }}>{h}</p>
                            <p className="mt-1 text-xs font-medium text-slate-600">{t}</p>
                        </div>
                    ))}
                </div>
            </Section>

            {/* PRIVACY */}
            <Section accent={ACCENT} eyebrow="Privacy and trust" title="Your cameras. Your data. Your call.">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <ScanFace size={24} />, title: "No face recognition", text: "It only detects that a person is there." },
                        { icon: <Lock size={24} />, title: "Passwords stay safe", text: "Never stored in plain text, sent to the browser or logged." },
                        { icon: <Camera size={24} />, title: "Private evidence", text: "Photos are access-controlled, with a retention policy." },
                        { icon: <Cctv size={24} />, title: "Authorised cameras only", text: "Only feeds the owner is allowed to use." },
                        { icon: <Database size={24} />, title: "Separate data per shop", text: "Every shop's data is kept apart." },
                        { icon: <ShieldAlert size={24} />, title: "Never a false “Protected”", text: "If something is offline, you are told immediately." },
                    ]}
                />
            </Section>

            {/* COMPARE */}
            <Section accent={ACCENT} eyebrow="Why DBI WatchGuard" title="Smart surveillance. Smarter choice.">
                <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                    <div className="grid grid-cols-4 bg-[#0f2a5c] text-center text-xs font-bold text-white sm:text-sm">
                        <div className="p-3 text-left" />
                        <div className="p-3">Night guard</div>
                        <div className="p-3">Normal CCTV</div>
                        <div className="p-3" style={{ background: ACCENT.main }}>DBI WatchGuard</div>
                    </div>
                    {[
                        ["Watches all night", "Gets tired", "No one watches", "Always"],
                        ["Instant alert with photo", "Not always", "No", "Yes"],
                        ["Works on your existing CCTV", "n/a", "Yes", "Yes"],
                        ["Fewer false alarms", "n/a", "n/a", "Learns from you"],
                    ].map((row, i) => (
                        <div key={row[0]} className={`grid grid-cols-4 items-center text-center text-xs font-semibold text-slate-700 sm:text-sm ${i % 2 ? "bg-slate-50/70" : ""}`}>
                            <div className="p-3 text-left font-semibold text-[#0d1d3a]">{row[0]}</div>
                            <div className="p-3">{row[1]}</div>
                            <div className="p-3">{row[2]}</div>
                            <div className="p-3 font-bold" style={{ color: ACCENT.dark, background: "#eff6ff" }}>{row[3]}</div>
                        </div>
                    ))}
                </div>
            </Section>

            {/* ROADMAP */}
            <Section accent={ACCENT} eyebrow="What's next" title="Ready today, and growing">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    {[
                        { h: "Now", c: "bg-emerald-500", items: ["Owner panel", "AI person detection", "Live view and numbered alerts", "False-alarm learning"] },
                        { h: "Next", c: "bg-amber-500", items: ["WhatsApp, SMS and call alerts", "Better low-light detection"] },
                        { h: "Later", c: "bg-blue-600", items: ["Multiple shops per owner", "Mobile app", "Owner consent and privacy notice"] },
                    ].map((col) => (
                        <div key={col.h} className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                            <span className={`inline-block rounded-full px-3.5 py-1 text-xs font-bold text-white ${col.c}`}>{col.h}</span>
                            <div className="mt-4"><CheckList tone="good" items={col.items} /></div>
                        </div>
                    ))}
                </div>
                <p className="mx-auto mt-5 max-w-3xl text-center text-sm font-semibold text-slate-600">
                    <Smartphone className="mr-1 inline h-4 w-4" /> Your shop may sleep. DBI WatchGuard won&apos;t.
                </p>
            </Section>

            {/* FAQ */}
            <Section accent={ACCENT} eyebrow="Questions shop owners ask" title="Frequently asked questions">
                <Faq
                    accent={ACCENT}
                    items={[
                        { q: "Do I need to buy new cameras?", a: "No. WatchGuard works with the cameras you already have, connected through the DBI hardware device." },
                        { q: "What is the DBI hardware device?", a: "The DBI hardware device connects your existing cameras to DBI's AI. It is one device that works with both DBI WatchGuard and DBI CounterGuard, and DBI's upcoming security products are planned to run on the same device. The DBI team explains the device and its installation for your shop." },
                        { q: "Is the setup difficult? Do I need a technician?", a: "The setup is designed to be simple: no router changes, one Connector app on the shop PC, a short pairing code from your panel, cameras found automatically, and a “Test camera” button to confirm it works. The DBI team confirms the exact installation for your shop." },
                        { q: "Will it alert me for every movement?", a: "No. You are alerted only when a person is clearly visible, has arrived and stopped near the shutter and is not facing the camera. Wind, animals and shadows are ignored, and you get one alert per event, never repeated spam." },
                        { q: "What happens when I get a false alarm?", a: "Mark it as a false alarm with one click. WatchGuard remembers that spot and will not bother you for it again. The more you use it, the more accurate it gets for your shop." },
                        { q: "Does it use face recognition?", a: "No. WatchGuard only detects that a person is there." },
                        { q: "What if a camera or the Connector goes offline?", a: "You are told immediately. WatchGuard shows Offline right away and never shows a false “Protected”." },
                        { q: "Will I get WhatsApp, SMS or call alerts?", a: "WhatsApp, SMS and call alerts are planned next, but they are not live yet. Today the alert with a photo reaches you through your WatchGuard panel." },
                        { q: "How do I get the pricing?", a: "DBI WatchGuard is ₹799. Send your camera request in the DBI app; once the DBI team approves it, you pay in the app. Payment is not taken on this website or in chat. You can also fill the enquiry form below to talk to the DBI team first." },
                    ]}
                />
            </Section>

            <CtaBlock
                accent={ACCENT}
                product="watchguard"
                pdf={PDF}
                name="DBI WatchGuard"
                askQuery={ASK}
                otherHref="/counterguard"
                otherName="DBI CounterGuard, eyes on your cash counter"
            />
        </PageShell>
    );
}
