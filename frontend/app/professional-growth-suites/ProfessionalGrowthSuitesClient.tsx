


"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BusinessGrowthFunnel from "@/components/BusinessGrowthFunnel";
import {
    ArrowRight,
    ArrowLeft,
    Crown,
    Brain,
    UserPlus,
    TrendingUp,
    Users,
    MessageCircle,
    Package,
} from "lucide-react";

/* ----------------------------------------------------------------
   Small reusable feature card used around the central hub
---------------------------------------------------------------- */
type FeatureCardProps = {
    icon: React.ReactNode;
    iconBg: string;
    title: string;
    desc: string;
    align?: "left" | "right";
};

function FeatureCard({ icon, iconBg, title, desc, align = "left" }: FeatureCardProps) {
    return (
        <div
            className={`flex items-start gap-3 bg-white rounded-2xl shadow-[0_4px_20px_rgba(15,23,42,0.08)] border border-slate-100 p-4 w-full sm:w-64 text-left ${
                align === "right" ? "sm:flex-row-reverse sm:text-right" : ""
            }`}
        >
            <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
                {icon}
            </div>
            <div>
                <h4 className="text-sm font-bold text-[#1B3358] mb-1">{title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
            </div>
        </div>
    );
}

/* ----------------------------------------------------------------
   Central hub: stacked "flying saucer" discs + brain icon + DBI ring
---------------------------------------------------------------- */
function CentralHub() {
    return (
        <div className="flex flex-col items-center">
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gradient-to-b from-blue-400 via-blue-600 to-[#1B3358] shadow-2xl flex items-center justify-center ring-4 ring-white/40">
                <div className="absolute inset-2 rounded-full border-2 border-white/20" />
                <Brain size={44} className="text-white relative z-10" strokeWidth={1.5} />
            </div>
            <div className="w-32 sm:w-40 h-5 sm:h-6 -mt-2 rounded-[50%] bg-gradient-to-b from-[#2a4a7f] to-[#1B3358] shadow-lg" />
            <div className="w-44 sm:w-56 h-5 sm:h-6 -mt-2 rounded-[50%] bg-[#1B3358] shadow-lg flex items-center justify-center">
                <span className="text-white text-[10px] sm:text-xs font-bold tracking-[0.2em]">DBI</span>
            </div>
            <div className="w-56 sm:w-72 h-5 sm:h-6 -mt-2 rounded-[50%] bg-gradient-to-b from-[#1B3358] to-[#0f2340] shadow-lg" />
        </div>
    );
}

/* ----------------------------------------------------------------
   Connector lines (desktop only) — dashed curves from hub to cards
---------------------------------------------------------------- */
function ConnectorLines() {
    return (
        <svg
            className="absolute inset-0 w-full h-full pointer-events-none hidden md:block"
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
        >
            {/* top-left card -> hub */}
            <path d="M 280 120 Q 400 150 480 200" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="5 5" />
            {/* bottom-left card -> hub */}
            <path d="M 280 320 Q 400 280 470 240" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="5 5" />
            {/* top-right card -> hub */}
            <path d="M 720 120 Q 600 150 520 200" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="5 5" />
            {/* bottom-right card -> hub */}
            <path d="M 720 320 Q 600 280 530 240" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="5 5" />
            {/* bottom-center card -> hub */}
            <path d="M 500 430 L 500 300" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="5 5" />

            {/* end dots near hub */}
            <circle cx="480" cy="200" r="4" fill="#3b82f6" />
            <circle cx="470" cy="240" r="4" fill="#3b82f6" />
            <circle cx="520" cy="200" r="4" fill="#3b82f6" />
            <circle cx="530" cy="240" r="4" fill="#3b82f6" />
            <circle cx="500" cy="300" r="4" fill="#3b82f6" />
        </svg>
    );
}

export default function ProfessionalGrowthSuitesClient() {
    const router = useRouter();
    const [showFunnel, setShowFunnel] = useState(false);
    const title = "Professional Growth Suites";

    const extractedTable = `
        <table>
            <thead>
                <tr>
                    <th>Feature</th>
                    <th>Directory & Badges</th>
                    <th>Professional Growth Suites</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><strong>Reach</strong></td>
                    <td><div class="td-icon">Visibility & Trust</div></td>
                    <td><div class="td-icon">Revenue & Automation</div></td>
                </tr>
                <tr>
                    <td><strong>Leads</strong></td>
                    <td><div class="td-icon">Passive Customer Tools Only</div></td>
                    <td><div class="td-icon">Active Verified Pride Customers Per Year</div></td>
                </tr>
                <tr>
                    <td><strong>Tools</strong></td>
                    <td><div class="td-icon">Profile Page</div></td>
                    <td><div class="td-icon">Sales CRM, Auto-Dialers & AI Bots</div></td>
                </tr>
                <tr>
                    <td><strong>Data</strong></td>
                    <td><div class="td-icon">Basic Analytics</div></td>
                    <td><div class="td-icon">Predictive Market Intelligence</div></td>
                </tr>
                <tr>
                    <td><strong>Payments</strong></td>
                    <td><div class="td-icon">Standard</div></td>
                    <td><div class="td-icon">Automated Invoicing & Credit Tracking</div></td>
                </tr>
            </tbody>
        </table>
    `;

    return (
        <div className="min-h-screen bg-white relative overflow-hidden">
            <div className="absolute -top-16 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <div className="absolute top-1/3 -left-32 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <div className="absolute bottom-24 -left-16 w-40 h-40 sm:w-56 sm:h-56 bg-blue-50 rounded-full pointer-events-none" />
            <Navbar />

            <main className="pt-24 relative z-10">
                <div className="container mx-auto px-4 max-w-7xl">
                    <div className="py-8 px-6 sm:px-12 mb-16">

                        {/* Back Button */}
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                            <button
                                onClick={() => router.back()}
                                className="inline-flex items-center gap-2 bg-[#1B3358] text-white text-xs font-semibold px-4 py-2 rounded-full mb-8 hover:opacity-90 transition-opacity"
                            >
                                <ArrowLeft size={14} />
                                Back
                            </button>
                        </motion.div>

                        {/* Hero Header */}
                        <div className="text-center mb-10 space-y-3">
                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-3xl sm:text-5xl font-display font-bold text-[#1B3358] leading-tight"
                            >
                                {title}
                            </motion.h1>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-blue-500"
                            >
                                <span>Solutions</span>
                                <span className="text-blue-300">&middot;</span>
                                <span>Verified Data</span>
                                <span className="text-blue-300">&middot;</span>
                                <span>High Intensity</span>
                            </motion.div>
                        </div>

                       
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="elite-prose mb-12 space-y-6"
                        >
                            <div>
                                <h2>The Super Engine for Business Growth</h2>
                                <p>
                                    While Directory & Badges give your business a <strong>face</strong>, Professional Growth Suites give it the <strong>brain + muscle</strong> to grow.
                                </p>
                                <p>
                                    An upcoming Business Operating System built to give local businesses the tools usually available only to large brands.
                                </p>
                            </div>

                            <div className="mt-8">
                                <h3>Super Facilities</h3>
                                <ul className="space-y-3">
                                    <li>
                                        <strong>AI Customer Acquisition</strong> — Find and target customers actively searching for your category.
                                    </li>
                                    <li>
                                        <strong>Sales Command Center</strong> — Track enquiries, automate follow-ups, and never lose a lead.
                                    </li>
                                    <li>
                                        <strong>Smart Inventory & Catalog</strong> — Upload stock easily and give customers instant availability updates.
                                    </li>
                                    <li>
                                        <strong>Omnichannel Communication</strong> — Manage WhatsApp, SMS & Voice, integrated with DBI Pay.
                                    </li>
                                    <li>
                                        <strong>Market Intelligence</strong> — Get insights on searches, competitors, demand, and winning price points.
                                    </li>
                                </ul>
                            </div>
                        </motion.div>

                        {/* Central Visual Architecture Graphic (custom built, no external image) */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.4 }}
                            className="my-12 relative w-full rounded-3xl overflow-hidden bg-gradient-to-b from-blue-50/40 via-blue-50/80 to-white p-6 sm:p-10 border border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center"
                        >
                            <span className="text-[10px] sm:text-xs font-bold tracking-widest text-blue-600 uppercase bg-blue-100/80 px-3 py-1 rounded-full mb-4 inline-block">
                                Professional Growth Suites
                            </span>
                            <h3 className="text-2xl sm:text-3xl font-display font-bold text-[#1B3358] mb-6">
                                The Super Engine <span className="block font-normal text-lg text-slate-500">for Business Growth</span>
                            </h3>

                            {/* ---------- DESKTOP / TABLET: hub-and-spoke diagram ---------- */}
                            <div className="relative hidden md:block w-full max-w-5xl mx-auto h-[520px]">
                                <ConnectorLines />

                                {/* Central hub */}
                                <div className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 z-10">
                                    <CentralHub />
                                </div>

                                {/* Top-left */}
                                <div className="absolute left-0 top-[6%] z-10">
                                    <FeatureCard
                                        icon={<UserPlus size={20} className="text-blue-600" />}
                                        iconBg="bg-blue-50"
                                        title="AI Customer Acquisition"
                                        desc="Find & target customers actively searching for your category."
                                    />
                                </div>

                                {/* Bottom-left */}
                                <div className="absolute left-0 top-[52%] z-10">
                                    <FeatureCard
                                        icon={<Users size={20} className="text-purple-600" />}
                                        iconBg="bg-purple-50"
                                        title="Sales Command Center"
                                        desc="Track enquiries, automate follow-ups & never lose a lead."
                                    />
                                </div>

                                {/* Top-right */}
                                <div className="absolute right-0 top-[6%] z-10">
                                    <FeatureCard
                                        icon={<TrendingUp size={20} className="text-emerald-600" />}
                                        iconBg="bg-emerald-50"
                                        title="Market Intelligence"
                                        desc="Get insights on searches, competitors, demand & winning price points."
                                        align="right"
                                    />
                                </div>

                                {/* Bottom-right */}
                                <div className="absolute right-0 top-[52%] z-10">
                                    <FeatureCard
                                        icon={<MessageCircle size={20} className="text-blue-500" />}
                                        iconBg="bg-blue-50"
                                        title="Omnichannel Communication"
                                        desc="Manage WhatsApp, SMS & Voice, integrated with DBI Pay."
                                        align="right"
                                    />
                                </div>

                                {/* Bottom-center */}
                                <div className="absolute left-1/2 -translate-x-1/2 bottom-0 z-10">
                                    <FeatureCard
                                        icon={<Package size={20} className="text-amber-600" />}
                                        iconBg="bg-amber-50"
                                        title="Smart Inventory & Catalog"
                                        desc="Upload stock easily & give customers instant availability updates."
                                    />
                                </div>
                            </div>

                            {/* ---------- MOBILE: stacked list ---------- */}
                            <div className="md:hidden flex flex-col items-center gap-6">
                                <CentralHub />
                                <div className="flex flex-col gap-4 w-full">
                                    <FeatureCard
                                        icon={<UserPlus size={20} className="text-blue-600" />}
                                        iconBg="bg-blue-50"
                                        title="AI Customer Acquisition"
                                        desc="Find & target customers actively searching for your category."
                                    />
                                    <FeatureCard
                                        icon={<TrendingUp size={20} className="text-emerald-600" />}
                                        iconBg="bg-emerald-50"
                                        title="Market Intelligence"
                                        desc="Get insights on searches, competitors, demand & winning price points."
                                    />
                                    <FeatureCard
                                        icon={<Users size={20} className="text-purple-600" />}
                                        iconBg="bg-purple-50"
                                        title="Sales Command Center"
                                        desc="Track enquiries, automate follow-ups & never lose a lead."
                                    />
                                    <FeatureCard
                                        icon={<MessageCircle size={20} className="text-blue-500" />}
                                        iconBg="bg-blue-50"
                                        title="Omnichannel Communication"
                                        desc="Manage WhatsApp, SMS & Voice, integrated with DBI Pay."
                                    />
                                    <FeatureCard
                                        icon={<Package size={20} className="text-amber-600" />}
                                        iconBg="bg-amber-50"
                                        title="Smart Inventory & Catalog"
                                        desc="Upload stock easily & give customers instant availability updates."
                                    />
                                </div>
                            </div>
                        </motion.div>

                        {/* Waitlist Section Header */}
                        <div className="text-center my-16 space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#1B3358]">
                                Coming Soon — <span className="text-blue-600">Join the Waitlist</span>
                            </h2>
                            <p className="text-slate-500 text-sm sm:text-base max-w-xl mx-auto">
                                Limited <strong>Growth Partners</strong> from major markets will get early access to the pilot program.
                            </p>
                            <h3 className="text-xl sm:text-2xl font-display font-semibold text-[#1B3358] pt-4">
                                Stop managing your business. <span className="text-blue-600">Start growing it.</span>
                            </h3>
                        </div>
                    </div>
                </div>

{extractedTable && (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 my-10">
        <div className="relative w-full rounded-3xl border border-blue-100 bg-white/80 p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-md">
            
           
            <div className="absolute -top-1 -left-1 w-12 h-12 overflow-hidden pointer-events-none">
                <div className="absolute -top-6 -left-6 w-12 h-12 bg-[#EBF3FE] rotate-45 rounded-br-2xl"></div>
            </div>
            
           
            <div className="absolute -bottom-1 -right-1 w-12 h-12 overflow-hidden pointer-events-none">
                <div className="absolute -bottom-6 -right-6 w-12 h-12 bg-[#EBF3FE] -rotate-45 rounded-tl-2xl"></div>
            </div>

            <table className="w-full table-auto border-collapse text-left relative z-10">
                <thead>
                    <tr className="bg-[#EBF3FE] text-[#1B3358] rounded-2xl">
                        <th className="rounded-l-2xl px-6 py-4 font-bold text-xs uppercase tracking-wider w-1/4">
                            <div className="flex items-center gap-2">
                                {/* Star Icon */}
                                <svg className="w-4 h-4 text-[#1B3358]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                </svg>
                                Feature
                            </div>
                        </th>
                        <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider w-1/3">
                            <div className="flex items-center gap-2">
                                {/* Shield Icon */}
                                <svg className="w-4 h-4 text-[#1B3358]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                                Verified/Badge Listing
                            </div>
                        </th>
                        <th className="rounded-r-2xl px-6 py-4 font-bold text-xs uppercase tracking-wider w-5/12">
                            <div className="flex items-center gap-2">
                                {/* Growth Chart Icon */}
                                <svg className="w-4 h-4 text-[#1B3358]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                                Professional Growth Suites
                            </div>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-blue-50 text-sm">
                    {/* Row 1: Focus */}
                    <tr className="transition-colors hover:bg-blue-50/40">
                        <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-2.5">
                            <span className="p-1.5 rounded-xl bg-blue-50 text-[#1B3358]">🎯</span>
                            Focus
                        </td>
                        <td className="px-6 py-4 text-slate-600">Visibility & Trust</td>
                        <td className="px-6 py-4 font-medium text-slate-800">Revenue & Automation</td>
                    </tr>

                    {/* Row 2: Leads */}
                    <tr className="transition-colors hover:bg-blue-50/40">
                        <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-2.5">
                            <span className="p-1.5 rounded-xl bg-blue-50 text-[#1B3358]">👥</span>
                            Leads
                        </td>
                        <td className="px-6 py-4 text-slate-600">Passive (Customer finds you)</td>
                        <td className="px-6 py-4 font-medium text-slate-800">Active (System Finds Customers For You)</td>
                    </tr>

                   
                    <tr className="transition-colors hover:bg-blue-50/40">
                        <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-2.5">
                            <span className="p-1.5 rounded-xl bg-blue-50 text-[#1B3358]">🛠️</span>
                            Tools
                        </td>
                        <td className="px-6 py-4 text-slate-600">Profile Page</td>
                        <td className="px-6 py-4 font-medium text-slate-800">Sales CRM, Auto-Dialers & AI Bots</td>
                    </tr>

                   
                    <tr className="transition-colors hover:bg-blue-50/40">
                        <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-2.5">
                            <span className="p-1.5 rounded-xl bg-blue-50 text-[#1B3358]">📊</span>
                            Data
                        </td>
                        <td className="px-6 py-4 text-slate-600">Basic Analytics</td>
                        <td className="px-6 py-4 font-medium text-slate-800">Predictive Market Intelligence</td>
                    </tr>

                    
                    <tr className="transition-colors hover:bg-blue-50/40">
                        <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-2.5">
                            <span className="p-1.5 rounded-xl bg-blue-50 text-[#1B3358]">💳</span>
                            Payments
                        </td>
                        <td className="px-6 py-4 text-slate-600">Standard</td>
                        <td className="px-6 py-4 font-medium text-slate-800">Automated Invoicing & Credit Tracking</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
)}







                {/* Interactive Funnel CTA */}      
                    <BusinessGrowthFunnel aspect={title} />
                
            </main>

            <Footer />

            <style jsx global>{`
                .elite-prose h2 {
                    font-family: var(--font-display, inherit);
                    font-weight: 700;
                    color: #1B3358;
                    font-size: 1.5rem;
                    margin-top: 2rem;
                    margin-bottom: 1rem;
                }
                @media (min-width: 640px) {
                    .elite-prose h2 { font-size: 1.875rem; }
                }
                .elite-prose h3 {
                    font-weight: 700;
                    color: #2563eb;
                    font-size: 1.125rem;
                    margin-top: 1rem;
                    margin-bottom: 0.75rem;
                }
                @media (min-width: 640px) {
                    .elite-prose h3 { font-size: 1.25rem; }
                }
                .elite-prose p, .elite-prose li {
                    color: #3b82f6;
                    font-size: 0.9375rem;
                    line-height: 1.7;
                    margin-bottom: 0.75rem;
                }
                @media (min-width: 640px) {
                    .elite-prose p, .elite-prose li { font-size: 1rem; }
                }
                .elite-prose strong, .elite-prose b {
                    color: #1B3358;
                    font-weight: 700;
                }
                .elite-table-wrap table {
                    border-collapse: collapse;
                }
                .elite-table-wrap thead tr {
                    background: #1B3358;
                }
                .elite-table-wrap thead th {
                    color: #fff;
                    font-weight: 600;
                    font-size: 0.75rem;
                    text-align: left;
                    padding: 0.75rem 1.5rem;
                    text-transform: uppercase;
                }
                .elite-table-wrap tbody td {
                    padding: 0.75rem 1.5rem;
                    font-size: 0.875rem;
                    color: #64748b;
                    border-bottom: 1px solid #f1f5f9;
                }
                .elite-table-wrap tbody td strong {
                    color: #1B3358;
                    font-weight: 600;
                }
                .elite-table-wrap tbody tr:nth-child(even) {
                    background: #f8fafc;
                }
            `}</style>
        </div>
    );
}
