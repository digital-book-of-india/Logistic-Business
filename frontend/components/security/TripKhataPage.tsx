"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    Plane,
    Users,
    Receipt,
    Scale,
    Calculator,
    ArrowLeftRight,
    History,
    Copy,
    Bell,
    FileBarChart,
    Lock,
    Link2,
    CheckCheck,
    Wallet,
    Hotel,
    Fuel,
    Utensils,
    Home,
    GraduationCap,
    Briefcase,
    Heart,
    PiggyBank,
    Clock,
    MessageCircle,
    Mail,
    Camera,
    Percent,
    Equal,
    PieChart,
    ShieldCheck,
    UserPlus,
    Eye,
    BadgeCheck,
    Smile,
    Ban,
} from "lucide-react";
import { PageShell, Wrap, BackLink, Section, HeroActions, Chips, IconCards, Steps, CheckList, FlowDiagram, Panel, type Accent } from "./parts";
import { StatBand, Persona, CompareTable, Faq } from "./parts2";
import { PriceChip, PricingSection } from "./Pricing";

const ACCENT: Accent = { main: "#2563eb", dark: "#1e3a8a", soft: "#bfdbfe" };
const ASK = "What is DBI TripKhata?";

// A phone mock-up drawn in code: a trip, the live expense feed and who owes whom.
function PhoneMock() {
    const rows = [
        { i: <Hotel size={14} />, t: "Hotel booking", by: "Aman paid", amt: "₹6,000" },
        { i: <Fuel size={14} />, t: "Petrol", by: "Rohit paid", amt: "₹2,400" },
        { i: <Utensils size={14} />, t: "Dinner", by: "Meera paid", amt: "₹1,800" },
    ];
    return (
        <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-blue-200/70 via-sky-100/60 to-transparent blur-2xl" />
            <div className="mx-auto w-[260px] rounded-[2.4rem] border-[7px] border-[#0d1d3a] bg-white p-3 shadow-[0_30px_60px_-20px_rgba(15,42,92,0.55)] sm:w-[280px]">
                <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-200" />
                <div className="flex items-center justify-between px-1">
                    <div>
                        <p className="text-sm font-black text-[#0d1d3a]">Goa Weekend</p>
                        <p className="text-[10px] font-semibold text-slate-500">4 members · 3 expenses</p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Plane size={16} />
                    </span>
                </div>

                <div className="mt-3 rounded-2xl p-3 text-white" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                    <p className="text-[10px] font-semibold text-blue-100">Total trip spend</p>
                    <p className="text-2xl font-black">₹10,200</p>
                    <p className="text-[10px] font-semibold text-blue-100">₹2,550 per person</p>
                </div>

                <div className="mt-3 space-y-2">
                    {rows.map((r) => (
                        <div key={r.t} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">{r.i}</span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-black text-[#0d1d3a]">{r.t}</p>
                                <p className="text-[9.5px] font-semibold text-slate-500">{r.by}</p>
                            </div>
                            <p className="text-[11px] font-black text-slate-700">{r.amt}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-2.5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700">Settle up</p>
                    <p className="mt-0.5 text-[11px] font-bold text-slate-700">Sana pays Aman ₹2,550</p>
                    <p className="text-[11px] font-bold text-slate-700">Rohit pays Aman ₹150</p>
                </div>
            </div>

            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="absolute -right-1 top-12 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex">
                <Calculator size={16} className="text-blue-600" />
                <span className="text-[11px] font-bold text-slate-700">Auto-calculated</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 }} className="absolute -left-2 bottom-20 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xl sm:flex">
                <CheckCheck size={16} className="text-emerald-600" />
                <span className="text-[11px] font-bold text-slate-700">Everyone in sync</span>
            </motion.div>
        </div>
    );
}

export default function TripKhataPage() {
    return (
        <PageShell>
            {/* HERO */}
            <Wrap>
                <BackLink />
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-blue-700">
                            <Plane size={13} /> Shared trip &amp; group expenses
                        </span>
                        <h1 className="mt-4 text-4xl font-black leading-[1.12] tracking-tight text-[#0d1d3a] sm:text-5xl lg:text-[52px]">
                            DBI <span className="font-serif font-normal italic" style={{ color: ACCENT.main }}>TripKhata</span>
                        </h1>
                        <p className="mt-3 text-2xl font-bold text-[#0d1d3a] sm:text-3xl">Spend together. Settle fairly.</p>
                        <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600">
                            One shared ledger for your trip. Everyone adds what they paid, everyone sees the same expenses and balances, and DBI TripKhata works out who owes whom, automatically.
                        </p>
                        <Chips accent={ACCENT} items={["Invite friends easily", "Every expense visible", "Balances calculated for you"]} />
                        <PriceChip appKey="tripkhata" accent={ACCENT} />
                        <HeroActions accent={ACCENT} pdf="" askQuery={ASK} />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
                        <PhoneMock />
                    </motion.div>
                </div>
            </Wrap>

            {/* AT A GLANCE */}
            <Section accent={ACCENT} eyebrow="At a glance" title="One shared ledger, zero guesswork" subtitle="No memory, no chat scrolling, no handwritten notes. The platform does the accounting for you, accurately, every single time." className="mt-14 sm:mt-20">
                <StatBand
                    accent={ACCENT}
                    items={[
                        { big: "Shared", small: "One ledger for the whole group" },
                        { big: "4", small: "Ways to split an expense" },
                        { big: "Fewest", small: "Payments to settle up" },
                        { big: "Zero", small: "Balances always add up to zero" },
                    ]}
                />
            </Section>

            {/* PROBLEM */}
            <Section accent={ACCENT} eyebrow="Why it matters" title="The everyday problem with shared expenses" subtitle="Anyone who has travelled or lived with a group knows this story.">
                <IconCards
                    accent={ACCENT}
                    items={[
                        { icon: <Wallet size={24} />, title: "Everyone pays for something", text: "Hotels, fuel, food, tickets. No single person ever holds the full picture." },
                        { icon: <Clock size={24} />, title: "Easy to forget", text: "What you paid, which costs were shared and who already paid you back." },
                        { icon: <MessageCircle size={24} />, title: "Chats and notes get messy", text: "WhatsApp messages and handwritten notes become impossible to reconcile as expenses grow." },
                        { icon: <Heart size={24} />, title: "Guessing strains friendships", text: "Guessing about money leads to awkward conversations. Nobody wants that on a trip." },
                    ]}
                />
            </Section>

            {/* PERSONA */}
            <Section accent={ACCENT} eyebrow="Who it is for" title="Built for groups that spend together" subtitle="Meet Aman. He booked the hotel for a weekend trip with three friends.">
                <Persona
                    accent={ACCENT}
                    initial="A"
                    name="Aman"
                    role="Trip organiser · Four friends · Goa weekend"
                    quote="I paid for the hotel, Rohit paid for petrol, Meera for dinner. After the trip, nobody remembers who owes whom."
                    goal="Enjoy the trip, and settle up fairly without a long argument."
                    frustration="Totalling receipts and chat messages by hand, and worrying he got the maths wrong."
                    need="One shared record that everyone can see, with the final balances worked out automatically."
                />
            </Section>

            {/* OLD VS NEW */}
            <Section accent={ACCENT} eyebrow="The DBI TripKhata way" title="Without it, and with it">
                <CompareTable
                    accent={ACCENT}
                    columns={["The old way", "DBI TripKhata"]}
                    rows={[
                        ["Tracking", "Memory, chat messages and sticky notes", "One shared, always-visible expense feed"],
                        ["Who calculates", "Whoever volunteers, by hand", "The platform, automatically, every time"],
                        ["Trust in numbers", "Often questioned or disputed", "Transparent and consistent for everyone"],
                        ["Unequal costs", "Manual and error-prone", "Handled precisely, down to the smallest unit"],
                        ["Settling up", "Confusing back-and-forth transfers", "Clear, minimum-transfer suggestions"],
                    ]}
                />
            </Section>

            {/* FEATURES */}
            <Section accent={ACCENT} eyebrow="What you get" title="Everything a group needs to track, split and settle">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Users size={24} />, title: "Trips and groups", text: "Create a trip in seconds and invite your group with a secure, shareable invite code." },
                        { icon: <Receipt size={24} />, title: "Fast expense logging", text: "Who paid, what for, how much and when, with categories, notes and receipt photos." },
                        { icon: <Scale size={24} />, title: "Flexible splitting", text: "Split equally, by exact amount, by percentage or by custom shares." },
                        { icon: <Calculator size={24} />, title: "Automatic balance ledger", text: "Always-accurate running totals for every member, calculated by the platform." },
                        { icon: <ArrowLeftRight size={24} />, title: "Smart settlement", text: "The fewest possible payments needed to clear every balance in the group." },
                        { icon: <Bell size={24} />, title: "Activity feed and alerts", text: "A live record of every expense, edit, new member and settlement update." },
                        { icon: <FileBarChart size={24} />, title: "Reports and summaries", text: "Trip totals, category breakdowns, a downloadable report and a shareable summary link." },
                        { icon: <History size={24} />, title: "Honest history", text: "Edits stay on record and removed expenses are marked void, never silently deleted." },
                        { icon: <Lock size={24} />, title: "Privacy and access control", text: "Only people who joined a trip can see its expenses and balances." },
                    ]}
                />
            </Section>

            {/* SPLIT TYPES */}
            <Section accent={ACCENT} eyebrow="Four ways to split" title="Fair splits, every time" subtitle="Not every expense should be split evenly. Whichever way you choose, it adds up to the exact total, with nothing lost to rounding.">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        { i: <Equal size={22} />, t: "Equal split", d: "For everyday costs everyone shares the same, like dinner or a cab." },
                        { i: <PiggyBank size={22} />, t: "Exact amounts", d: "When people owe different sums for the same bill." },
                        { i: <Percent size={22} />, t: "Percentage split", d: "For proportional arrangements, such as 60% and 40%." },
                        { i: <PieChart size={22} />, t: "Share-based split", d: "When some members should pay more or less by weight." },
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

            {/* HOW IT WORKS */}
            <Section accent={ACCENT} eyebrow="How it works" title="From sign-up to settling up" subtitle="A few simple steps take your group from “who paid for what” to “everyone knows where they stand”.">
                <Steps
                    accent={ACCENT}
                    items={[
                        { title: "Sign up", text: "Create your account in moments." },
                        { title: "Create a trip", text: "Name it, add a destination and dates if you like. You become its admin." },
                        { title: "Invite your group", text: "Share the invite link or code with friends, however you normally reach them." },
                        { title: "Friends join", text: "Once they accept, they appear in the member list and can see the trip." },
                        { title: "Log expenses as they happen", text: "Add who paid, how much, what for and how it should be split." },
                        { title: "Everyone stays in sync", text: "The feed updates instantly and every balance recalculates for the whole group." },
                        { title: "Review before you settle", text: "Check totals, the category breakdown and exactly who owes whom." },
                        { title: "Settle up", text: "Pay the way you normally do, mark it as sent, and the receiver confirms it." },
                    ]}
                />
            </Section>

            {/* SETTLEMENT FLOW */}
            <Section accent={ACCENT} eyebrow="Settling up" title="Clear, tracked settlements" subtitle="DBI TripKhata is not a payment wallet. You pay each other by UPI, cash or bank transfer, and the app keeps the record straight.">
                <FlowDiagram
                    accent={ACCENT}
                    nodes={[
                        { icon: <Calculator size={26} />, title: "Balances calculated", text: "The platform works out who should pay whom, and how much." },
                        { icon: <ArrowLeftRight size={26} />, title: "Fewest payments", text: "A minimum set of transfers clears every balance, adding up to zero." },
                        { icon: <Wallet size={26} />, title: "Pay outside the app", text: "UPI, cash or bank transfer, the way your group prefers." },
                        { icon: <BadgeCheck size={26} />, title: "Mark and confirm", text: "The payer marks it sent, the receiver confirms it or flags a mismatch." },
                    ]}
                />
                <div className="mx-auto mt-5 grid max-w-3xl grid-cols-3 gap-3">
                    {[
                        { s: "PENDING", c: "bg-amber-500" },
                        { s: "CONFIRMED", c: "bg-emerald-500" },
                        { s: "DISPUTED", c: "bg-red-500" },
                    ].map((x) => (
                        <div key={x.s} className="rounded-2xl border border-slate-200/80 bg-white p-3 text-center shadow-sm">
                            <span className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold text-white ${x.c}`}>{x.s}</span>
                        </div>
                    ))}
                </div>
            </Section>

            {/* BENEFITS */}
            <Section accent={ACCENT} eyebrow="Your benefits" title="What you actually feel in everyday life">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Clock size={24} />, title: "Save time", text: "No more totalling receipts or updating spreadsheets after a trip." },
                        { icon: <Smile size={24} />, title: "Avoid awkward talks", text: "Shared, transparent numbers remove the need to ask who owes what." },
                        { icon: <Scale size={24} />, title: "Split fairly", text: "Equal costs, lopsided shares and one-off exact amounts, all handled with ease." },
                        { icon: <History size={24} />, title: "Never lose track", text: "A complete history means nothing is quietly changed or forgotten." },
                        { icon: <ArrowLeftRight size={24} />, title: "Settle with confidence", text: "Know the exact, minimum payments needed to clear every balance." },
                        { icon: <Link2 size={24} />, title: "Easy to invite", text: "Invite your whole group with one private link or code." },
                    ]}
                />
            </Section>

            {/* USE CASES */}
            <Section accent={ACCENT} eyebrow="Real-life moments" title="Where DBI TripKhata fits naturally">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        { i: <Plane size={22} />, t: "Trips with friends", d: "One books the hotel, one fills fuel, one pays for dinner. The app already knows who owes whom." },
                        { i: <Users size={22} />, t: "Family vacations", d: "Track shared costs clearly, even when contributions are not meant to be equal." },
                        { i: <Home size={22} />, t: "Roommates and flatmates", d: "Groceries, electricity or a Sunday dinner. Always know where the household stands." },
                        { i: <GraduationCap size={22} />, t: "Friend and college outings", d: "A shared cab or group dinner, quick to log and instantly split." },
                        { i: <Briefcase size={22} />, t: "Office and team events", d: "Pool money for a team lunch or farewell gift with a transparent collection." },
                        { i: <Heart size={22} />, t: "Couples sharing costs", d: "Rent, groceries or date nights, with a simple and honest running balance." },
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
            <Section accent={ACCENT} eyebrow="Why DBI TripKhata" title="What sets it apart">
                <IconCards
                    cols={3}
                    accent={ACCENT}
                    items={[
                        { icon: <Calculator size={24} />, title: "Accuracy you can verify", text: "Every balance comes from an auditable ledger, and the sum of all balances is always exactly zero." },
                        { icon: <Users size={24} />, title: "Built for real groups", text: "Unequal shares, excluded members, backdated entries and edited or voided expenses, all handled correctly." },
                        { icon: <Eye size={24} />, title: "Nothing hidden", text: "Every member sees the same feed and the same balances. There is no admin-only version of the numbers." },
                        { icon: <Copy size={24} />, title: "No duplicate expenses", text: "A slow network or a double-tap never creates a duplicate, so totals stay accurate." },
                        { icon: <Camera size={24} />, title: "Receipts kept private", text: "Attach a receipt photo to any expense. It stays private to your trip by default." },
                        { icon: <Smile size={24} />, title: "Fair to everyone", text: "Everyone sees the same numbers, so there is no room for doubt or awkward questions." },
                    ]}
                />
            </Section>

            {/* PRIVACY */}
            <Section accent={ACCENT} eyebrow="Privacy and trust" title="Trip data belongs to the trip">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Panel title="Your privacy, built in" tone="good">
                        <CheckList
                            tone="good"
                            items={[
                                "Only members who joined can see expenses, balances or the member list",
                                "An invited person sees only the trip name and who invited them until they accept",
                                "Invite codes can expire and can be revoked any time",
                                "Shareable summaries use a private, time-limited link",
                                "A summary link never exposes anyone's individual expense details",
                            ]}
                        />
                    </Panel>
                    <Panel title="What DBI TripKhata is, and is not" tone="plain">
                        <CheckList
                            tone="good"
                            items={[
                                "It is a transparency and calculation tool",
                                "It tells you who should pay whom, and how much",
                                "It is not a payment wallet and does not move money",
                                "Money moves by UPI, cash or bank transfer outside the app",
                            ]}
                        />
                    </Panel>
                </div>
                <div className="mt-5">
                    <IconCards
                        cols={3}
                        accent={ACCENT}
                        items={[
                            { icon: <Link2 size={24} />, title: "Easy to invite", text: "Share a link or code, however you normally reach your friends." },
                            { icon: <ShieldCheck size={24} />, title: "You stay in control", text: "Revoke an invite code at any time to decide who can see the trip." },
                            { icon: <UserPlus size={24} />, title: "Everyone can join", text: "Friends join with the invite link or code and see the trip once they accept." },
                        ]}
                    />
                </div>
            </Section>

            {/* AUDIENCE */}
            <Section accent={ACCENT} eyebrow="Who it is built for" title="Anyone who shares money with other people">
                <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <CheckList
                        tone="good"
                        items={[
                            "Friend groups who travel together",
                            "Families planning shared trips or events",
                            "Roommates and flatmates managing household costs",
                            "Students and young professionals splitting everyday expenses",
                            "Clubs, outing groups and social circles that pool money",
                            "Anyone organising a group activity where more than one person pays",
                        ]}
                    />
                </div>
            </Section>

            <PricingSection appKey="tripkhata" name="DBI TripKhata" accent={ACCENT} />

            {/* FAQ */}
            <Section accent={ACCENT} eyebrow="Questions people ask" title="Frequently asked questions">
                <Faq
                    accent={ACCENT}
                    items={[
                        { q: "What does DBI TripKhata cost?", a: "The first month is free, then the monthly price shown on this page is charged automatically. You subscribe and pay only in the DBI app; this website only shows the price." },
                        { q: "Does it hold or send money?", a: "No. DBI TripKhata is a transparency and calculation tool, not a payment wallet. It tells your group who should pay whom and how much. The actual transfer happens by UPI, cash or bank transfer, outside the app." },
                        { q: "How do I invite friends?", a: "Share your trip's private invite link or code. Codes can be set to expire and can be revoked at any time. Once a friend accepts, they appear in the member list and can see the trip." },
                        { q: "How can I split an expense?", a: "Four ways: equally, by exact amounts, by percentage, or by shares. Whichever you choose, the split adds up to the exact total, with nothing lost to rounding." },
                        { q: "What if I enter something wrong?", a: "You can edit an expense, and the edit stays in the history. A removed expense is marked void rather than silently deleted, so the record is always transparent." },
                        { q: "Who can see our trip?", a: "Only members who have joined. An invited person sees just the trip name and who invited them until they accept." },
                        { q: "What if I tap twice or my network is slow?", a: "A double-tap or a slow connection will not create a duplicate expense. Repeated submissions are safely ignored, so your totals stay accurate." },
                        { q: "How does settling up work?", a: "The app suggests the fewest payments to clear every balance. You pay outside the app, mark the payment as sent, and the receiver confirms it or flags it. Each settlement shows pending, confirmed or disputed." },
                    ]}
                />
            </Section>

            {/* CTA */}
            <section className="mt-16 scroll-mt-28 sm:mt-24">
                <Wrap>
                    <div className="overflow-hidden rounded-[2rem] p-8 text-center text-white shadow-[0_24px_60px_-24px_rgba(15,42,92,0.5)] sm:p-12" style={{ background: `linear-gradient(135deg, ${ACCENT.main}, ${ACCENT.dark})` }}>
                        <h2 className="mx-auto max-w-2xl text-2xl font-black leading-tight sm:text-4xl">
                            Spend your energy on the trip, <span className="font-serif font-normal italic">not the accounting.</span>
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-blue-100 sm:text-base">
                            Easy to invite friends. Every expense visible. Balances calculated automatically. Ask our AI anything, or write to the DBI team.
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
