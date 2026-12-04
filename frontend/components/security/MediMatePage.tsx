"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    Pill,
    CalendarClock,
    ClipboardCheck,
    PackageCheck,
    Users,
    UserCheck,
    LayoutDashboard,
    Lock,
    Download,
    ShieldCheck,
    BellRing,
    History,
    Clock,
    Heart,
    Stethoscope,
    Baby,
    Home,
    Activity,
    MessageCircle,
    Mail,
    Sparkles,
    EyeOff,
    AlertTriangle,
    Ban,
    CheckCheck,
    Smile,
    FileText,
    Hourglass,
    Rocket,
} from "lucide-react";
import { PageShell, Wrap, BackLink, Section, HeroActions, Chips, IconCards, Steps, CheckList, FlowDiagram, Panel, type Accent } from "./parts";
import { StatBand, Persona, CompareTable, Faq } from "./parts2";
import { PriceChip, PricingSection } from "./Pricing";

const ACCENT: Accent = { main: "#2563eb", dark: "#1e3a8a", soft: "#bfdbfe" };
const ASK = "What is DBI MediMate?";

// A phone mock-up drawn in code: today's doses, their status and a low-stock warning.
function PhoneMock() {
    const doses = [
        { t: "8:00 AM", n: "Metformin 500 mg", s: "Taken", c: "bg-emerald-500" },
        { t: "2:00 PM", n: "Vitamin D3", s: "Due now", c: "bg-blue-600" },
        { t: "9:00 PM", n: "Amlodipine 5 mg", s: "Upcoming", c: "bg-slate-400" },
    ];
    return (
        <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-blue-200/70 via-sky-100/60 to-transparent blur-2xl" />
            <div className="mx-auto w-[260px] rounded-[2.4rem] border-[7px] border-[#0d1d3a] bg-white p-3 shadow-[0_30px_60px_-20px_rgba(15,42,92,0.55)] sm:w-[280px]">
                <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-200" />
                <div className="flex items-center justify-between px-1">
                    <div>
                        <p className="text-sm font-black text-[#0d1d3a]">DBI MediMate</p>
                        <p className="text-[10px] font-semibold text-slate-500">Today · Papa&apos;s profile</p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Pill size={16} />
                    </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {[
                        { n: "1", l: "Taken" },
                        { n: "1", l: "Due" },
                        { n: "1", l: "Upcoming" },
                    ].map((x) => (
                        <div key={x.l} className="rounded-xl border border-slate-200 bg-slate-50 py-2">
                            <p className="text-lg font-black text-[#0d1d3a]">{x.n}</p>
                            <p className="text-[9.5px] font-bold text-slate-500">{x.l}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-3 space-y-2">
                    {doses.map((d) => (
                        <div key={d.n} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2">
                            <span className={`h-8 w-1.5 rounded-full ${d.c}`} />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-black text-[#0d1d3a]">{d.n}</p>
                                <p className="text-[9.5px] font-semibold text-slate-500">{d.t}</p>
                            </div>
                            <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold text-white ${d.c}`}>{d.s}</span>
                        </div>
                    ))}
                </div>

                <div className="mt-3 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-2.5">
                    <PackageCheck size={16} className="shrink-0 text-amber-600" />
                    <p className="text-[10.5px] font-bold leading-tight text-amber-800">Amlodipine: about 5 days of stock left. Time to refill.</p>
                </div>
            </div>

            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="absolute -right-1 top-12 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex">
                <ClipboardCheck size={16} className="text-blue-600" />
                <span className="text-[11px] font-bold text-slate-700">Every dose recorded</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 }} className="absolute -left-2 bottom-24 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex">
                <Users size={16} className="text-emerald-600" />
                <span className="text-[11px] font-bold text-slate-700">Family profiles</span>
            </motion.div>
        </div>
    );
}

export default function MediMatePage() {
    return (
        <PageShell>
            {/* HERO */}
            <Wrap>
                <BackLink />
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-blue-700">
                            <Pill size={13} /> Medicine schedule &amp; reminders
                        </span>
                        <h1 className="mt-4 text-4xl font-black leading-[1.12] tracking-tight text-[#0d1d3a] sm:text-5xl lg:text-[52px]">
                            DBI <span className="font-serif font-normal italic" style={{ color: ACCENT.main }}>MediMate</span>
                        </h1>
                        <p className="mt-3 text-2xl font-bold text-[#0d1d3a] sm:text-3xl">Never miss a dose. Never run out.</p>
                        <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600">
                            A simple, private medicine diary for you and your family. Enter the schedule your doctor gave you, and DBI MediMate keeps every dose, your history and your remaining stock in one place.
                        </p>
                        <Chips accent={ACCENT} items={["Family profiles", "Refill alerts", "No AI medical advice"]} />
                        <PriceChip appKey="medimate" accent={ACCENT} />
                        <HeroActions accent={ACCENT} pdf="" askQuery={ASK} />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
                        <PhoneMock />
                    </motion.div>
                </div>
            </Wrap>

            {/* AT A GLANCE */}
            <Section accent={ACCENT} eyebrow="At a glance" title="A personal medicine diary, not a clinical tool" subtitle="It helps you stick to a schedule you have already been given, reliably, privately and without unnecessary complexity." className="mt-14 sm:mt-20">
                <StatBand
                    accent={ACCENT}
                    items={[
                        { big: "1 time", small: "Enter a schedule once" },
                        { big: "3", small: "Dose statuses: Taken, Skipped, Missed" },
                        { big: "Family", small: "Separate profile for each person" },
                        { big: "0", small: "AI medical advice, by design" },
                    ]}
                />
            </Section>

            {/* PROBLEM */}
            <Section accent={ACCENT} eyebrow="Why it matters" title="Most people understand their medicines. They struggle to follow them every day." subtitle="DBI MediMate closes that specific gap.">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Hourglass size={24} />, title: "Forgotten or unconfirmed doses", text: "In a busy day it is easy to forget whether a tablet was taken, and there is no reliable way to check later." },
                        { icon: <FileText size={24} />, title: "No accurate history", text: "When a doctor asks “did you miss any doses this week?”, most people can only guess." },
                        { icon: <Users size={24} />, title: "One person, many schedules", text: "Your own medicines, your child's vitamins and a parent's prescriptions, often tracked only in memory." },
                        { icon: <PackageCheck size={24} />, title: "Running out without warning", text: "Strips and bottles run low silently, leading to last-minute pharmacy runs or a gap in treatment." },
                        { icon: <EyeOff size={24} />, title: "Little privacy", text: "Medicine names on a lock screen, or health data shared or analysed without clear consent." },
                        { icon: <Ban size={24} />, title: "Apps that overstep", text: "Many apps act as AI health advisors, blurring the line between a reminder and medical advice." },
                    ]}
                />
            </Section>

            {/* PERSONA */}
            <Section accent={ACCENT} eyebrow="Who it is for" title="Built for people who look after their family's health" subtitle="Meet Rahul. He lives in a different city from his parents and worries about their medicines.">
                <Persona
                    accent={ACCENT}
                    initial="R"
                    name="Rahul"
                    role="Adult son · Parents in another city · Also manages his own medicine"
                    quote="I call every evening to ask, did you take your medicine? I just want to see it, without nagging them."
                    goal="Make sure his parents' medicines are taken on time and never run out."
                    frustration="Relying on a phone call and hoping the answer is accurate."
                    need="A separate profile for each parent, with permission-based access to check the real record."
                />
            </Section>

            {/* COMPARE */}
            <Section accent={ACCENT} eyebrow="The DBI MediMate way" title="From a mental burden to a simple daily habit">
                <CompareTable
                    accent={ACCENT}
                    columns={["Relying on memory", "DBI MediMate"]}
                    rows={[
                        ["Remembering the schedule", "Recalculated in your head", "Entered once, used for every reminder"],
                        ["Did I take it?", "Guesswork", "A clear status for every dose"],
                        ["Doctor asks about missed doses", "A guess", "A dated, filterable history"],
                        ["Running out of stock", "A surprise", "Refill alert before it runs out"],
                        ["Family medicines", "Mixed up or forgotten", "Separate, organised profiles"],
                        ["Medical advice", "Apps that overstep", "Never. It only records what you and your doctor decided"],
                    ]}
                />
            </Section>

            {/* FEATURES */}
            <Section accent={ACCENT} eyebrow="What you get" title="Everything a household needs to manage a medicine routine">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <CalendarClock size={24} />, title: "Smart schedule manager", text: "Add a medicine exactly as prescribed: name, strength, form, times, days, start and end date. Edit, pause or archive any time." },
                        { icon: <ClipboardCheck size={24} />, title: "Reliable dose tracking", text: "Every dose is Taken, Skipped or Missed. A mistake can be corrected with a reason, and the original is kept." },
                        { icon: <BellRing size={24} />, title: "Dose reminders and alerts", text: "A notification at every scheduled dose time, and a refill alert before you run out. Medicine names can stay hidden on the lock screen." },
                        { icon: <PackageCheck size={24} />, title: "Automatic stock and refill alerts", text: "Confirming a dose reduces the remaining count. A low-stock level you choose triggers a refill alert." },
                        { icon: <Users size={24} />, title: "Family profiles", text: "A separate profile for a parent, child or dependent, each with their own medicines and history." },
                        { icon: <UserCheck size={24} />, title: "Caregiver sharing", text: "Invite a trusted person and choose view-only or manage access. It is never automatic, and can be withdrawn." },
                        { icon: <LayoutDashboard size={24} />, title: "Daily dashboard", text: "See what is upcoming, taken, skipped or pending today, plus low-stock warnings, in seconds." },
                        { icon: <History size={24} />, title: "Dose history and reports", text: "A complete, filterable, date-wise log of every dose ever recorded." },
                        { icon: <Lock size={24} />, title: "Privacy-first settings", text: "Hide medicine names on the lock screen, choose notifications, language and 12 or 24-hour time." },
                        { icon: <Download size={24} />, title: "Export or delete your data", text: "Take a full copy of your data, or permanently delete your account and every record." },
                    ]}
                />
            </Section>

            {/* HOW IT WORKS */}
            <Section accent={ACCENT} eyebrow="How it works" title="A few minutes to set up, seconds a day">
                <Steps
                    accent={ACCENT}
                    items={[
                        { title: "Create your account", text: "Sign up securely and read a short note on how reminders, privacy and data are handled." },
                        { title: "Add a medicine from your prescription", text: "Enter the name, strength and form exactly as your doctor or pharmacist wrote it." },
                        { title: "Set the schedule", text: "Choose the times, days, start date and optional end date that match your instructions." },
                        { title: "Get a reminder at each dose", text: "MediMate sends a notification when a dose is due, so nothing depends on memory alone." },
                        { title: "Confirm Taken or Skipped", text: "One tap updates your history. A mistake can be corrected afterwards." },
                        { title: "Stock and history update", text: "Your remaining supply and dose history stay current without extra steps." },
                        { title: "Get a refill alert", text: "Based on the low-stock level you set, with enough notice to plan a pharmacy visit." },
                        { title: "Add family or invite a caregiver", text: "Extend the same organised tracking to a parent or child, with permission-based access." },
                    ]}
                />
            </Section>

            {/* DOSE FLOW */}
            <Section accent={ACCENT} eyebrow="Every dose, on record" title="An honest record you can rely on" subtitle="Each scheduled dose has a clear status, and nothing is silently overwritten.">
                <FlowDiagram
                    accent={ACCENT}
                    nodes={[
                        { icon: <CalendarClock size={26} />, title: "Schedule", text: "Entered once, exactly as prescribed." },
                        { icon: <BellRing size={26} />, title: "Dose is due", text: "A prompt at each scheduled time." },
                        { icon: <CheckCheck size={26} />, title: "You confirm", text: "Taken, Skipped, or left unconfirmed." },
                        { icon: <PackageCheck size={26} />, title: "Stock updates", text: "Remaining supply counts down, with a refill alert." },
                    ]}
                />
                <div className="mx-auto mt-5 grid max-w-3xl grid-cols-3 gap-3">
                    {[
                        { s: "TAKEN", c: "bg-emerald-500" },
                        { s: "SKIPPED", c: "bg-amber-500" },
                        { s: "MISSED / UNCONFIRMED", c: "bg-slate-500" },
                    ].map((x) => (
                        <div key={x.s} className="rounded-2xl border border-slate-200/80 bg-white p-3 text-center shadow-sm">
                            <span className={`inline-block rounded-full px-3 py-1 text-[10.5px] font-bold text-white ${x.c}`}>{x.s}</span>
                        </div>
                    ))}
                </div>
                <p className="mx-auto mt-4 max-w-3xl text-center text-xs font-medium text-slate-500">
                    &ldquo;Missed / Unconfirmed&rdquo; is inferred from the schedule and the absence of confirmation. It is not proof that a dose was or was not taken.
                </p>
            </Section>

            {/* BENEFITS */}
            <Section accent={ACCENT} eyebrow="Your benefits" title="What using it actually changes">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <CheckCheck size={24} />, title: "Never lose track of a dose", text: "Every dose has a clear, confirmable status, so you do not rely on memory." },
                        { icon: <Heart size={24} />, title: "Peace of mind for caregivers", text: "Check the real record instead of asking “did you take it?” and hoping." },
                        { icon: <Home size={24} />, title: "One home for the whole family", text: "Every person's routine lives in one clearly separated place." },
                        { icon: <Stethoscope size={24} />, title: "A ready answer for the doctor", text: "An accurate, dated adherence history instead of a guess." },
                        { icon: <PackageCheck size={24} />, title: "Fewer pharmacy emergencies", text: "Refill alerts based on confirmed usage make stock-outs a rare surprise." },
                        { icon: <Smile size={24} />, title: "A judgement-free tool", text: "It never lectures you about missed doses. It simply records and helps you stay on track." },
                    ]}
                />
            </Section>

            {/* USE CASES */}
            <Section accent={ACCENT} eyebrow="Real-life moments" title="Where DBI MediMate fits into family life">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        { i: <Activity size={22} />, t: "A personal daily routine", d: "Managing blood pressure or diabetes medicine: confirm each dose, keep a record and get a refill alert in good time." },
                        { i: <UserCheck size={22} />, t: "Elderly parents, from a distance", d: "Set up a profile for a parent, get caregiver permission, and check whether today's doses were confirmed." },
                        { i: <Baby size={22} />, t: "Children's medicines and vitamins", d: "A separate profile for each child, tracking antibiotic courses or daily vitamins on their own schedule." },
                        { i: <Stethoscope size={22} />, t: "A short course after surgery", d: "A fixed start and end date, and reminders stop automatically once the course ends." },
                        { i: <Users size={22} />, t: "A multi-generational household", d: "Grandparents', parents' and children's medicines organised and separated under one account." },
                        { i: <Clock size={22} />, t: "Before a doctor visit", d: "Open the dose history and answer “did you miss any doses?” with facts." },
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
            <Section accent={ACCENT} eyebrow="Why DBI MediMate" title="What sets it apart">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Stethoscope size={24} />, title: "Built around your doctor's instructions", text: "No AI guesses. It reflects exactly what you and your clinician have already decided." },
                        { icon: <UserCheck size={24} />, title: "Family-first, with real consent", text: "Caregiver access is permission-based and reversible, never a shared login." },
                        { icon: <Lock size={24} />, title: "Privacy designed in", text: "Lock-screen privacy, export and permanent deletion are core features." },
                        { icon: <ShieldCheck size={24} />, title: "Secure accounts", text: "Encrypted passwords, sessions that expire and slowed-down repeated login attempts." },
                        { icon: <Sparkles size={24} />, title: "Deliberately simple", text: "It does one job well: scheduling, tracking and reminding." },
                        { icon: <Pill size={24} />, title: "An everyday utility", text: "Built as a simple everyday tool for individuals and families, not a clinical product." },
                    ]}
                />
            </Section>

            {/* PRIVACY + SAFETY */}
            <Section accent={ACCENT} eyebrow="Privacy and safety" title="It supports your medical care. It never replaces it.">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Panel title="Your data stays your own" tone="good">
                        <CheckList
                            tone="good"
                            items={[
                                "Nothing is used for advertising",
                                "Nothing is shared without consent",
                                "Hide medicine names on the lock screen",
                                "Export a full copy of your data",
                                "Permanently delete your account and all records",
                                "Caregiver access can be reviewed or withdrawn",
                            ]}
                        />
                    </Panel>
                    <Panel title="What MediMate never does" tone="bad">
                        <CheckList
                            tone="bad"
                            items={[
                                "Diagnose a condition",
                                "Calculate or suggest a dosage",
                                "Recommend changes to a treatment",
                                "Advise doubling a dose after a missed one",
                                "Advise stopping a medicine early or switching medicines",
                                "Use AI for medical suggestions, now or later",
                            ]}
                        />
                    </Panel>
                </div>
                <p className="mx-auto mt-5 max-w-3xl text-center text-sm font-semibold text-slate-600">
                    If you are ever unsure about a dose, a side effect or a change in treatment, contact your doctor or pharmacist directly. Stock and refill figures are estimates based on the doses you confirm.
                </p>
            </Section>

            {/* AUDIENCE */}
            <Section accent={ACCENT} eyebrow="Who it is built for" title="Personal and family use">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Panel title="Built for" tone="good">
                        <CheckList
                            tone="good"
                            items={[
                                "People on daily or long-term medication",
                                "Parents and caregivers",
                                "Adult children caring for elderly parents",
                                "Joint and multi-generational families",
                                "Anyone on a short-term treatment course",
                                "Privacy-conscious users",
                            ]}
                        />
                    </Panel>
                    <Panel title="Not built for" tone="plain">
                        <CheckList
                            tone="bad"
                            items={[
                                "Hospitals or clinics",
                                "Pharmacies",
                                "Clinical decision-making",
                                "A replacement for health-record or prescribing software",
                            ]}
                        />
                    </Panel>
                </div>
            </Section>

            {/* STATUS */}
            <Section accent={ACCENT} eyebrow="An honest look" title="Where DBI MediMate is today">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    {[
                        { h: "Built and working", c: "bg-emerald-500", i: <CheckCheck size={16} />, items: ["Secure sign-up and login", "Medicine and schedule engine", "Dose reminder notifications", "Refill alerts", "Dose tracking and correction history", "Stock deduction and refill estimate", "Family profiles and caregiver sharing", "Dashboard and dose history", "Privacy settings, export and deletion"] },
                        { h: "In progress", c: "bg-amber-500", i: <Rocket size={16} />, items: ["The full user-facing app screens are being finalised"] },
                        { h: "Planned", c: "bg-blue-600", i: <BellRing size={16} />, items: ["Native Android and iOS apps (not confirmed)", "Pricing: see the price above"] },
                    ].map((col) => (
                        <div key={col.h} className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold text-white ${col.c}`}>
                                {col.i} {col.h}
                            </span>
                            <div className="mt-4">
                                <CheckList tone="good" items={col.items} />
                            </div>
                        </div>
                    ))}
                </div>
                <p className="mx-auto mt-5 max-w-3xl text-center text-sm font-semibold text-slate-600">
                    We say plainly what is ready and what is not, so you always know what to expect.
                </p>
            </Section>

            <PricingSection appKey="medimate" name="DBI MediMate" accent={ACCENT} />

            {/* FAQ */}
            <Section accent={ACCENT} eyebrow="Questions people ask" title="Frequently asked questions">
                <Faq
                    accent={ACCENT}
                    items={[
                        { q: "What is DBI MediMate?", a: "A simple, private medicine diary for you and your family. You enter the schedule your doctor or pharmacist gave you, and it tracks every dose, your history and your remaining stock." },
                        { q: "Does it tell me which medicine or dose to take?", a: "No. DBI MediMate never prescribes, calculates dosage, diagnoses or suggests treatment changes. It only reminds you and records what you and your doctor already decided." },
                        { q: "Can I manage my parents' or children's medicines?", a: "Yes. Create a separate profile for each family member, with their own medicines and history. You can also invite a trusted caregiver and choose whether they can only view or also manage the schedule." },
                        { q: "How do refill alerts work?", a: "Enter your current quantity once. Confirming a dose as Taken reduces the count, and a low-stock level you choose raises a refill alert before you run out. These are estimates based on the doses you confirm." },
                        { q: "What if I mark a dose by mistake?", a: "You can correct it with a reason. The original entry stays in a correction history, so the record stays honest." },
                        { q: "Is my health data private?", a: "Yes. There is no advertising, nothing is shared without consent, and you can hide medicine names on the lock screen, export your data, or permanently delete it." },
                        { q: "What should I do if I miss a dose?", a: "DBI MediMate does not give medical advice, so it never tells you to double a dose or stop a medicine. Please ask your doctor or pharmacist what to do." },
                        { q: "Is it available now? What does it cost?", a: "The core features are built, including dose reminders and refill alerts, and the full app screens are being finalised. The first month is free, then the monthly price shown on this page is charged automatically. You subscribe and pay only in the DBI app." },
                    ]}
                />
            </Section>

            {/* CTA */}
            <section className="mt-16 scroll-mt-28 sm:mt-24">
                <Wrap>
                    <div className="overflow-hidden rounded-[2rem] p-8 text-center text-white shadow-[0_24px_60px_-24px_rgba(15,42,92,0.5)] sm:p-12" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                        <h2 className="mx-auto max-w-2xl text-2xl font-black leading-tight sm:text-4xl">
                            One small task off your plate: <span className="font-serif font-normal italic">remembering your medicines.</span>
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-blue-100 sm:text-base">
                            Private, organised and honest. Ask our AI anything, or write to the DBI team for updates.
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
                        DBI MediMate is a schedule and reminder tool only. It is not a medical device and does not diagnose, calculate dosages or recommend treatment changes. Always follow your clinician&apos;s or pharmacist&apos;s instructions.
                    </p>
                    <p className="mt-6 text-center text-sm font-semibold text-slate-600">
                        Also see{" "}
                        <Link href="/hercare" className="font-bold underline underline-offset-4" style={{ color: ACCENT.main }}>
                            DBI HerCare
                        </Link>
                        ,{" "}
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
