"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    BellRing,
    Mic,
    Keyboard,
    Languages,
    CheckCheck,
    HelpCircle,
    Repeat,
    Clock,
    AlarmClockOff,
    CalendarDays,
    ListChecks,
    WifiOff,
    Smartphone,
    Lock,
    UserX,
    MicOff,
    Download,
    Eye,
    Accessibility,
    Pill,
    Receipt,
    Phone,
    GraduationCap,
    Briefcase,
    Users,
    Home,
    Moon,
    Tag,
    MessageCircle,
    Mail,
    Sparkles,
    ShieldCheck,
    Timer,
    Bell,
} from "lucide-react";
import { PageShell, Wrap, BackLink, Section, HeroActions, Chips, IconCards, Steps, CheckList, FlowDiagram, Panel, type Accent } from "./parts";
import { StatBand, Persona, CompareTable, Faq } from "./parts2";
import { PriceChip, PricingSection } from "./Pricing";

const ACCENT: Accent = { main: "#2563eb", dark: "#1e3a8a", soft: "#bfdbfe" };
const ASK = "What is DBI YaadDilao?";

// A phone mock-up drawn in code: a spoken reminder turned into a confirmed, scheduled one.
function PhoneMock() {
    return (
        <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-blue-200/70 via-sky-100/60 to-transparent blur-2xl" />
            <div className="mx-auto w-[260px] rounded-[2.4rem] border-[7px] border-[#0d1d3a] bg-white p-3 shadow-[0_30px_60px_-20px_rgba(15,42,92,0.55)] sm:w-[280px]">
                <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-200" />
                <div className="flex items-center justify-between px-1">
                    <p className="text-sm font-black text-[#0d1d3a]">DBI YaadDilao</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <WifiOff size={10} /> Works offline
                    </span>
                </div>

                <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">You said</p>
                    <p className="mt-1 text-[13px] font-bold leading-snug text-[#0d1d3a]">&ldquo;Kal 9 baje meeting, 5 minute pehle&rdquo;</p>
                </div>

                <div className="mt-3 space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Confirm reminder</p>
                    <div className="flex items-center gap-2 text-[11.5px] font-bold text-[#0d1d3a]">
                        <CalendarDays size={14} className="text-blue-600" /> Meeting
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                        <Clock size={14} className="text-blue-600" /> Tomorrow, 9:00 AM
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                        <Bell size={14} className="text-blue-600" /> Alert 5 minutes before
                    </div>
                    <div className="mt-1 rounded-xl py-2 text-center text-xs font-black text-white" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                        Save reminder
                    </div>
                </div>

                <div className="relative mt-5 flex items-center justify-center">
                    <span className="absolute h-20 w-20 animate-ping rounded-full bg-blue-500/15" />
                    <span className="relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                        <Mic size={24} />
                    </span>
                </div>
                <p className="mt-2 text-center text-[10.5px] font-semibold text-slate-500">Tap and speak, or just type</p>
            </div>

            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="absolute -right-1 top-12 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex">
                <Languages size={16} className="text-blue-600" />
                <span className="text-[11px] font-bold text-slate-700">Hindi · Hinglish · English</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 }} className="absolute -left-2 bottom-24 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex">
                <UserX size={16} className="text-emerald-600" />
                <span className="text-[11px] font-bold text-slate-700">No sign-up</span>
            </motion.div>
        </div>
    );
}

