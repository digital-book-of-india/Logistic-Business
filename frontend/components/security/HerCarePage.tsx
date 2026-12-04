"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    HeartPulse,
    CalendarDays,
    History,
    BellRing,
    ClipboardList,
    Droplets,
    Lock,
    WifiOff,
    LogIn,
    ShieldCheck,
    Brain,
    Stethoscope,
    BadgeCheck,
    Smartphone,
    Trash2,
    Download,
    Flower2,
    Moon,
    GraduationCap,
    Briefcase,
    MessageCircle,
    Mail,
    Sparkles,
    EyeOff,
    UserRound,
    Clock,
    Bell,
    CheckCheck,
    AlertTriangle,
    Ban,
} from "lucide-react";
import { PageShell, Wrap, BackLink, Section, HeroActions, Chips, IconCards, Steps, CheckList, FlowDiagram, Panel, type Accent } from "./parts";
import { StatBand, Persona, CompareTable, Faq } from "./parts2";
import { PriceChip, PricingSection } from "./Pricing";

const ACCENT: Accent = { main: "#2563eb", dark: "#1e3a8a", soft: "#bfdbfe" };
const ASK = "What is DBI HerCare?";

// A phone mock-up drawn in code: the cycle calendar, the labelled estimate and the self-care checklist.
function PhoneMock() {
    const days = Array.from({ length: 28 }, (_, i) => i + 1);
    const period = [3, 4, 5, 6, 7];
    const estimate = [26, 27];
    return (
        <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-blue-200/70 via-sky-100/60 to-transparent blur-2xl" />
            <div className="mx-auto w-[260px] rounded-[2.4rem] border-[7px] border-[#0d1d3a] bg-white p-3 shadow-[0_30px_60px_-20px_rgba(15,42,92,0.55)] sm:w-[280px]">
                <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-200" />
                <div className="flex items-center justify-between px-1">
                    <p className="text-sm font-black text-[#0d1d3a]">DBI HerCare</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                        <Lock size={10} /> Private
                    </span>
                </div>

                <div className="mt-3 rounded-2xl p-3 text-white" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                    <p className="text-[10px] font-semibold text-blue-100">Next period (estimated)</p>
                    <p className="text-xl font-black">In about 9 days</p>
                    <p className="text-[10px] font-semibold text-blue-100">Based on your own cycle history</p>
                </div>

                <div className="mt-3 grid grid-cols-7 gap-1">
                    {days.map((d) => {
                        const isP = period.includes(d);
                        const isE = estimate.includes(d);
                        return (
                            <span
                                key={d}
                                className={`flex h-6 items-center justify-center rounded-lg text-[9.5px] font-bold ${
                                    isP ? "bg-blue-600 text-white" : isE ? "border border-dashed border-blue-400 bg-blue-50 text-blue-700" : "bg-slate-50 text-slate-500"
                                }`}
                            >
                                {d}
                            </span>
                        );
                    })}
                </div>
                <div className="mt-2 flex items-center gap-3 px-1 text-[9.5px] font-semibold text-slate-500">
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-blue-600" /> Logged</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded border border-dashed border-blue-400 bg-blue-50" /> Estimated</span>
                </div>

                <div className="mt-3 space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Today&apos;s self-care</p>
                    {["Take a rest break", "Drink water", "Log symptoms"].map((t, i) => (
                        <div key={t} className="flex items-center gap-2 text-[11px] font-semibold text-slate-700">
                            <span className={`flex h-4 w-4 items-center justify-center rounded ${i === 1 ? "bg-blue-600 text-white" : "border border-slate-300 bg-white"}`}>
                                {i === 1 && <CheckCheck size={10} />}
                            </span>
                            {t}
                        </div>
                    ))}
                </div>
            </div>

            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="absolute -right-1 top-12 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex">
                <Bell size={16} className="text-blue-600" />
                <span className="text-[11px] font-bold text-slate-700">Reminder on your time</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 }} className="absolute -left-2 bottom-20 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex">
                <EyeOff size={16} className="text-emerald-600" />
                <span className="text-[11px] font-bold text-slate-700">Only you can see it</span>
            </motion.div>
        </div>
    );
}

