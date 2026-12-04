import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Package, Truck, Warehouse } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ErpFeatures from "@/components/ErpFeatures";
import { Faqs, IconCards, Section, SectionTitle, Steps } from "@/components/Sections";
import { Bell, GitBranch, KeyRound, LayoutDashboard, Lock, MonitorSmartphone, ScanLine, Users } from "lucide-react";
import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "ERP Logistics",
    description: "Pincode Partner Logistics ERP: one platform for booking, fleet, hubs, delivery, billing and warehouse work.",
    alternates: { canonical: `${SITE_URL}/erp-logistics` },
};

// How a shipment travels through the ERP
const FLOW = ["Booking", "Pickup", "Manifest & Hub", "Delivery (DRS)", "POD", "Billing"];

const USERS = [
    { icon: Package, title: "Courier companies", text: "Book parcels, allot AWB numbers, run delivery sheets, collect proof of delivery and reconcile COD." },
    { icon: Truck, title: "Transporters and fleet owners", text: "Plan trips, track vehicles, record expenses, settle drivers and see what each route earns." },
    { icon: Warehouse, title: "Warehouse and 3PL operators", text: "Receive, label, move, count and issue stock across one or many warehouses." },
    { icon: Building2, title: "Multi-branch networks", text: "Run branches, hubs and franchise partners on shared masters, tariffs, users and reports." },
];

const BENEFITS = [
    { title: "Enter once", text: "A booking carries through to manifest, delivery, proof and invoice without retyping." },
    { title: "Clear ownership", text: "Users and roles decide who can see and change each part of the system." },
    { title: "Money in view", text: "Invoices, COD, ledgers, ageing and settlements come from the same shipment records." },
];

export default function ErpLogisticsPage() {
    return (
        <>
            <Navbar />
            <main className="bg-[#f3f7fb] pt-28">
                <section className="mx-auto max-w-4xl px-4 pb-12 text-center sm:px-6">
                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#2563eb]">ERP Logistics</p>
                    <h1 className="mt-3 text-3xl font-black tracking-tight text-[#0d1d3a] sm:text-5xl">
                        One System for Your <span className="text-[#2563eb]">Whole Logistics Operation</span>
                    </h1>
                    <p className="mx-auto mt-4 max-w-2xl text-sm font-semibold leading-relaxed text-[#33456b] sm:text-base">
                        Built for courier, transport and warehousing companies that want bookings, vehicles, deliveries and accounts to share the same data.
                    </p>
                    <Link
                        href="/contact"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] px-7 py-3 text-sm font-black text-white shadow-md transition hover:bg-[#1e40af]"
                    >
                        Request a demo <ArrowRight size={16} />
                    </Link>
                    <ol className="mt-10 flex flex-wrap items-center justify-center gap-2">
                        {FLOW.map((step, i) => (
                            <li key={step} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-[#0d1d3a] shadow-sm">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">{i + 1}</span>
                                {step}
                            </li>
                        ))}
                    </ol>
                </section>
                <ErpFeatures />

                <Section>
                    <SectionTitle eyebrow="Platform" title="Built for" accent="Daily Operations" text="Beyond the main features, these make the ERP workable for a growing team." />
                    <IconCards cards={[
                        { icon: LayoutDashboard, title: "Live dashboard", text: "KPIs, branch performance, pending work and quick actions." },
                        { icon: GitBranch, title: "Branches and franchise", text: "Run branches, hubs and franchise payouts together." },
                        { icon: KeyRound, title: "Roles and permissions", text: "Each user sees only what their role allows." },
                        { icon: Lock, title: "Secure login", text: "Strong password rules and two-factor authentication." },
                        { icon: Users, title: "Client portal", text: "Clients get their own access." },
                        { icon: MonitorSmartphone, title: "Rider screens", text: "Phone friendly views for people on the road." },
                        { icon: ScanLine, title: "Barcode and scanning", text: "Labels and scanning at hubs and warehouses." },
                        { icon: Bell, title: "Notifications", text: "Shipment emails and alerts you can configure." },
                    ]} />
                </Section>

                <Section>
                    <SectionTitle eyebrow="Getting started" title="Go Live in" accent="Four Steps" />
                    <Steps steps={[
                        { title: "Demo", text: "We understand your operation." },
                        { title: "Setup", text: "Masters, branches, users and tariffs." },
                        { title: "Training", text: "Each team learns its own screens." },
                        { title: "Run", text: "Start booking on the system." },
                    ]} />
                </Section>


                <section className="mx-auto max-w-[1200px] px-4 py-12 text-center sm:px-6 lg:px-8">
                    <h2 className="text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-4xl">
                        Who It Is <span className="text-[#2563eb]">Built For</span>
                    </h2>
                    <div className="mt-8 grid gap-4 text-left sm:grid-cols-2">
                        {USERS.map((u) => (
                            <div key={u.title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white"><u.icon size={20} /></span>
                                <div>
                                    <h3 className="text-base font-extrabold text-[#0d1d3a]">{u.title}</h3>
                                    <p className="mt-1 text-sm font-medium leading-relaxed text-[#33456b]">{u.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <h2 className="mt-14 text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-4xl">
                        Why One <span className="text-[#2563eb]">System</span>
                    </h2>
                    <div className="mt-8 grid gap-4 md:grid-cols-3">
                        {BENEFITS.map((b) => (
                            <div key={b.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                                <h3 className="text-base font-extrabold text-[#2563eb]">{b.title}</h3>
                                <p className="mt-2 text-sm font-medium leading-relaxed text-[#33456b]">{b.text}</p>
                            </div>
                        ))}
                    </div>
                </section>
                <Section white>
                    <SectionTitle eyebrow="Questions" title="ERP" accent="FAQ" />
                    <Faqs faqs={[
                        { q: "Do I need to install anything?", a: "The ERP runs in a web browser." },
                        { q: "Can several branches use it?", a: "Yes. Branches share masters and each user gets role based access." },
                        { q: "Can old data be brought in?", a: "There are import and bulk upload screens. Share your data format with our team." },
                        { q: "How do I see it working?", a: "Use Request a demo and our team will contact you." },
                    ]} />
                </Section>
            </main>
            <Footer />
        </>
    );
}