export default function YaadDilaoPage() {
    return (
        <PageShell>
            {/* HERO */}
            <Wrap>
                <BackLink />
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-blue-700">
                            <BellRing size={13} /> Voice &amp; text reminders
                        </span>
                        <h1 className="mt-4 text-4xl font-black leading-[1.12] tracking-tight text-[#0d1d3a] sm:text-5xl lg:text-[52px]">
                            DBI <span className="font-serif font-normal italic" style={{ color: ACCENT.main }}>YaadDilao</span>
                        </h1>
                        <p className="mt-3 text-2xl font-bold text-[#0d1d3a] sm:text-3xl">Say it. Save it. Get reminded.</p>
                        <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600">
                            A reminder app that listens the way you speak. Say or type it in Hindi, Hinglish or English, and DBI YaadDilao works out the date, the time and how early to alert you.
                        </p>
                        <Chips accent={ACCENT} items={["No sign-up", "Works offline", "Hindi, Hinglish, English"]} />
                        <PriceChip appKey="yaaddilao" accent={ACCENT} />
                        <HeroActions accent={ACCENT} pdf="" askQuery={ASK} />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
                        <PhoneMock />
                    </motion.div>
                </div>
            </Wrap>

            {/* AT A GLANCE */}
            <Section accent={ACCENT} eyebrow="At a glance" title="A reminder app that listens the way you speak" subtitle={"No form to fill, no rigid syntax. Something as natural as \"Kal 9 baje meeting, 5 minute pehle\" is enough."} className="mt-14 sm:mt-20">
                <StatBand
                    accent={ACCENT}
                    items={[
                        { big: "3", small: "Languages: Hindi, Hinglish, English" },
                        { big: "0", small: "Sign-up or account needed" },
                        { big: "Offline", small: "Saved on your device first" },
                        { big: "Voice", small: "Or type, your choice" },
                    ]}
                />
            </Section>

            {/* PROBLEM */}
            <Section accent={ACCENT} eyebrow="Why it matters" title="Reminder apps were built for typing in English, not for how India talks" subtitle="People forget appointments, bills and calls not because they are careless, but because the tools get in the way.">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Keyboard size={24} />, title: "Typing takes too long", text: "Opening an app, a title field, a calendar grid and a time picker is a lot of effort for a two-second thought." },
                        { icon: <Languages size={24} />, title: "English-only apps leave people out", text: "Many of us think and speak in Hindi or Hinglish. Formal English commands feel slow and unnatural." },
                        { icon: <Bell size={24} />, title: "One alert is often too late", text: "An alert at the exact moment of an event is frequently too late to prepare." },
                        { icon: <HelpCircle size={24} />, title: "Apps quietly guess", text: "When a request is unclear, many apps pick a time on their own, and the reminder fires at the wrong moment." },
                        { icon: <UserX size={24} />, title: "Sign-up is a barrier", text: "An account, a verified email or phone and data terms are too much just to save a note to yourself." },
                        { icon: <Lock size={24} />, title: "Privacy worries", text: "People are uneasy about apps that record their voice, track habits or sell data." },
                    ]}
                />
            </Section>

            {/* PERSONA */}
            <Section accent={ACCENT} eyebrow="Who it is for" title="Made for everyday life, in your own language" subtitle="Meet Neha. She juggles meetings, her parents' medicines and the monthly bills.">
                <Persona
                    accent={ACCENT}
                    initial="N"
                    name="Neha"
                    role="Working professional · Speaks Hinglish · Always on the move"
                    quote="Mujhe app mein date, time, sab bharna nahi hai. Bas bol doon aur yaad aa jaye."
                    goal="Capture a reminder in the time it takes to say it, without breaking her flow."
                    frustration="Typing and tapping through pickers, and apps that guess a wrong time."
                    need="Speak or type naturally, see what the app understood, and get reminded at the right time, even offline."
                />
            </Section>

            {/* COMPARE */}
            <Section accent={ACCENT} eyebrow="The DBI YaadDilao way" title="One sentence replaces a form">
                <CompareTable
                    accent={ACCENT}
                    columns={["Typical reminder apps", "DBI YaadDilao"]}
                    rows={[
                        ["Creating a reminder", "Title, date picker, time picker", "One spoken or typed sentence"],
                        ["Language", "Formal English", "Hindi, Hinglish and English, even mixed"],
                        ["Unclear request", "Silently picks a time", "Asks you to confirm"],
                        ["Alerts", "One alert at the event time", "Multiple advance alerts"],
                        ["Getting started", "Account and verification", "Start as a guest in seconds"],
                        ["Your voice", "May be recorded", "Never recorded or stored"],
                    ]}
                />
            </Section>

            {/* FEATURES */}
            <Section accent={ACCENT} eyebrow="What you get" title="Everything you need to remember what matters">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Mic size={24} />, title: "One-tap voice capture", text: "Tap the mic and say it like you would tell a friend. Your words appear as text to review." },
                        { icon: <Keyboard size={24} />, title: "Typing always works", text: "In a quiet room or a noisy street, the text box understands the same natural language." },
                        { icon: <Languages size={24} />, title: "Hindi, Hinglish, English", text: "Mixed sentences, Devanagari numbers and small misspellings like “5 min phle” all work." },
                        { icon: <CheckCheck size={24} />, title: "Review before saving", text: "See the title, date, time, time zone, repeat rule and alerts before anything is saved." },
                        { icon: <HelpCircle size={24} />, title: "Asks, never guesses", text: "If the time is missing or has passed, it asks you to clarify instead of picking one." },
                        { icon: <Bell size={24} />, title: "Multiple advance alerts", text: "For example one day before and again 10 minutes before, in one sentence." },
                        { icon: <Repeat size={24} />, title: "Recurring reminders", text: "Daily, weekly, monthly or yearly, with weekdays and custom intervals. Month-end dates are handled." },
                        { icon: <AlarmClockOff size={24} />, title: "Snooze, reschedule, edit", text: "Plans change. Snooze, move, edit or duplicate a reminder in a tap, or just say it." },
                        { icon: <ListChecks size={24} />, title: "Done, dismiss, delete with undo", text: "Mistakes are never permanent, because every delete comes with an undo." },
                    ]}
                />
            </Section>

            {/* HOW IT WORKS */}
            <Section accent={ACCENT} eyebrow="How it works" title="From a thought to a scheduled reminder in seconds">
                <Steps
                    accent={ACCENT}
                    items={[
                        { title: "Open the app, no sign-up", text: "Choose your language, read the short note on why it needs the mic and notifications, and tap “Start as guest”." },
                        { title: "Say it or type it", text: "Tap the microphone, or type, for example “Friday 3 PM dentist, 15 minutes pehle”." },
                        { title: "Review what it understood", text: "See the title, resolved date and time, alerts and repeat rule. If something is unclear, it asks you directly." },
                        { title: "Save it", text: "One tap saves the reminder and schedules its alerts. It appears on your Today or Upcoming screen." },
                        { title: "Get reminded, your way", text: "Alerted in-app, and once notifications are on, even when the app is closed, respecting your quiet hours." },
                        { title: "Act on it", text: "Mark it done, snooze it or reschedule it, from the notification or inside the app." },
                    ]}
                />
                <p className="mx-auto mt-5 max-w-3xl text-center text-sm font-semibold text-slate-600">
                    Changed your mind? Just say &ldquo;Meeting 4 baje kar do&rdquo;. If more than one reminder matches, it asks which one you mean.
                </p>
            </Section>

            {/* EXAMPLES */}
            <Section accent={ACCENT} eyebrow="Try saying" title="What you say, and what happens" subtitle="A few everyday moments where saying it out loud is faster than typing it in.">
                <div className="mx-auto max-w-4xl space-y-3">
                    {[
                        { s: "5 minute baad call yaad dilana", r: "A reminder is created 5 minutes from now." },
                        { s: "Kal 9 baje meeting, 5 minute pehle", r: "Scheduled for 9 AM tomorrow, with an alert 5 minutes before." },
                        { s: "Friday 3 PM dentist, 15 minutes pehle", r: "Saved as “Dentist”, with an alert at 2:45 PM on Friday." },
                        { s: "Har Monday 10 baje gym", r: "A recurring reminder for every Monday at 10 AM." },
                        { s: "Ek din aur 10 minute pehle", r: "A second advance alert is added to the reminder." },
                        { s: "Kal meeting yaad dilana", r: "The app asks you for a time instead of guessing one." },
                    ].map((x, i) => (
                        <motion.div key={x.s} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:grid-cols-5 sm:items-center sm:gap-4">
                            <div className="flex items-center gap-2 sm:col-span-2">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                    <Mic size={15} />
                                </span>
                                <p className="text-sm font-black text-[#0d1d3a]">&ldquo;{x.s}&rdquo;</p>
                            </div>
                            <p className="text-sm font-medium leading-relaxed text-slate-600 sm:col-span-3">{x.r}</p>
                        </motion.div>
                    ))}
                </div>
            </Section>

            {/* ORGANISATION */}
            <Section accent={ACCENT} eyebrow="Stay organised" title="Always know exactly where you stand" subtitle="Clear screens for what is due today, what is coming up, what you missed and what you finished.">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {[
                        { t: "Today", c: "bg-blue-600" },
                        { t: "Upcoming", c: "bg-sky-500" },
                        { t: "Overdue", c: "bg-red-500" },
                        { t: "Completed", c: "bg-emerald-500" },
                        { t: "Recurring", c: "bg-indigo-600" },
                    ].map((x) => (
                        <div key={x.t} className="rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-sm">
                            <span className={`inline-block rounded-full px-3.5 py-1 text-[11px] font-bold text-white ${x.c}`}>{x.t}</span>
                        </div>
                    ))}
                </div>
                <div className="mt-5">
                    <IconCards
                        cols={3}
                        accent={ACCENT}
                        items={[
                            { icon: <Tag size={24} />, title: "Categories, priority and notes", text: "Work, Personal, Health, Bills, General or Other, with a priority and free-text notes." },
                            { icon: <CalendarDays size={24} />, title: "List or calendar view", text: "See upcoming reminders as a list or on a calendar, and search or filter instantly." },
                            { icon: <Moon size={24} />, title: "Quiet hours and sounds", text: "Keep alerts silent during a quiet period and pick the sound and vibration you like." },
                        ]}
                    />
                </div>
            </Section>

            {/* ALERTS FLOW */}
            <Section accent={ACCENT} eyebrow="Alerts that reach you" title="Reminded even when the app is closed" subtitle="Once notifications are turned on, DBI YaadDilao alerts you through your browser's push service, with Done and Snooze buttons right in the notification.">
                <FlowDiagram
                    accent={ACCENT}
                    nodes={[
                        { icon: <Mic size={26} />, title: "Say or type it", text: "In your own words and language." },
                        { icon: <CheckCheck size={26} />, title: "Confirm", text: "Review the date, time and alerts." },
                        { icon: <BellRing size={26} />, title: "Get alerted", text: "In-app, and by push when the app is closed." },
                        { icon: <Timer size={26} />, title: "Done or snooze", text: "Act on it from the notification itself." },
                    ]}
                />
                <p className="mx-auto mt-5 max-w-3xl text-center text-xs font-medium leading-relaxed text-slate-500">
                    Being upfront: delivery can depend on your device&apos;s permissions, battery-saving settings, silent or Do-Not-Disturb modes, and whether the device is on. The app always shows you clearly if a reminder was missed.
                </p>
            </Section>

            {/* OFFLINE + INSTALL */}
            <Section accent={ACCENT} eyebrow="Works everywhere" title="Works offline, installs like an app">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Panel title="Offline-first by design" tone="good">
                        <CheckList
                            tone="good"
                            items={[
                                "Reminders are created, edited and viewed from your own device first",
                                "Works the same on a train, a flight or with no signal",
                                "Background sync catches up when you are back online",
                                "A weak connection never gets in the way",
                            ]}
                        />
                    </Panel>
                    <Panel title="Installable, no app store needed" tone="good">
                        <CheckList
                            tone="good"
                            items={[
                                "Add it to your home screen or desktop with its own icon",
                                "Opens full screen like a regular app",
                                "Works on Android, iOS and desktop browsers",
                                "No app-store download needed",
                            ]}
                        />
                    </Panel>
                </div>
            </Section>

            {/* BENEFITS */}
            <Section accent={ACCENT} eyebrow="Your benefits" title="What you actually get from using it">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Clock size={24} />, title: "Save time every day", text: "A reminder that took 30 seconds of tapping now takes one sentence." },
                        { icon: <Sparkles size={24} />, title: "Stop missing what matters", text: "Advance alerts, recurring reminders and an honest Overdue view mean fewer forgotten bills and calls." },
                        { icon: <Languages size={24} />, title: "Speak the way you think", text: "No translating into app language. Hindi, Hinglish or English all work." },
                        { icon: <ShieldCheck size={24} />, title: "Peace of mind", text: "No account, no stored audio, no ads, and full control to export or delete your data." },
                        { icon: <WifiOff size={24} />, title: "Covered even offline", text: "A basement, a lift or a journey does not stop you from adding or checking a reminder." },
                        { icon: <UserX size={24} />, title: "Start in seconds", text: "No sign-up and no setup, so your first reminder can be saved within seconds." },
                    ]}
                />
            </Section>

            {/* USE CASES */}
            <Section accent={ACCENT} eyebrow="Real-life moments" title="Where DBI YaadDilao fits into your day">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        { i: <Pill size={22} />, t: "Medicine times", d: "Daily doses for you or your parents, set once and repeated." },
                        { i: <Receipt size={22} />, t: "Bill due dates", d: "Advance alerts so a bill is paid before it is late." },
                        { i: <Phone size={22} />, t: "Calls and family", d: "“5 minute baad call yaad dilana”, and birthdays you should never miss." },
                        { i: <Briefcase size={22} />, t: "Meetings and appointments", d: "Walk into every meeting on time and prepared." },
                        { i: <GraduationCap size={22} />, t: "Study and deadlines", d: "Assignment deadlines, class timings and exam dates." },
                        { i: <Home size={22} />, t: "Errands and routines", d: "Household tasks, prayer or routine timings and the weekly gym." },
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
            <Section accent={ACCENT} eyebrow="Who it is built for" title="Anyone who thinks and speaks in Hindi, Hinglish or English">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Briefcase size={24} />, title: "Busy professionals", text: "Capture a reminder in the time it takes to say it, without breaking your flow." },
                        { icon: <GraduationCap size={24} />, title: "Students", text: "Deadlines, class timings and exam dates, set quickly in the language you like." },
                        { icon: <Users size={24} />, title: "Families and homemakers", text: "Medicine times, bill dates, school events and household tasks, with simple spoken reminders." },
                        { icon: <Languages size={24} />, title: "Hindi and Hinglish speakers", text: "Anyone more comfortable in Hindi or Hinglish than formal English, including the diaspora." },
                        { icon: <Lock size={24} />, title: "Privacy-conscious users", text: "A useful daily tool without an account, stored audio or ads." },
                        { icon: <Accessibility size={24} />, title: "New to voice apps", text: "Accessible design and a text fallback suit people who find typing hard or are trying voice for the first time." },
                    ]}
                />
                <p className="mx-auto mt-5 max-w-3xl text-center text-xs font-medium text-slate-500">
                    DBI YaadDilao is a personal, individual-use product. Business, team and enterprise features are not part of it today.
                </p>
            </Section>

            {/* PRIVACY */}
            <Section accent={ACCENT} eyebrow="Privacy and trust" title="Privacy, built in from day one">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <UserX size={24} />, title: "No account, no personal details", text: "You are never asked for your name, email or phone number to use the core app." },
                        { icon: <MicOff size={24} />, title: "Your voice is never stored", text: "Your browser converts speech to text. DBI YaadDilao receives only the text, never audio." },
                        { icon: <Eye size={24} />, title: "No ads, no tracking", text: "There is no advertising, and what your reminders say is never used for analytics." },
                        { icon: <Download size={24} />, title: "You own your data", text: "Export everything as a backup file, or permanently delete all your data in one action." },
                        { icon: <ShieldCheck size={24} />, title: "Clear permissions", text: "It explains why it needs the mic or notifications and asks only when needed." },
                        { icon: <Accessibility size={24} />, title: "Accessible by design", text: "Screen-reader labels, strong contrast, large touch targets and reduced-motion support." },
                    ]}
                />
            </Section>

            {/* AVAILABILITY */}
            <Section accent={ACCENT} eyebrow="An honest look" title="Available today, and what is coming next">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                        <span className="inline-block rounded-full bg-emerald-500 px-3.5 py-1 text-xs font-bold text-white">Available now</span>
                        <div className="mt-4">
                            <CheckList
                                tone="good"
                                items={[
                                    "Voice and text reminders in Hindi, Hinglish and English",
                                    "Confirmation screen and clarifying questions",
                                    "Multiple advance alerts, recurrence, snooze and reschedule",
                                    "Offline-first, works without an account",
                                    "In-app alerts, quiet hours, sound and vibration",
                                    "Push alerts while the app is closed (installable web app)",
                                    "Today, Upcoming, Overdue, Completed and Recurring views, search, categories and export",
                                ]}
                            />
                        </div>
                    </div>
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                        <span className="inline-block rounded-full bg-amber-500 px-3.5 py-1 text-xs font-bold text-white">Coming soon</span>
                        <div className="mt-4">
                            <CheckList
                                tone="good"
                                items={[
                                    "User accounts and sign-in",
                                    "Multi-device cloud backup and sync",
                                    "Calendar integration and shared reminders between people",
                                    "A native Android and iOS app-store listing",
                                ]}
                            />
                        </div>
                    </div>
                </div>
                <p className="mx-auto mt-5 max-w-3xl text-center text-sm font-semibold text-slate-600">
                    Today, DBI YaadDilao works entirely without an account and is a personal, single-user tool.
                </p>
            </Section>

            <PricingSection appKey="yaaddilao" name="DBI YaadDilao" accent={ACCENT} />

            {/* FAQ */}
            <Section accent={ACCENT} eyebrow="Questions people ask" title="Frequently asked questions">
                <Faq
                    accent={ACCENT}
                    items={[
                        { q: "What does YaadDilao mean?", a: "“YaadDilao” means “remind me” in Hindi. You say or type what you want to remember, and DBI YaadDilao reminds you at the right time." },
                        { q: "Do I need to create an account?", a: "No. You start as a guest in seconds, with no name, email or phone number. Accounts and sign-in are planned for the future." },
                        { q: "Which languages does it understand?", a: "Hindi (including Devanagari script), Hinglish and English, even mixed in one sentence. Small misspellings like “5 min phle” are understood too." },
                        { q: "What if I do not say a time?", a: "It asks you. DBI YaadDilao never silently guesses a date or time, and you see the resolved details before anything is saved." },
                        { q: "Will I be reminded if the app is closed?", a: "Yes, once notifications are turned on and your browser and device support push alerts. Delivery can depend on permissions, battery saver and silent or Do-Not-Disturb modes." },
                        { q: "Does it work without internet?", a: "Yes. Reminders are saved on your device first, so you can add and check them with no signal. Background sync catches up when you are back online." },
                        { q: "Is my voice recorded?", a: "No. Your browser converts your speech to text, and DBI YaadDilao receives only the text. There are no ads and no tracking of what your reminders say." },
                        { q: "What does it cost? Can I share reminders with family?", a: "The first month is free, then the monthly price shown on this page is charged automatically. You subscribe and pay only in the DBI app; this website only shows the price. Sharing reminders between people and calendar links are planned but not available yet. Today it is a personal tool." },
                    ]}
                />
            </Section>

            {/* CTA */}
            <section className="mt-16 scroll-mt-28 sm:mt-24">
                <Wrap>
                    <div className="overflow-hidden rounded-[2rem] p-8 text-center text-white shadow-[0_24px_60px_-24px_rgba(15,42,92,0.5)] sm:p-12" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                        <h2 className="mx-auto max-w-2xl text-2xl font-black leading-tight sm:text-4xl">
                            Bol ya likh, <span className="font-serif font-normal italic">YaadDilao time par yaad dilayega.</span>
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-blue-100 sm:text-base">
                            One less thing to hold in your head, because DBI YaadDilao is holding it for you. Ask our AI anything, or write to the DBI team.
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
                        <Link href="/rakshak" className="font-bold underline underline-offset-4" style={{ color: ACCENT.main }}>
                            DBI Rakshak
                        </Link>
                        ,{" "}
                        <Link href="/tripkhata" className="font-bold underline underline-offset-4" style={{ color: ACCENT.main }}>
                            DBI TripKhata
                        </Link>
                        ,{" "}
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