export default function HerCarePage() {
    return (
        <PageShell>
            {/* HERO */}
            <Wrap>
                <BackLink />
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-blue-700">
                            <Flower2 size={13} /> Women&apos;s wellness &amp; period tracker
                        </span>
                        <h1 className="mt-4 text-4xl font-black leading-[1.12] tracking-tight text-[#0d1d3a] sm:text-5xl lg:text-[52px]">
                            DBI <span className="font-serif font-normal italic" style={{ color: ACCENT.main }}>HerCare</span>
                        </h1>
                        <p className="mt-3 text-2xl font-bold text-[#0d1d3a] sm:text-3xl">A caring companion for every woman&apos;s cycle.</p>
                        <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600">
                            Honest period estimates, a complete private history, gentle reminders and reviewed daily self-care, built right into the DBI app you already use.
                        </p>
                        <Chips accent={ACCENT} items={["For women only", "Reminders she controls", "Private by design"]} />
                        <PriceChip appKey="hercare" accent={ACCENT} />
                        <HeroActions accent={ACCENT} pdf="" askQuery={ASK} />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
                        <PhoneMock />
                    </motion.div>
                </div>
            </Wrap>

            {/* WOMEN ONLY NOTICE */}
            <Wrap className="mt-12 sm:mt-16">
                <div className="mx-auto flex max-w-3xl items-start gap-4 rounded-3xl border border-blue-200 bg-blue-50/70 p-5 shadow-sm">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                        <UserRound size={22} />
                    </span>
                    <div>
                        <p className="text-base font-black text-[#0d1d3a]">DBI HerCare is for women only</p>
                        <p className="mt-1 text-sm font-medium leading-relaxed text-slate-600">
                            HerCare is made for women and girls, and as per its usage guidelines only women can use it in the app. It is a safe, respectful space built around her.
                        </p>
                    </div>
                </div>
            </Wrap>

            {/* AT A GLANCE */}
            <Section accent={ACCENT} eyebrow="At a glance" title="Care for her cycle, built into the app she already uses" subtitle="A period calendar and wellness companion: tracking, reminders, symptom logging and self-care, in one private place." className="mt-14 sm:mt-20">
                <StatBand
                    accent={ACCENT}
                    items={[
                        { big: "Private", small: "Encrypted notes, only she sees them" },
                        { big: "0", small: "New account or download" },
                        { big: "No AI", small: "Simple, explainable logic" },
                        { big: "100%", small: "Your data stays yours" },
                    ]}
                />
            </Section>

            {/* PROBLEM */}
            <Section accent={ACCENT} eyebrow="Why it matters" title="Tracking a period shouldn't feel like extra work" subtitle="Most women face some version of the same everyday frustrations.">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <CalendarDays size={24} />, title: "Dates are easy to lose", text: "Without a reliable place to record them, the next period can arrive when she is not prepared." },
                        { icon: <ClipboardList size={24} />, title: "Patterns go unnoticed", text: "Symptoms, mood and flow are rarely written down, so things worth telling a doctor are forgotten." },
                        { icon: <Ban size={24} />, title: "Cluttered, paid, over-hyped apps", text: "Many trackers are full of ads, locked behind subscriptions, or built on AI “insights” nobody has reviewed." },
                        { icon: <Lock size={24} />, title: "Unclear privacy", text: "Health data is sensitive, yet it is often unclear where it goes or whether it can truly be deleted." },
                        { icon: <Droplets size={24} />, title: "Self-care gets overlooked", text: "Drinking water, resting and eating well are forgotten, and online advice is scattered and not always trustworthy." },
                        { icon: <Smartphone size={24} />, title: "Yet another app", text: "Another download means another account, another password and another thing to manage." },
                    ]}
                />
            </Section>

            {/* PERSONA */}
            <Section accent={ACCENT} eyebrow="Who it is for" title="Built around her everyday life" subtitle="Meet Anjali. She has a packed schedule and never remembers her exact dates.">
                <Persona
                    accent={ACCENT}
                    initial="A"
                    name="Anjali"
                    role="Working woman · Busy routine · Already uses the DBI app"
                    quote="I just want to know roughly when it is coming, so I am not caught off guard. And I want it to stay private."
                    goal="Stay prepared, build healthy habits and keep an honest record she can show a doctor."
                    frustration="Guessing dates, scattered notes and apps that feel cluttered or unclear about her data."
                    need="A simple, private tracker with clearly labelled estimates and reminders on her own schedule."
                />
            </Section>

            {/* COMPARE */}
            <Section accent={ACCENT} eyebrow="The DBI HerCare way" title="One honest, private place for it all">
                <CompareTable
                    accent={ACCENT}
                    columns={["Typical trackers", "DBI HerCare"]}
                    rows={[
                        ["Getting started", "New app, new account", "Already inside the DBI app, same sign-in"],
                        ["Predictions", "AI “insights” that sound sure", "Rule-based, always labelled as an estimate"],
                        ["Ads", "Often full of ads", "No ads"],
                        ["Health tips", "Scattered online advice", "Clinically reviewed before they are shown"],
                        ["Your data", "Unclear who can see it", "Encrypted, and not even admins can see it"],
                        ["No signal", "May not work", "Works offline and syncs later"],
                    ]}
                />
            </Section>

            {/* FEATURES */}
            <Section accent={ACCENT} eyebrow="What you get" title="Everything a woman needs to stay on top of her cycle">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <CalendarDays size={24} />, title: "Period calendar and predictions", text: "A monthly calendar with a clearly labelled estimate of the next period, refined from her own recent cycles." },
                        { icon: <History size={24} />, title: "Complete period history", text: "Every cycle kept safely. Browse past months, add forgotten entries and correct mistakes." },
                        { icon: <BellRing size={24} />, title: "Reminders on her terms", text: "Choose how many days ahead and the time of day. Pause, snooze or turn any reminder off." },
                        { icon: <ClipboardList size={24} />, title: "Symptom and flow log", text: "Cramps, mood, energy, flow and more in a few taps, with an optional private note." },
                        { icon: <Droplets size={24} />, title: "Daily self-care", text: "Hydration reminders at times she picks, an editable checklist and reviewed food and activity tips." },
                        { icon: <ShieldCheck size={24} />, title: "Privacy and data control", text: "Encrypted notes, full data export and a permanent “delete everything” option, any time." },
                        { icon: <WifiOff size={24} />, title: "Works offline", text: "Keeps working without internet and quietly syncs when she is back online." },
                        { icon: <LogIn size={24} />, title: "One login, no new account", text: "Signs in with the DBI account she already has. Nothing new to register or remember." },
                        { icon: <LogIn size={24} />, title: "Built into the DBI app", text: "Nothing new to download, and no separate account to create." },
                    ]}
                />
            </Section>

            {/* WHAT SHE CAN LOG */}
            <Section accent={ACCENT} eyebrow="What she can log" title="A clearer picture of her own body over time">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Panel title="Symptoms and flow" tone="plain">
                        <CheckList
                            tone="good"
                            items={[
                                "Cramps, headache, bloating, fatigue",
                                "Nausea, back pain, breast tenderness, acne",
                                "Flow: light, medium or heavy",
                                "Mood, and energy as low, medium or high",
                                "An optional private note",
                            ]}
                        />
                    </Panel>
                    <Panel title="Self-care checklist (fully editable)" tone="plain">
                        <CheckList
                            tone="good"
                            items={[
                                "Take a rest break",
                                "Eat a balanced meal",
                                "Log symptoms",
                                "Prepare period essentials",
                                "Resets each morning, past history is kept",
                            ]}
                        />
                    </Panel>
                </div>
            </Section>

            {/* HOW IT WORKS */}
            <Section accent={ACCENT} eyebrow="How it works" title="From first open to everyday habit">
                <Steps
                    accent={ACCENT}
                    items={[
                        { title: "Open HerCare in the DBI app", text: "No separate sign-up. Her existing DBI account signs her straight in." },
                        { title: "A short welcome", text: "Explains what HerCare does and does not do, shows the privacy notice and asks for notification permission at the right moment." },
                        { title: "Quick setup", text: "Enter her usual cycle length and period duration, or just start logging and let HerCare learn from her history." },
                        { title: "Log a period in a couple of taps", text: "A start date, and later an end date. Corrections are always allowed." },
                        { title: "See her next estimate", text: "Home and Calendar show the next likely period, clearly marked “estimated”." },
                        { title: "Reminders on her schedule", text: "Before the expected period, for daily logging and for hydration, at times she chose." },
                        { title: "Log symptoms, visit self-care", text: "Flow, mood, energy and symptoms whenever she likes, plus today's checklist and reviewed tips." },
                        { title: "Stay in control", text: "From Settings she can review History, export her data or permanently delete everything." },
                    ]}
                />
            </Section>

            {/* HONEST ESTIMATES FLOW */}
            <Section accent={ACCENT} eyebrow="Honest by design" title="Estimates she can understand" subtitle="HerCare uses straightforward, documented logic, not an AI model. The same inputs always give the same, explainable result.">
                <FlowDiagram
                    accent={ACCENT}
                    nodes={[
                        { icon: <ClipboardList size={26} />, title: "Her own history", text: "Cycle dates she logged herself." },
                        { icon: <Brain size={26} />, title: "Simple rules", text: "Her chosen cycle length first, then the average of recent cycles." },
                        { icon: <CalendarDays size={26} />, title: "A labelled estimate", text: "Always shown as “estimated”, never a promise." },
                        { icon: <BadgeCheck size={26} />, title: "She stays in charge", text: "She can correct any date by hand." },
                    ]}
                />
            </Section>

            {/* BENEFITS */}
            <Section accent={ACCENT} eyebrow="What she gains" title="Less to remember, more peace of mind">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Clock size={24} />, title: "Less to remember", text: "No more guessing at dates or digging through old messages and notes." },
                        { icon: <Sparkles size={24} />, title: "Real peace of mind", text: "Honest, labelled estimates instead of false confidence." },
                        { icon: <Lock size={24} />, title: "Privacy she can trust", text: "Encrypted records that stay fully under her control." },
                        { icon: <Droplets size={24} />, title: "Better daily habits", text: "Small, gentle self-care nudges instead of overwhelming advice." },
                        { icon: <EyeOff size={24} />, title: "No ads", text: "No advertising, and her data is never sold or shared." },
                        { icon: <WifiOff size={24} />, title: "Never stuck offline", text: "Logging works anywhere and syncs automatically once connected." },
                    ]}
                />
            </Section>

            {/* USE CASES */}
            <Section accent={ACCENT} eyebrow="Real-life moments" title="Where HerCare genuinely helps">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        { i: <Briefcase size={22} />, t: "A busy, unpredictable schedule", d: "An advance reminder before the estimated period, so she can carry what she needs instead of being caught off guard." },
                        { i: <Stethoscope size={22} />, t: "A record worth bringing to the doctor", d: "A student logs symptoms for a few months and brings the real record to a check-up instead of recalling from memory." },
                        { i: <Droplets size={22} />, t: "Building a small healthy habit", d: "Someone who struggles to drink enough water sets reminders at times that fit her day." },
                        { i: <Smartphone size={22} />, t: "Switching to a new phone", d: "She signs back into the DBI app and her HerCare history is right there, synced and complete." },
                        { i: <Trash2 size={22} />, t: "Full control of her data", d: "A privacy-conscious user exports her records, or permanently deletes every entry, on her own terms." },
                        { i: <GraduationCap size={22} />, t: "Students and young women", d: "A simple, trustworthy way to understand her own patterns from the start." },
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

            {/* WHY */}
            <Section accent={ACCENT} eyebrow="Why DBI HerCare" title="What sets it apart">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Brain size={24} />, title: "No AI guesswork", text: "Transparent, rule-based logic she can actually make sense of." },
                        { icon: <Stethoscope size={24} />, title: "Reviewed, not random", text: "Every self-care tip is clinically reviewed before it is published." },
                        { icon: <EyeOff size={24} />, title: "Privacy-first by design", text: "Not even the admin team can see her individual data. Only anonymous combined totals exist." },
                        { icon: <LogIn size={24} />, title: "Already in her app", text: "No extra download and no extra account to create." },
                        { icon: <ShieldCheck size={24} />, title: "No hidden data use", text: "Her data is used only to run HerCare, and she can delete it any time." },
                        { icon: <BadgeCheck size={24} />, title: "Honest about its limits", text: "It never claims to diagnose, predict fertility or replace a doctor, which is why she can trust it." },
                    ]}
                />
            </Section>

            {/* PRIVACY + HONESTY */}
            <Section accent={ACCENT} eyebrow="Privacy and honesty" title="Her data is hers, and we are clear about the limits">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Panel title="Your privacy, built in" tone="good">
                        <CheckList
                            tone="good"
                            items={[
                                "Sensitive notes are encrypted",
                                "Nobody, not even the admin team, sees an individual woman's data",
                                "Very small counts are hidden to protect anonymity",
                                "Export a full copy of your data any time",
                                "Permanently delete everything with one confirmed action",
                                "Never sold or shared",
                            ]}
                        />
                    </Panel>
                    <Panel title="What HerCare is, and is not" tone="plain">
                        <CheckList
                            tone="good"
                            items={[
                                "It is a wellness and tracking tool",
                                "It is not a medical diagnosis app",
                                "It is not a fertility or contraception app",
                                "It never predicts ovulation or pregnancy",
                                "Cycle dates are estimates, not guarantees",
                                "See a doctor for concerning symptoms",
                            ]}
                        />
                    </Panel>
                </div>
            </Section>

            <PricingSection appKey="hercare" name="DBI HerCare" accent={ACCENT} />

            {/* FAQ */}
            <Section accent={ACCENT} eyebrow="Questions women ask" title="Frequently asked questions">
                <Faq
                    accent={ACCENT}
                    items={[
                        { q: "Who can use DBI HerCare?", a: "DBI HerCare is for women only. It is made for women and girls, and as per its usage guidelines only women can use it in the app." },
                        { q: "Do I need a new account or app?", a: "No. HerCare lives inside the DBI app. You sign in with the DBI account you already have, with nothing new to download or register." },
                        { q: "What does it cost?", a: "The first month is free, then the monthly price shown on this page is charged automatically. You subscribe and pay only in the DBI app; this website only shows the price. There are no ads in HerCare." },
                        { q: "How does it estimate my next period?", a: "It uses simple, documented rules, not AI. It starts from the cycle length you choose and refines the estimate from the average of your own recent cycles. It is always labelled as an estimate, and you can correct any date." },
                        { q: "Does it predict ovulation or pregnancy?", a: "No. HerCare is a wellness and tracking tool, not a medical, fertility or contraception app. It never predicts ovulation or pregnancy." },
                        { q: "Who can see my data?", a: "Only you. Sensitive notes are encrypted, and not even the admin team can see an individual woman's periods, symptoms or notes. Your data is never sold or shared." },
                        { q: "Does it work without internet?", a: "Yes. It keeps working offline and syncs when you are back online, and your history follows you if you change phones." },
                        { q: "Can I delete my data?", a: "Yes. You can export a full copy any time, or permanently delete everything with one confirmed action from Settings." },
                    ]}
                />
            </Section>

            {/* CTA */}
            <section className="mt-16 scroll-mt-28 sm:mt-24">
                <Wrap>
                    <div className="overflow-hidden rounded-[2rem] p-8 text-center text-white shadow-[0_24px_60px_-24px_rgba(15,42,92,0.5)] sm:p-12" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                        <h2 className="mx-auto max-w-2xl text-2xl font-black leading-tight sm:text-4xl">
                            Turn a monthly stress into <span className="font-serif font-normal italic">something simple and calm.</span>
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-blue-100 sm:text-base">
                            Private and honest about what it can and cannot tell her. Ask our AI anything, or write to the DBI team.
                        </p>
                        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                            <Link href={`/?ask=${encodeURIComponent(ASK)}`} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#0d1d3a] shadow-lg transition-all hover:-translate-y-0.5 active:scale-95">
                                <MessageCircle size={16} /> Ask DBI AI
                            </Link>
                            <a href="mailto:contact@digitalbookofindia.com" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-white/20 active:scale-95">
                                <Mail size={16} /> contact@digitalbookofindia.com
                            </a>
                        </div>
                    </div>
                    <p className="mx-auto mt-5 flex max-w-2xl items-start justify-center gap-2 text-center text-xs font-medium leading-relaxed text-slate-500">
                        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                        DBI HerCare is a wellness and tracking tool, not a medical diagnosis or contraception app. Cycle dates are estimates, not guarantees. Please see a clinician for concerning symptoms.
                    </p>
                    <p className="mt-6 text-center text-sm font-semibold text-slate-600">
                        Also see{" "}
                        <Link href="/rakshak" className="font-bold underline underline-offset-4" style={{ color: ACCENT.main }}>
                            DBI Rakshak
                        </Link>
                        ,{" "}
                        <Link href="/tripkhata" className="font-bold underline underline-offset-4" style={{ color: ACCENT.main }}>
                            DBI TripKhata
                        </Link>{" "}
                        and{" "}
                        <Link href="/yaaddilao" className="font-bold underline underline-offset-4" style={{ color: ACCENT.main }}>
                            DBI YaadDilao
                        </Link>
                    </p>
                </Wrap>
            </section>
        </PageShell>
    );
}
