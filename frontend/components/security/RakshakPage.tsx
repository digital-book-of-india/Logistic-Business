"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    Siren,
    Phone,
    MapPin,
    Users,
    BellRing,
    CheckCheck,
    History,
    HeartPulse,
    FlaskConical,
    Lock,
    ShieldCheck,
    Trash2,
    Zap,
    Smile,
    KeyRound,
    Target,
    IndianRupee,
    Navigation,
    GraduationCap,
    Car,
    Home,
    Moon,
    MessageCircle,
    Mail,
    Smartphone,
    UserPlus,
    Send,
    BadgeCheck,
    Eye,
    Clock,
} from "lucide-react";
import { PageShell, Wrap, BackLink, Section, HeroActions, Chips, IconCards, Steps, CheckList, FlowDiagram, Panel, type Accent } from "./parts";
import { StatBand, Persona, CompareTable, Faq } from "./parts2";
import { PriceChip, PricingSection } from "./Pricing";

const ACCENT: Accent = { main: "#2563eb", dark: "#1e3a8a", soft: "#bfdbfe" };
const ASK = "What is DBI Rakshak?";

// A phone mock-up drawn in code: the big SOS button, live location and the trusted circle.
function PhoneMock() {
    return (
        <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-blue-200/70 via-sky-100/60 to-transparent blur-2xl" />
            <div className="mx-auto w-[260px] rounded-[2.4rem] border-[7px] border-[#0d1d3a] bg-white p-3 shadow-[0_30px_60px_-20px_rgba(15,42,92,0.55)] sm:w-[280px]">
                <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-200" />
                <div className="flex items-center justify-between px-1">
                    <p className="text-sm font-black text-[#0d1d3a]">DBI Rakshak</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Ready
                    </span>
                </div>

                <div className="relative my-5 flex items-center justify-center">
                    <span className="absolute h-44 w-44 animate-ping rounded-full bg-red-500/15" />
                    <span className="absolute h-36 w-36 rounded-full bg-red-500/15" />
                    <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-b from-red-500 to-red-700 shadow-[0_14px_30px_-6px_rgba(220,38,38,0.7)]">
                        <span className="text-2xl font-black tracking-wide text-white">SOS</span>
                    </div>
                </div>
                <p className="text-center text-[11px] font-semibold text-slate-500">Tap once. Your trusted circle is alerted.</p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                    {["Medical", "Personal danger", "Road accident", "Breakdown"].map((t) => (
                        <span key={t} className="rounded-xl border border-blue-100 bg-blue-50 px-2 py-1.5 text-center text-[10px] font-bold text-blue-700">
                            {t}
                        </span>
                    ))}
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
                    <MapPin size={16} className="shrink-0 text-blue-600" />
                    <p className="text-[10.5px] font-semibold leading-tight text-slate-600">Live location is attached while the SOS is active</p>
                </div>

                <div className="mt-3 flex items-center gap-2">
                    <div className="flex -space-x-2">
                        {["A", "M", "R"].map((c, i) => (
                            <span key={c} className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[11px] font-black text-white ${["bg-blue-600", "bg-sky-500", "bg-indigo-600"][i]}`}>
                                {c}
                            </span>
                        ))}
                    </div>
                    <p className="text-[10.5px] font-bold text-slate-600">3 trusted contacts seen it</p>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="absolute -right-1 top-10 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex"
            >
                <CheckCheck size={16} className="text-emerald-600" />
                <span className="text-[11px] font-bold text-slate-700">Acknowledged</span>
            </motion.div>
            <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.55 }}
                className="absolute -left-2 bottom-16 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex"
            >
                <Navigation size={16} className="text-blue-600" />
                <span className="text-[11px] font-bold text-slate-700">Live location</span>
            </motion.div>
        </div>
    );
}

export default function RakshakPage() {
    return (
        <PageShell>
            {/* HERO */}
            <Wrap>
                <BackLink />
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-blue-700">
                            <Siren size={13} /> Personal safety &amp; live location app
                        </span>
                        <h1 className="mt-4 text-4xl font-black leading-[1.12] tracking-tight text-[#0d1d3a] sm:text-5xl lg:text-[52px]">
                            DBI <span className="font-serif font-normal italic" style={{ color: ACCENT.main }}>Rakshak</span>
                        </h1>
                        <p className="mt-3 text-2xl font-bold text-[#0d1d3a] sm:text-3xl">One tap. Help that finds you.</p>
                        <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600">
                            One tap sends an instant emergency alert, with your live location, straight to the people you trust, so help can start moving before you have even finished dialing a number.
                        </p>
                        <Chips accent={ACCENT} items={["One-tap SOS", "Live location, only while it matters", "Works over the internet"]} />
                        <PriceChip appKey="rakshak" accent={ACCENT} />
                        <HeroActions accent={ACCENT} pdf="" askQuery={ASK} />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
                        <PhoneMock />
                    </motion.div>
                </div>
            </Wrap>

            {/* AT A GLANCE */}
            <Section accent={ACCENT} eyebrow="At a glance" title="A safety net you carry in your pocket" subtitle="When something goes wrong you should not have to think, search or explain. You should only have to tap." className="mt-14 sm:mt-20">
                <StatBand
                    accent={ACCENT}
                    items={[
                        { big: "1 tap", small: "Starts the whole alert" },
                        { big: "7", small: "Emergency types" },
                        { big: "50", small: "Trusted contacts, by invite" },
                        { big: "Internet", small: "Alerts need no SMS or phone call" },
                    ]}
                />
            </Section>

            {/* PROBLEM */}
            <Section accent={ACCENT} eyebrow="Why it matters" title="What actually goes wrong in a real emergency" subtitle="You already have people who would help. The problem is everything that gets in the way of reaching them fast enough.">
                <IconCards
                    accent={ACCENT}
                    items={[
                        { icon: <Clock size={24} />, title: "Every second is spent dialing", text: "Scrolling for a contact, dialing, then explaining calmly under stress what is happening and where you are." },
                        { icon: <Phone size={24} />, title: "One call is one point of failure", text: "No signal, a missed call, a contact asleep, or being too afraid to speak, and nobody finds out in time." },
                        { icon: <MapPin size={24} />, title: "They do not know where you are", text: "Describing an exact location under stress is hard, and often wrong." },
                        { icon: <Eye size={24} />, title: "Silence feels like panic", text: "After reaching out, you cannot tell whether anyone has seen it, so you are left waiting and guessing." },
                    ]}
                />
            </Section>

            {/* PERSONA */}
            <Section accent={ACCENT} eyebrow="Who it is for" title="Built for real people, on a normal day" subtitle="Meet Priya. She moved to a new city for her job and often travels home late.">
                <Persona
                    accent={ACCENT}
                    initial="P"
                    name="Priya"
                    role="Working professional · New city · Takes a cab home after dark"
                    quote="My family is far away. If something feels wrong, I don't want to make a phone call. I just want them to know, right now."
                    goal="Reach her trusted people instantly and quietly, with her exact location."
                    frustration="A phone call takes too long, and describing where she is can be hard when she is scared."
                    need="One tap that alerts her circle with live location, and a clear sign that someone has seen it."
                />
            </Section>

            {/* HOW IT HELPS */}
            <Section accent={ACCENT} eyebrow="The DBI Rakshak way" title="Replace a frantic phone call with one calm alert">
                <CompareTable
                    accent={ACCENT}
                    columns={["A phone call", "DBI Rakshak"]}
                    rows={[
                        ["Reaching people", "Search for a contact and dial", "One tap alerts your whole trusted circle"],
                        ["Your location", "Try to describe where you are", "Attached automatically and updated while active"],
                        ["Getting through", "Hope the call is answered", "Instant alert, with automatic reminders"],
                        ["Knowing help is coming", "No idea", "See who has acknowledged, and when"],
                        ["Your details", "Stay out there", "Sharing stops the moment you end the SOS"],
                        ["Medical information", "Shared with everyone, or no one", "Optional note, shown only during an emergency"],
                    ]}
                />
            </Section>

            {/* FEATURES */}
            <Section accent={ACCENT} eyebrow="What you get" title="Everything you need to feel safer, nothing you don't">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Siren size={24} />, title: "One-tap SOS", text: "One large button. No forms, no extra screens. Pressing it creates a time-stamped record and starts notifying your people." },
                        { icon: <Users size={24} />, title: "Trusted Contact circle", text: "Invite up to 50 people. Each one must accept first, and you choose who receives your alerts." },
                        { icon: <MapPin size={24} />, title: "Live location, time-boxed", text: "Shared when the SOS starts, updated while it is active, and switched off the instant it ends." },
                        { icon: <BellRing size={24} />, title: "Instant alerts, smart reminders", text: "Push notifications go out at once. If a contact has not responded, reminders follow automatically." },
                        { icon: <CheckCheck size={24} />, title: "Acknowledgement tracking", text: "See who has seen your alert and when, so you are never left guessing." },
                        { icon: <History size={24} />, title: "Private SOS history", text: "A personal record of past alerts, their type, status and who responded." },
                        { icon: <HeartPulse size={24} />, title: "Optional emergency profile", text: "A medical note shown only during an active emergency, and only if you chose to share it." },
                        { icon: <FlaskConical size={24} />, title: "Test SOS mode", text: "Practise the full flow, clearly marked as a test, without alarming anyone." },
                        { icon: <Trash2 size={24} />, title: "Full control of your data", text: "Manage privacy, remove contacts, report misuse and delete your account and data any time." },
                    ]}
                />
            </Section>

            {/* 7 TYPES */}
            <Section accent={ACCENT} eyebrow="Seven emergency types" title="Your people know what kind of help to bring" subtitle="Pick the type that fits, or just tap SOS for general help.">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                        { i: <Siren size={22} />, t: "General help" },
                        { i: <HeartPulse size={22} />, t: "Medical emergency" },
                        { i: <Moon size={22} />, t: "Personal danger" },
                        { i: <Car size={22} />, t: "Road accident" },
                        { i: <Navigation size={22} />, t: "Vehicle breakdown" },
                        { i: <MapPin size={22} />, t: "Stranded / urgent help" },
                        { i: <Home size={22} />, t: "Family emergency" },
                    ].map((x) => (
                        <div key={x.t} className="flex flex-col items-center rounded-3xl border border-slate-200/80 bg-white p-4 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                                {x.i}
                            </span>
                            <p className="mt-3 text-sm font-black text-[#0d1d3a]">{x.t}</p>
                        </div>
                    ))}
                    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-blue-200 bg-blue-50/60 p-4 text-center">
                        <p className="text-sm font-black text-blue-700">One tap, any of them</p>
                    </div>
                </div>
            </Section>

            {/* HOW IT WORKS: SENDER */}
            <Section accent={ACCENT} eyebrow="How it works" title="From one tap to acknowledgement" subtitle="If you are the one asking for help.">
                <Steps
                    accent={ACCENT}
                    items={[
                        { title: "Set up your profile", text: "Create your account and, if you like, add an optional emergency or medical note." },
                        { title: "Build your trusted circle", text: "Invite the people you trust. They must accept before they are added." },
                        { title: "Tap SOS and pick a type", text: "Choose the emergency type that fits, or just tap SOS for general help." },
                        { title: "Your alert and location go out", text: "Rakshak confirms the alert, notifies your contacts and keeps sharing your location while it is active." },
                        { title: "Watch who acknowledges", text: "See who has seen your alert, and get follow-up reminders sent for anyone who has not." },
                        { title: "End the SOS once you are safe", text: "Location sharing stops immediately and the alert moves into your private history." },
                    ]}
                />
            </Section>

            {/* FLOW + TRUSTED CONTACT */}
            <Section accent={ACCENT} eyebrow="For your trusted contacts" title="What the people who care about you see" subtitle="If you are the one receiving an alert from someone you look out for.">
                <FlowDiagram
                    accent={ACCENT}
                    nodes={[
                        { icon: <BellRing size={26} />, title: "Instant notification", text: "A push alert reaches your phone the moment the SOS is raised." },
                        { icon: <KeyRound size={26} />, title: "Sign in to view", text: "Protected details show only after you sign in, never on a lock screen." },
                        { icon: <Navigation size={26} />, title: "See the full picture", text: "Emergency type, time and live location, updated in real time." },
                        { icon: <BadgeCheck size={26} />, title: "Acknowledge", text: "Let them know you have seen it and help is on the way." },
                    ]}
                />
                <p className="mx-auto mt-5 max-w-3xl text-center text-sm font-semibold text-slate-600">
                    Missed it? Rakshak automatically sends a reminder so a real emergency never gets lost in a notification list.
                </p>
            </Section>

            {/* BENEFITS */}
            <Section accent={ACCENT} eyebrow="Your benefits" title="What you actually gain with DBI Rakshak">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Zap size={24} />, title: "Faster help, every time", text: "Nothing to dial, explain or type. Everything goes out the moment you tap SOS." },
                        { icon: <Smile size={24} />, title: "Genuine peace of mind", text: "Parents, children of elderly parents and families of daily commuters can relax, knowing a loved one is one tap away." },
                        { icon: <KeyRound size={24} />, title: "Control, not exposure", text: "You decide who is in your circle, what they see and for how long. Nothing is shared by default." },
                        { icon: <Target size={24} />, title: "No guesswork for responders", text: "A clear type, live location and an optional medical note tell people exactly what to expect." },
                        { icon: <IndianRupee size={24} />, title: "No SMS needed", text: "Alerts travel over the internet as push notifications, so there is no per-message cost and no dependence on SMS." },
                        { icon: <Smartphone size={24} />, title: "Confidence in daily life", text: "Commuting, studying away from home or living alone feels safer when help is one tap away." },
                    ]}
                />
            </Section>

            {/* USE CASES */}
            <Section accent={ACCENT} eyebrow="Real-life moments" title="Where DBI Rakshak earns its place in your life">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        { i: <Moon size={22} />, t: "Walking home after dark", d: "Raise a Personal Danger alert. Your circle is notified instantly, with your live location." },
                        { i: <Car size={22} />, t: "Broken down on a highway", d: "A Vehicle Breakdown alert reaches family with your exact location. No landmarks over a shaky call." },
                        { i: <HeartPulse size={22} />, t: "A medical scare at home", d: "An elderly parent living alone raises a Medical alert. With consent, a medical note reaches the family who respond." },
                        { i: <Home size={22} />, t: "A family emergency away from home", d: "Bring your trusted circle up to speed and in motion, without a long explanation." },
                        { i: <Siren size={22} />, t: "A road accident", d: "One tap raises the alarm and shares your location, even when speaking clearly is not possible." },
                        { i: <GraduationCap size={22} />, t: "Getting comfortable first", d: "A student in a new city or an elderly parent can practise the whole flow in Test SOS mode." },
                    ].map((c, i) => (
                        <motion.div key={c.t} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                                {c.i}
                            </span>
                            <h3 className="mt-4 text-base font-black text-[#0d1d3a]">{c.t}</h3>
                            <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-600">{c.d}</p>
                        </motion.div>
                    ))}
                </div>
            </Section>

            {/* AUDIENCE */}
            <Section accent={ACCENT} eyebrow="Who it is built for" title="One app for everyone who wants a private safety net">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <UserPlus size={24} />, title: "Individuals", text: "Anyone who wants a fast, private way to reach help when something feels wrong." },
                        { icon: <Users size={24} />, title: "Families", text: "Parents, spouses and children who want real-time peace of mind about each other." },
                        { icon: <GraduationCap size={24} />, title: "Students away from home", text: "College-goers and young professionals in a new city, far from the people who usually look out for them." },
                        { icon: <Car size={24} />, title: "Commuters and travellers", text: "People on cabs, bikes, public transport or long solo drives." },
                        { icon: <HeartPulse size={24} />, title: "Elderly family members", text: "Especially those living alone or managing a health condition, who need a simple way to reach family." },
                        { icon: <Lock size={24} />, title: "Anyone who values privacy", text: "A private safety net, not a public panic feed shared with strangers." },
                    ]}
                />
            </Section>

            {/* PRIVACY */}
            <Section accent={ACCENT} eyebrow="Privacy and trust" title="Nothing is visible until the moment it is needed">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Panel title="Your privacy, built in" tone="good">
                        <CheckList
                            tone="good"
                            items={[
                                "Location and medical details are collected only after you agree",
                                "Seen only by you and your approved trusted contacts",
                                "Visible only while an SOS is active",
                                "Contacts must accept your invite before they see anything",
                                "Old location data is cleared automatically",
                                "Delete your account and data any time",
                            ]}
                        />
                    </Panel>
                    <Panel title="What DBI Rakshak is, and is not" tone="plain">
                        <CheckList
                            tone="good"
                            items={[
                                "It notifies your personal trusted contacts quickly and clearly",
                                "It is not a replacement for police or ambulance services",
                                "It does not contact emergency services automatically",
                                "A sent alert means your contacts were notified, not that help will arrive by a set time",
                                "In a life-threatening emergency, also call your local emergency number, such as 112",
                            ]}
                        />
                    </Panel>
                </div>
                <div className="mt-5">
                    <IconCards
                        cols={3}
                        accent={ACCENT}
                        items={[
                            { icon: <ShieldCheck size={24} />, title: "Guarded against misuse", text: "Alert creation is rate-limited to prevent spam, and you can report misuse from the app." },
                            { icon: <Navigation size={24} />, title: "No quiet tracking", text: "Rakshak never follows you in the background between emergencies." },
                            { icon: <Send size={24} />, title: "Clear status, always", text: "You see whether your SOS was received and whether your contacts acknowledged it." },
                        ]}
                    />
                </div>
                <p className="mx-auto mt-5 max-w-3xl text-center text-xs font-medium leading-relaxed text-slate-500">
                    Alerts and live location need an internet connection, location access and notification permission. Behaviour can vary between phones, so we are upfront that no app can promise a guarantee.
                </p>
            </Section>

            <PricingSection appKey="rakshak" name="DBI Rakshak" accent={ACCENT} />

            {/* FAQ */}
            <Section accent={ACCENT} eyebrow="Questions people ask" title="Frequently asked questions">
                <Faq
                    accent={ACCENT}
                    items={[
                        { q: "What happens when I tap SOS?", a: "DBI Rakshak creates a time-stamped emergency record, sends a push alert to your chosen trusted contacts and attaches your live location while the SOS is active. It also reminds contacts who have not responded." },
                        { q: "Who can see my alert and location?", a: "Only you and the trusted contacts you invited and who accepted. Nobody else sees that you raised an alert. Your location is visible only while the SOS is active." },
                        { q: "Is it tracking me all the time?", a: "No. Location is shared only while an SOS is active, and it stops the moment you end it. Rakshak never tracks you in the background between emergencies." },
                        { q: "Does it call the police or an ambulance?", a: "No. DBI Rakshak notifies your personal trusted contacts. It does not contact emergency services automatically, so in a life-threatening emergency please also call your local emergency number, such as 112." },
                        { q: "Do I need SMS or a call balance?", a: "No. Alerts travel over the internet as push notifications, so there are no SMS or call charges. You do need an internet connection, location access and notification permission." },
                        { q: "Can I try it without alarming anyone?", a: "Yes. Test SOS mode runs the whole flow, clearly marked as a test, and never alarms your contacts. It is great for first-time users, students and elderly family members." },
                        { q: "How many trusted contacts can I add?", a: "Up to 50. Each person must accept your invite, and you choose exactly who receives your alerts." },
                        { q: "Can I delete my data?", a: "Yes. You can remove contacts, change your privacy settings and permanently delete your account and data whenever you choose." },
                    ]}
                />
            </Section>

            {/* CTA */}
            <section className="mt-16 scroll-mt-28 sm:mt-24">
                <Wrap>
                    <div className="overflow-hidden rounded-[2rem] p-8 text-center text-white shadow-[0_24px_60px_-24px_rgba(15,42,92,0.5)] sm:p-12" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                        <h2 className="mx-auto max-w-2xl text-2xl font-black leading-tight sm:text-4xl">
                            Keep the people you love <span className="font-serif font-normal italic">one tap away.</span>
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-blue-100 sm:text-base">
                            DBI Rakshak was built so that asking for help never has to be the hardest part of an emergency. Ask our AI anything, or write to the DBI team.
                        </p>
                        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                            <Link
                                href={`/?ask=${encodeURIComponent(ASK)}`}
                                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#0d1d3a] shadow-lg transition-all hover:-translate-y-0.5 active:scale-95"
                            >
                                <MessageCircle size={16} /> Ask DBI AI
                            </Link>
                            <a
                                href="mailto:contact@digitalbookofindia.com"
                                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-white/20 active:scale-95"
                            >
                                <Mail size={16} /> contact@digitalbookofindia.com
                            </a>
                        </div>
                    </div>
                    <p className="mt-6 text-center text-sm font-semibold text-slate-600">
                        Also see{" "}
                        <Link href="/counterguard" className="font-bold underline underline-offset-4" style={{ color: ACCENT.main }}>
                            DBI CounterGuard
                        </Link>{" "}
                        and{" "}
                        <Link href="/watchguard" className="font-bold underline underline-offset-4" style={{ color: ACCENT.main }}>
                            DBI WatchGuard
                        </Link>
                    </p>
                </Wrap>
            </section>
        </PageShell>
    );
}
