"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";

import {
    Rocket,
    Users,
    Shield,
    Zap,
    TrendingUp,
    Handshake,
    Share2,
    FastForward
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

const COMMUNITY_FEATURES = [
    {
        icon: Rocket,
        palette: "from-sky-500 to-blue-600 text-white shadow-blue-500/25",
        hoverBorder: "hover:border-sky-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(14,165,233,0.18)]",
        glow: "bg-sky-100/50",
        badgeBg: "bg-sky-50/80 text-sky-700 border-sky-100",
        title: "Inter-Member Flash Sales",
        desc: "Got spare truck or warehouse capacity? Use the Community Broadcast Tool to offer a special \"Partner-Only\" rate to other members. Fleet operators fill empty capacity in seconds.",
        label: "Internal Freight Tools"
    },
    {
        icon: Share2,
        palette: "from-purple-500 to-fuchsia-600 text-white shadow-fuchsia-500/25",
        hoverBorder: "hover:border-fuchsia-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(217,70,239,0.18)]",
        glow: "bg-fuchsia-100/50",
        badgeBg: "bg-fuchsia-50/80 text-fuchsia-700 border-fuchsia-100",
        title: "The \"Cross-Sell\" Engine",
        desc: "Our AI tools identify complementary logistics partners. A shipper booking an FTL truck gets a suggestion for your warehousing or last-mile courier service. We redirect high-intent shipper traffic.",
        label: "AI Shipper Routing"
    },
    {
        icon: TrendingUp,
        palette: "from-emerald-500 to-teal-600 text-white shadow-emerald-500/25",
        hoverBorder: "hover:border-emerald-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(16,185,129,0.18)]",
        glow: "bg-emerald-100/50",
        badgeBg: "bg-emerald-50/80 text-emerald-700 border-emerald-100",
        title: "Unified Lead Sharing",
        desc: "Received a shipment request outside your route or fleet type? Use the Lead Transfer Tool to pass it to a fellow partner. Today you give, tomorrow you receive.",
        label: "Lead Sharing System"
    },
    {
        icon: Handshake,
        palette: "from-amber-500 to-orange-600 text-white shadow-amber-500/25",
        hoverBorder: "hover:border-amber-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(245,158,11,0.18)]",
        glow: "bg-amber-100/50",
        badgeBg: "bg-amber-50/80 text-amber-700 border-amber-100",
        title: "Bulk Purchase Power",
        desc: "Collective Negotiation Tool. We group 100 partners' fuel, tyre, and maintenance requirements to get factory-direct rates. Lower costs mean more competitive freight pricing.",
        label: "Bottom-Line Boost"
    },
    {
        icon: Shield,
        palette: "from-indigo-500 to-violet-600 text-white shadow-indigo-500/25",
        hoverBorder: "hover:border-indigo-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(99,102,241,0.18)]",
        glow: "bg-indigo-100/50",
        badgeBg: "bg-indigo-50/80 text-indigo-700 border-indigo-100",
        title: "Fraud-Free Trading Zone",
        desc: "Every transporter, courier partner, and fleet operator is pre-vetted by our Accuracy Shield. Book with confidence, knowing payments are secure and shipments are genuine. No trust gaps.",
        label: "Security Alliance"
    },
    {
        icon: Users,
        palette: "from-rose-500 to-pink-600 text-white shadow-rose-500/25",
        hoverBorder: "hover:border-rose-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(244,63,94,0.18)]",
        glow: "bg-rose-100/50",
        badgeBg: "bg-rose-50/80 text-rose-700 border-rose-100",
        title: "Collective Strategy",
        desc: "We provide dedicated guidance on how to bundle your freight services with other partners and use Anti-Fraud Alerts to keep your capital safe.",
        label: "Growth Playbook"
    }
];

export default function JoinCommunityClient() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <div 
            suppressHydrationWarning
            className="min-h-screen bg-white relative overflow-hidden select-none text-[#0b192c] font-sans antialiased"
        >
            {/* Cursor glow mounts on client only to prevent SSR mismatch */}
            {mounted && <CursorGlow />}

            {/* Ambient Background Circles */}
            <div className="absolute -top-12 -right-14 w-60 sm:w-80 h-60 sm:h-80 rounded-full bg-[#cadbec]/75 pointer-events-none -z-0" />
            <div className="absolute top-[28%] -left-20 w-64 sm:w-88 h-64 sm:h-88 rounded-full bg-[#d2e2f0]/65 pointer-events-none -z-0" />
            <div className="absolute top-[55%] -right-24 w-68 sm:w-92 h-68 sm:h-92 rounded-full bg-[#d6e5f3]/65 pointer-events-none -z-0" />
            <div className="absolute bottom-16 -left-16 w-52 sm:w-72 h-52 sm:h-72 rounded-full bg-[#cee0f0]/60 pointer-events-none -z-0" />

            <Navbar />

            <main className="pt-28 sm:pt-36 lg:pt-40 pb-20 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    
                    {/* Top Decorative Rule & Subtitle Header */}
                    <div className="flex items-center justify-center gap-4 sm:gap-8 mb-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-300 to-blue-500" />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center px-4"
                        >
                            <h1 className="text-xl sm:text-3xl md:text-4xl font-display font-black text-[#0b192c] tracking-[0.14em] uppercase">
                                Join The <span className="text-[#2563eb] font-serif italic font-bold normal-case tracking-normal">Community</span>
                            </h1>
                        </motion.div>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-blue-300 to-blue-500" />
                    </div>

                    {/* Hero Header Callout */}
                    <div className="text-center mb-14 sm:mb-18 space-y-3.5 max-w-4xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[#1d4ed8] font-black text-[10.5px] uppercase tracking-[0.2em] shadow-xs"
                        >
                            <FastForward size={14} className="text-[#2563eb]" /> High-Speed Freight Engine
                        </motion.div>

                        <h2 className="text-3xl sm:text-5xl lg:text-[52px] font-display font-black text-[#0b192c] leading-[1.15] tracking-tight">
                            The Ultimate <span className="text-[#2563eb] font-serif italic font-normal">Freight & Security</span> Alliance
                        </h2>

                        <p className="text-sm sm:text-base lg:text-[16.5px] text-slate-600 max-w-3xl mx-auto leading-[1.8] font-medium">
                            We are inviting all our logistics partners — transporters, courier partners, fleet operators, and warehouses — to move beyond competition and enter a state of <strong className="text-[#2563eb] font-black">Collective Growth</strong>. Plug into a network where every verified partner helps each other move freight faster.
                        </p>
                    </div>

                    {/* Feature Highlight Section */}
                    <div className="space-y-10 mb-8">
                        <div className="text-center">
                            <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-display font-black text-[#0b192c] flex items-center justify-center gap-3 uppercase tracking-tight">
                                <Zap className="text-[#2563eb]" size={28} /> The &ldquo;Move-Faster&rdquo; Ecosystem
                            </h3>
                            <div className="h-1 w-20 bg-[#2563eb] mx-auto mt-3.5 rounded-full" />
                        </div>

                        {/* 3D Elevated Cards Grid with Matching Color Border Physics */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8">
                            {COMMUNITY_FEATURES.map((item, idx) => {
                                const Icon = item.icon;
                                return (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: idx * 0.08 }}
                                        whileHover={{ y: -6, scale: 1.015 }}
                                        className={`rounded-[2.2rem] border border-slate-200/90 bg-gradient-to-b from-white via-white to-[#fbfdff] p-7 sm:p-8 ${item.hoverBorder} shadow-[0_10px_30px_rgba(15,23,42,0.04)] ${item.hoverShadow} transition-all duration-300 group relative flex flex-col justify-between overflow-hidden cursor-pointer`}
                                    >
                                        {/* Matching Corner Ambient Glow */}
                                        <div className={`absolute -right-10 -top-10 w-28 h-28 ${item.glow} rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`} />

                                        <div>
                                            <div className={`text-[10px] font-black uppercase tracking-[0.22em] mb-4 w-fit px-3 py-1 rounded-full border shadow-xs ${item.badgeBg}`}>
                                                {item.label}
                                            </div>

                                            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.palette} flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-1 transition-all duration-300 shadow-md border border-white/30`}>
                                                <Icon size={24} className="drop-shadow-sm text-white" strokeWidth={2.4} />
                                            </div>

                                            <h4 className="text-lg sm:text-xl font-display font-black text-[#0b192c] mb-3 group-hover:text-[#2563eb] transition-colors leading-snug">
                                                {item.title}
                                            </h4>

                                            <p className="text-xs sm:text-sm text-slate-600 leading-[1.8] font-medium">
                                                {item.desc}
                                            </p>
                                        </div>

                                        <Link
                                            href="/community/register"
                                            aria-label={`Join the community: ${item.title}`}
                                            className="relative z-10 pt-6 mt-6 -mb-2 pb-2 border-t border-slate-100 text-[11px] font-bold text-[#2563eb] flex items-center justify-between min-h-11"
                                        >
                                            <span>Verified Benefit</span>
                                            <span className="group-hover:translate-x-1.5 transition-transform text-base">&rarr;</span>
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    );
}