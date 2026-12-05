





"use client";

import { useRef, useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { 
    Shield, 
    ShieldCheck, 
    Eye, 
    Cpu, 
    MapPin, 
    RefreshCw, 
    AlertTriangle, 
    CheckCircle2, 
    ArrowRight, 
    Sparkles, 
    Database, 
    Lock,
    ExternalLink
} from "lucide-react";
import Link from "next/link";

// Advanced True 3D Interactive Perspective Tilt Card
function PerspectiveTiltCard({ 
    children, 
    className = "", 
    glowClass = "bg-blue-300/40" 
}: { 
    children: React.ReactNode; 
    className?: string; 
    glowClass?: string;
}) {
    const cardRef = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x, { stiffness: 350, damping: 25 });
    const mouseYSpring = useSpring(y, { stiffness: 350, damping: 25 });

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["9.5deg", "-9.5deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-9.5deg", "9.5deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            className={`relative group ${className}`}
        >
            <div style={{ transform: "translateZ(30px)" }} className="h-full w-full">
                {children}
            </div>
            
            {/* Ambient Radial Hover Glow */}
            <div className={`absolute -right-6 -top-6 w-36 h-36 ${glowClass} rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none -z-10`} />
            
            {/* Dynamic Glass Sheen on Hover */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none z-20" />
        </motion.div>
    );
}

const PILLARS = [
    {
        num: "01",
        title: "Community Vigilance",
        desc: "Over 10 million monthly active visitors serve as real-world monitors. Error reports trigger immediate priority flagging for rapid human validation.",
        icon: Eye,
        accent: "text-blue-600",
        numColor: "text-slate-400 group-hover:text-blue-600 group-hover:drop-shadow-[0_4px_14px_rgba(37,99,235,0.28)]",
        iconBg: "bg-blue-50 border-blue-200 group-hover:bg-[#2563eb] group-hover:text-white group-hover:border-blue-500",
        cardBg: "hover:bg-gradient-to-b hover:from-white hover:to-blue-50/60 hover:border-blue-400 hover:shadow-[0_22px_48px_rgba(37,99,235,0.15)]",
        glow: "bg-blue-300/40",
        badge: "CROWD VIGILANCE",
        badgeClass: "text-[#2563eb] bg-blue-50 border-blue-200/80 group-hover:bg-blue-100"
    },
    {
        num: "02",
        title: "AI Synchronization",
        desc: "Our neural monitoring engine flags sudden anomalous review velocity, bot traffic surges, and duplicate text patterns across listings.",
        icon: Cpu,
        accent: "text-purple-600",
        numColor: "text-slate-400 group-hover:text-purple-600 group-hover:drop-shadow-[0_4px_14px_rgba(147,51,234,0.28)]",
        iconBg: "bg-purple-50 border-purple-200 group-hover:bg-purple-600 group-hover:text-white group-hover:border-purple-500",
        cardBg: "hover:bg-gradient-to-b hover:from-white hover:to-purple-50/60 hover:border-purple-400 hover:shadow-[0_22px_48px_rgba(147,51,234,0.15)]",
        glow: "bg-purple-300/40",
        badge: "NEURAL ENGINE",
        badgeClass: "text-purple-600 bg-purple-50 border-purple-200/80 group-hover:bg-purple-100"
    },
    {
        num: "03",
        title: "Physical Integrity",
        desc: "GPS geofencing and geospatial mapping verify exact warehouse, hub and depot coordinates. Relocations automatically pause verified badges until re-inspection.",
        icon: MapPin,
        accent: "text-emerald-600",
        numColor: "text-slate-400 group-hover:text-emerald-600 group-hover:drop-shadow-[0_4px_14px_rgba(16,185,129,0.28)]",
        iconBg: "bg-emerald-50 border-emerald-200 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-500",
        cardBg: "hover:bg-gradient-to-b hover:from-white hover:to-emerald-50/60 hover:border-emerald-400 hover:shadow-[0_22px_48px_rgba(16,185,129,0.15)]",
        glow: "bg-emerald-300/40",
        badge: "GPS ENFORCEMENT",
        badgeClass: "text-emerald-600 bg-emerald-50 border-emerald-200/80 group-hover:bg-emerald-100"
    },
    {
        num: "04",
        title: "Recursive Audits",
        desc: "Periodic automated validation pings confirm active phone lines and operational hours. Stale profiles transition to 'Audit Pending'.",
        icon: RefreshCw,
        accent: "text-amber-600",
        numColor: "text-slate-400 group-hover:text-amber-600 group-hover:drop-shadow-[0_4px_14px_rgba(217,119,6,0.28)]",
        iconBg: "bg-amber-50 border-amber-200 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-500",
        cardBg: "hover:bg-gradient-to-b hover:from-white hover:to-amber-50/60 hover:border-amber-400 hover:shadow-[0_22px_48px_rgba(217,119,6,0.15)]",
        glow: "bg-amber-300/40",
        badge: "CONTINUOUS AUDIT",
        badgeClass: "text-amber-600 bg-amber-50 border-amber-200/80 group-hover:bg-amber-100"
    }
];

export default function AccuracyShieldClient() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <div className="min-h-screen bg-white text-[#0b192c] selection:bg-blue-100 selection:text-[#2563eb] relative overflow-hidden">
            <Navbar />

            {/* Multi-layer Ambient Geometric Floating Discs */}
            {mounted && (
                <>
                    <motion.div 
                        animate={{ y: [0, -12, 0], scale: [1, 1.03, 1] }}
                        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-20 -right-12 w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-[#cadbec]/55 pointer-events-none -z-0 blur-sm" 
                    />
                    <motion.div 
                        animate={{ y: [0, 15, 0], scale: [1, 1.04, 1] }}
                        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                        className="absolute top-[35%] -left-16 w-68 sm:w-88 h-68 sm:h-88 rounded-full bg-[#d2e2f0]/50 pointer-events-none -z-0 blur-sm" 
                    />
                    <motion.div 
                        animate={{ y: [0, -14, 0], x: [0, 10, 0] }}
                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                        className="absolute bottom-40 -right-16 w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-[#d6e5f3]/45 pointer-events-none -z-0 blur-sm" 
                    />
                </>
            )}

            <main className="pt-28 sm:pt-36 pb-24 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1360px]">
                    
                    {/* Header Section */}
                    <div className="max-w-4xl mx-auto text-center mb-16 sm:mb-20">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#1d4ed8] shadow-xs mb-5"
                        >
                            <Shield size={13} className="text-[#2563eb]" />
                            <span>ZERO-TOLERANCE TRUST PROTOCOL</span>
                        </motion.div>
                        
                        <motion.h1 
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-3xl sm:text-5xl lg:text-6xl font-display font-black text-[#0b192c] uppercase tracking-tight leading-[1.1] mb-5"
                        >
                            The <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">Accuracy Shield</span>
                        </motion.h1>
                        
                        <motion.p 
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium"
                        >
                            Trust is not an afterthought; it is our foundation. The Pincode Partner Accuracy Shield is a multi-layered verification architecture ensuring pure data integrity across India's logistics network.
                        </motion.p>
                    </div>

                    {/* Mission Focus Banner with 3D Depth */}
                    <motion.div 
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45 }}
                        className="mb-16 sm:mb-20"
                    >
                        <PerspectiveTiltCard
                            glowClass="bg-blue-300/40"
                            className="p-8 sm:p-12 rounded-[2.8rem] bg-gradient-to-r from-blue-50/70 via-white to-slate-50/80 border border-slate-200/90 shadow-[0_12px_36px_rgba(15,23,42,0.04)] hover:border-blue-300 hover:shadow-[0_20px_45px_rgba(37,99,235,0.1)] transition-all duration-300"
                        >
                            <div className="max-w-3xl mx-auto text-center space-y-4">
                                <span className="text-[10px] font-black uppercase tracking-widest text-[#2563eb] bg-white px-3 py-1 rounded-full border border-blue-200/80 shadow-xs inline-block">
                                    OUR CORE COMMITMENT
                                </span>
                                <h2 className="text-xl sm:text-2xl lg:text-3xl font-display font-black text-[#0b192c] leading-snug">
                                    Proximity Meets Authenticity Without Middlemen Distortions
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                                    Every shipper deserves to locate verified transporters, courier partners and warehouses without dead-end phone lines, phantom addresses, or paywalled manipulation. We cross-verify commercial registration against ground reality every single day.
                                </p>
                            </div>
                        </PerspectiveTiltCard>
                    </motion.div>

                    {/* Dual Strategy: Dignity of Data & Fraud Prevention */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 mb-20 sm:mb-28 items-stretch">
                        
                        {/* Dignity of Data */}
                        <PerspectiveTiltCard
                            glowClass="bg-blue-300/40"
                            className="h-full p-8 sm:p-10 rounded-[2.8rem] bg-gradient-to-b from-white via-white to-blue-50/50 border border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)] hover:border-blue-400 hover:shadow-[0_20px_48px_rgba(37,99,235,0.12)] transition-all duration-300 cursor-pointer"
                        >
                            <div className="space-y-6">
                                <div>
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-black uppercase tracking-widest text-[#2563eb] mb-3">
                                        <Database size={11} />
                                        <span>DATA INTEGRITY</span>
                                    </div>
                                    <h2 className="text-2xl sm:text-3xl font-display font-black text-[#0b192c] uppercase tracking-tight">
                                        Dignity of <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">Data</span>
                                    </h2>
                                    <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1 leading-relaxed">
                                        In an era of unchecked noise, verified data is a matter of respect for human time:
                                    </p>
                                </div>

                                <div className="space-y-3.5 pt-2">
                                    {[
                                        { title: "Active Telephony Validation", desc: "Phone numbers that repeatedly fail connection are flagged and hidden until merchant re-confirmation." },
                                        { title: "Real-time Timings Sync", desc: "Festive schedules and operating hours are verified with owners to prevent wasted foot visits." },
                                        { title: "Audited 'Last Updated' Timestamp", desc: "Every profile timestamp represents true verification, never an algorithmic placeholder." }
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-blue-200 transition-colors">
                                            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 text-[#2563eb]">
                                                <CheckCircle2 size={16} />
                                            </div>
                                            <div>
                                                <h4 className="font-display font-black text-sm text-[#0b192c] mb-0.5">{item.title}</h4>
                                                <p className="text-xs text-slate-600 font-medium leading-relaxed">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </PerspectiveTiltCard>

                        {/* Fraud Prevention */}
                        <PerspectiveTiltCard
                            glowClass="bg-purple-300/40"
                            className="h-full p-8 sm:p-10 rounded-[2.8rem] bg-gradient-to-b from-white via-white to-purple-50/40 border border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.05)] hover:border-purple-400 hover:shadow-[0_20px_48px_rgba(147,51,234,0.12)] transition-all duration-300 cursor-pointer"
                        >
                            <div className="space-y-6">
                                <div>
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-[10px] font-black uppercase tracking-widest text-purple-600 mb-3">
                                        <Lock size={11} />
                                        <span>ACTIVE DEFENSE</span>
                                    </div>
                                    <h2 className="text-2xl sm:text-3xl font-display font-black text-[#0b192c] uppercase tracking-tight">
                                        Fraud <span className="text-purple-600 font-serif italic normal-case font-bold tracking-normal">Prevention</span>
                                    </h2>
                                    <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1 leading-relaxed">
                                        Automated barriers protecting India's logistics partners and shippers from bad actors:
                                    </p>
                                </div>

                                <div className="space-y-3.5 pt-2">
                                    {[
                                        { title: "Review Velocity Scrubbing", desc: "Sudden spikes in synthetic reviews trigger instant shadow-bans and manual forensic audit." },
                                        { title: "Trade Identity Locking", desc: "Profiles bound to official trade identifiers cannot be hijacked by fraudulent impostors." },
                                        { title: "Strict Duplicate Purging", desc: "Redundant listings created to game algorithmic discovery are identified and merged." }
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-purple-200 transition-colors">
                                            <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center shrink-0 text-purple-600">
                                                <ShieldCheck size={16} />
                                            </div>
                                            <div>
                                                <h4 className="font-display font-black text-sm text-[#0b192c] mb-0.5">{item.title}</h4>
                                                <p className="text-xs text-slate-600 font-medium leading-relaxed">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </PerspectiveTiltCard>

                    </div>

                    {/* Section Title: The Four Pillars */}
                    <div className="text-center mb-12 sm:mb-16">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[10px] font-black uppercase tracking-widest text-[#2563eb] mb-3">
                            <Sparkles size={11} className="text-amber-500 fill-amber-500" />
                            <span>QUAD-LAYER VERIFICATION</span>
                        </div>
                        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-display font-black text-[#0b192c] uppercase tracking-tight">
                            The Four Pillars of <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">Protection</span>
                        </h2>
                    </div>

                    {/* 4 Pillars Advanced 3D Quadrant */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20 sm:mb-28">
                        {PILLARS.map((pillar, i) => (
                            <motion.div
                                key={pillar.num}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.45, delay: i * 0.08 }}
                                className="h-full"
                            >
                                <PerspectiveTiltCard
                                    glowClass={pillar.glow}
                                    className={`h-full p-7 sm:p-8 rounded-[2.2rem] bg-white border border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)] ${pillar.cardBg} transition-all duration-500 flex flex-col justify-between cursor-pointer`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between mb-6">
                                            <div className={`w-13 h-13 rounded-2xl flex items-center justify-center border shadow-xs transition-all duration-300 group-hover:scale-110 ${pillar.iconBg} ${pillar.accent}`}>
                                                <pillar.icon size={24} strokeWidth={2.4} />
                                            </div>
                                            <span className={`text-4xl font-display font-black transition-all duration-300 tracking-tight ${pillar.numColor}`}>
                                                {pillar.num}
                                            </span>
                                        </div>

                                        <span className={`inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border mb-2.5 transition-colors ${pillar.badgeClass}`}>
                                            {pillar.badge}
                                        </span>

                                        <h3 className="text-xl font-display font-black text-[#0b192c] mb-2.5 group-hover:text-[#2563eb] transition-colors tracking-tight">
                                            {pillar.title}
                                        </h3>
                                        <p className="text-xs sm:text-[13px] text-slate-600 leading-[1.7] font-medium">
                                            {pillar.desc}
                                        </p>
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-black uppercase tracking-wider text-[#2563eb]">
                                        <span>ACTIVE DEFENSE</span>
                                        <CheckCircle2 size={13} className="text-emerald-500" />
                                    </div>
                                </PerspectiveTiltCard>
                            </motion.div>
                        ))}
                    </div>

                    {/* Join the Vigilance 3D CTA Dock */}
                    <motion.div 
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="p-8 sm:p-14 rounded-[3rem] bg-gradient-to-r from-blue-50/90 via-white to-indigo-50/90 border border-slate-200/90 shadow-[0_18px_48px_rgba(15,23,42,0.06)] text-center relative overflow-hidden"
                    >
                        <div className="max-w-2xl mx-auto space-y-5 relative z-10">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-200 text-[10px] font-black uppercase tracking-widest text-[#2563eb] shadow-xs">
                                <AlertTriangle size={11} className="text-amber-500 fill-amber-500" />
                                <span>COMMUNITY-POWERED TRANSPARENCY</span>
                            </span>
                            
                            <h2 className="text-3xl sm:text-5xl font-display font-black text-[#0b192c] uppercase tracking-tight leading-tight">
                                Help Us Keep <br />
                                <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">Bharat&apos;s Data Clean</span>
                            </h2>
                            
                            <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-xl mx-auto leading-relaxed">
                                Spotted an outdated address, incorrect phone number, or duplicate listing? Submit a quick community report to protect fellow shippers.
                            </p>
                            
                            <div className="pt-3">
                                <Link 
                                    href="/support"
                                    className="inline-flex items-center gap-2 rounded-2xl h-14 px-10 font-display font-black text-xs sm:text-sm uppercase tracking-wider bg-[#2563eb] hover:bg-blue-700 text-white shadow-[0_12px_28px_rgba(37,99,235,0.28)] hover:shadow-[0_16px_36px_rgba(37,99,235,0.38)] hover:-translate-y-0.5 active:translate-y-0 transition-all border border-blue-400/40"
                                >
                                    <span>Report a Data Discrepancy</span>
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </motion.div>

                </div>
            </main>

            <Footer />
        </div>
    );
}