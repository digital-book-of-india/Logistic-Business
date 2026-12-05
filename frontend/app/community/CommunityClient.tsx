





"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";
import { motion } from "framer-motion";
import { 
    ShieldCheck, Globe, MessageSquare, 
    Award, ArrowRight, Zap, Sparkles, Building2
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Only things that are true: 4000+ is the size of Pincode Partner's business category list; no listing counts on purpose.
const COMMUNITY_STATS = [
    { label: "Business Categories", value: "4000+", icon: Sparkles, iconStyle: "text-[#2563eb] bg-blue-50 border-blue-200/80", hoverBorder: "hover:border-blue-400", hoverShadow: "hover:shadow-[0_16px_36px_rgba(37,99,235,0.14)]", glow: "bg-blue-100/40" },
    { label: "Business Listings", value: "Verified", icon: ShieldCheck, iconStyle: "text-indigo-600 bg-indigo-50 border-indigo-200/80", hoverBorder: "hover:border-indigo-400", hoverShadow: "hover:shadow-[0_16px_36px_rgba(79,70,229,0.14)]", glow: "bg-indigo-100/40" },
    { label: "Search for Customers", value: "Free", icon: MessageSquare, iconStyle: "text-emerald-600 bg-emerald-50 border-emerald-200/80", hoverBorder: "hover:border-emerald-400", hoverShadow: "hover:shadow-[0_16px_36px_rgba(16,185,129,0.14)]", glow: "bg-emerald-100/40" },
    { label: "Nearby Discovery", value: "Live Map", icon: Globe, iconStyle: "text-amber-600 bg-amber-50 border-amber-200/80", hoverBorder: "hover:border-amber-400", hoverShadow: "hover:shadow-[0_16px_36px_rgba(245,158,11,0.14)]", glow: "bg-amber-100/40" },
];

export default function CommunityClient() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <div 
            suppressHydrationWarning
            className="min-h-screen bg-white relative overflow-hidden select-none text-[#0b192c] font-sans antialiased"
        >
            {/* Safe Client Only Cursor Glow */}
            {mounted && <CursorGlow />}

            {/* Ambient Background Circles Matching Verified Listings & Join Community */}
            <div className="absolute -top-12 -right-14 w-60 sm:w-80 h-60 sm:h-80 rounded-full bg-[#cadbec]/75 pointer-events-none -z-0" />
            <div className="absolute top-[26%] -left-20 w-64 sm:w-88 h-64 sm:h-88 rounded-full bg-[#d2e2f0]/65 pointer-events-none -z-0" />
            <div className="absolute top-[52%] -right-24 w-68 sm:w-92 h-68 sm:h-92 rounded-full bg-[#d6e5f3]/65 pointer-events-none -z-0" />
            <div className="absolute bottom-16 -left-16 w-52 sm:w-72 h-52 sm:h-72 rounded-full bg-[#cee0f0]/60 pointer-events-none -z-0" />

            <Navbar />
            
            <main className="pt-28 sm:pt-36 lg:pt-40 pb-24 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    
                    {/* Hero Header Section */}
                    <div className="text-center mb-16 sm:mb-20 max-w-4xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#1d4ed8] mb-5 shadow-xs"
                        >
                            <Sparkles size={12} className="text-amber-500 fill-amber-500" />
                            <span>INDIA&apos;S VERIFIED LOGISTICS NETWORK</span>
                        </motion.div>

                        <motion.h1 
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-3xl sm:text-5xl lg:text-[56px] font-display font-black text-[#0b192c] uppercase tracking-tight mb-5 leading-[1.12]"
                        >
                            The Heart of <span className="text-[#2563eb] font-serif italic normal-case font-extrabold tracking-normal">Digital Bharat</span>
                        </motion.h1>

                        <motion.p 
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-base sm:text-lg lg:text-[19px] text-slate-600 max-w-3xl mx-auto leading-[1.75] font-medium"
                        >
                            A thriving freight ecosystem where trust meets opportunity. Connect, collaborate, and scale alongside verified transporters, courier partners, fleet operators, and warehouses across the nation.
                        </motion.p>
                    </div>

                    {/* Dual Core Value Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-7 lg:gap-8 mb-16 sm:mb-20">
                        
                        {/* Trust & Safety First Card */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            whileHover={{ y: -6 }}
                            transition={{ duration: 0.35 }}
                            className="p-8 sm:p-10 rounded-[2.5rem] border border-slate-200/90 bg-gradient-to-b from-[#fbfdff] via-white to-[#f7faff] shadow-[0_12px_32px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_45px_rgba(37,99,235,0.12)] hover:border-blue-400 transition-all group flex flex-col justify-between"
                        >
                            <div>
                                <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-[#2563eb] mb-6 shadow-xs group-hover:scale-110 group-hover:bg-[#2563eb] group-hover:text-white transition-all duration-300">
                                    <ShieldCheck size={28} strokeWidth={2.4} />
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-display font-black text-[#0b192c] mb-3 group-hover:text-[#2563eb] transition-colors leading-snug">
                                    Trust &amp; Safety <span className="font-serif italic font-normal text-[#2563eb]">First</span>
                                </h3>
                                <p className="text-slate-600 text-sm sm:text-[15px] leading-[1.8] font-medium mb-8">
                                    Every transporter, courier partner, fleet operator, and warehouse in the Pincode Partner community is verified through a rigorous multi-step compliance check led by our local Area and City Heads. We ensure that every freight interaction is safe, reliable, and legally sound.
                                </p>
                            </div>
                            <Button variant="link" className="p-0 text-[#2563eb] font-black uppercase tracking-widest text-xs gap-2 group/btn hover:no-underline w-fit" asChild>
                                <Link href="/accuracy-shield">
                                    <span>Learn about Safety</span>
                                    <ArrowRight size={14} className="group-hover/btn:translate-x-1.5 transition-transform" />
                                </Link>
                            </Button>
                        </motion.div>

                        {/* Collaborative Growth Card */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            whileHover={{ y: -6 }}
                            transition={{ duration: 0.35 }}
                            className="p-8 sm:p-10 rounded-[2.5rem] border border-slate-200/90 bg-gradient-to-b from-[#fbfdff] via-white to-[#f7faff] shadow-[0_12px_32px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_45px_rgba(249,115,22,0.12)] hover:border-amber-400 transition-all group flex flex-col justify-between"
                        >
                            <div>
                                <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 mb-6 shadow-xs group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white transition-all duration-300">
                                    <Zap size={28} strokeWidth={2.4} />
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-display font-black text-[#0b192c] mb-3 group-hover:text-amber-600 transition-colors leading-snug">
                                    Collaborative <span className="font-serif italic font-normal text-amber-600">Growth</span>
                                </h3>
                                <p className="text-slate-600 text-sm sm:text-[15px] leading-[1.8] font-medium mb-8">
                                    Join regional logistics hubs, leverage collective freight-rate agreements, and receive real-time fraud advisories. Pincode Partner helps transporters and fleet operators compete on a national stage.
                                </p>
                            </div>
                            <Button variant="link" className="p-0 text-amber-600 font-black uppercase tracking-widest text-xs gap-2 group/btn hover:no-underline w-fit" asChild>
                                <Link href="/join-community">
                                    <span>Explore Benefits</span>
                                    <ArrowRight size={14} className="group-hover/btn:translate-x-1.5 transition-transform" />
                                </Link>
                            </Button>
                        </motion.div>
                    </div>

                    {/* Massive 3D CTA & Metrics Showcase Section (Zero Overlap Guaranteed) */}
                    <motion.div 
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="rounded-[2.8rem] p-6 sm:p-10 lg:p-14 border border-slate-200/90 bg-gradient-to-br from-[#ffffff] via-[#f8fbfe] to-[#edf4fc] shadow-[0_24px_60px_rgba(15,23,42,0.06),inset_0_1px_2px_rgba(255,255,255,0.9)] relative overflow-hidden"
                    >
                        {/* Internal Corner Atmospheric Glow */}
                        <div className="absolute -top-20 -right-20 w-80 h-80 bg-blue-200/35 rounded-full blur-[80px] pointer-events-none" />

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center relative z-10">
                            
                            {/* Left Messaging & CTAs - 7 columns */}
                            <div className="lg:col-span-7 flex flex-col justify-center pr-0 lg:pr-4">
                                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[10.5px] font-black uppercase tracking-widest text-[#1d4ed8] mb-4 w-fit shadow-xs">
                                    <Building2 size={13} />
                                    <span>LOGISTICS EMPOWERMENT</span>
                                </div>

                                <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-display font-black tracking-tight text-[#0b192c] mb-4 leading-[1.15]">
                                    Ready to join the <span className="text-[#2563eb] font-serif italic font-normal">movement?</span>
                                </h2>

                                <p className="text-slate-600 text-sm sm:text-base leading-[1.8] mb-8 font-medium max-w-xl">
                                    Become an integral part of India&apos;s largest verified logistics network. Establish verified trust, amplify shipper discovery, and open daily freight lanes.
                                </p>

                                <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
                                    {/* Register Button with 3D Motion Physics */}
                                    <motion.div
                                        whileHover={{ y: -4, scale: 1.02 }}
                                        whileTap={{ scale: 0.96 }}
                                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                                        className="shrink-0"
                                    >
                                        <Button 
                                            size="lg" 
                                            className="rounded-2xl h-13 sm:h-14 px-7 sm:px-8 font-black text-xs uppercase tracking-wider bg-[#2563eb] hover:bg-blue-700 text-white shadow-[0_10px_25px_rgba(37,99,235,0.3)] hover:shadow-[0_15px_30px_rgba(37,99,235,0.4)] transition-all flex items-center justify-center gap-2 border border-blue-400/40" 
                                            asChild
                                        >
                                            <Link href="/community/register">
                                                <span>Register Your Business</span>
                                                <ArrowRight size={16} />
                                            </Link>
                                        </Button>
                                    </motion.div>

                                    {/* Login Button with 3D Motion Physics */}
                                    <motion.div
                                        whileHover={{ y: -4, scale: 1.02 }}
                                        whileTap={{ scale: 0.96 }}
                                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                                        className="shrink-0"
                                    >
                                        <Button 
                                            size="lg" 
                                            className="rounded-2xl h-13 sm:h-14 px-7 sm:px-8 font-black text-xs uppercase tracking-wider bg-[#0b192c] hover:bg-[#132a4a] text-white shadow-[0_10px_25px_rgba(11,25,44,0.25)] hover:shadow-[0_15px_30px_rgba(11,25,44,0.35)] transition-all border border-slate-700/60" 
                                            asChild
                                        >
                                            <Link href="/login?type=business">
                                                Business Login
                                            </Link>
                                        </Button>
                                    </motion.div>
                                </div>
                            </div>

                            {/* Right 2x2 Elevated Stats Grid with Matching Color Border Physics */}
                            <div className="lg:col-span-5 w-full">
                                <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                                    {COMMUNITY_STATS.map((stat, i) => {
                                        const Icon = stat.icon;
                                        return (
                                            <motion.div 
                                                key={i} 
                                                whileHover={{ y: -6, scale: 1.02 }}
                                                transition={{ duration: 0.25 }}
                                                className={`p-4 sm:p-6 rounded-[2rem] bg-white border border-slate-200/90 text-center shadow-[0_8px_20px_rgba(15,23,42,0.03)] ${stat.hoverBorder} ${stat.hoverShadow} transition-all duration-300 flex flex-col items-center justify-center group relative overflow-hidden cursor-pointer`}
                                            >
                                                {/* Ambient Inner Glow on Hover */}
                                                <div className={`absolute -right-8 -top-8 w-20 h-20 ${stat.glow} rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`} />

                                                <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-3 border ${stat.iconStyle} shadow-xs group-hover:scale-110 group-hover:rotate-2 transition-transform duration-300 relative z-10`}>
                                                    <Icon size={20} strokeWidth={2.4} />
                                                </div>
                                                <div className="text-xl sm:text-2xl lg:text-3xl font-display font-black text-[#0b192c] mb-1 leading-none tracking-tight relative z-10">
                                                    {stat.value}
                                                </div>
                                                <div className="text-[9.5px] sm:text-[10px] uppercase tracking-widest text-slate-500 font-extrabold mt-1 relative z-10">
                                                    {stat.label}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>

                        </div>
                    </motion.div>

                </div>
            </main>

            <Footer />
        </div>
    );
}