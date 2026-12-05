



"use client";

import { useEffect, useState, useRef } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { 
    Building2, Search, Users, MapPin, MessageSquare, 
    BarChart3, ShieldCheck, Zap, Sparkles, ArrowRight,
    CheckCircle2, Shield, Check, Activity, TrendingUp,
    PhoneCall, Star, Award, ShieldAlert
} from "lucide-react";
import Link from "next/link";

// True 3D Tilt Card Component for Features and Cards
function PerspectiveCard({ children, className = "", glowClass = "bg-blue-100/50" }: { children: React.ReactNode, className?: string, glowClass?: string }) {
    const cardRef = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x, { stiffness: 350, damping: 25 });
    const mouseYSpring = useSpring(y, { stiffness: 350, damping: 25 });

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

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
            {/* Ambient dynamic radial sheen on mouse hover */}
            <div className={`absolute -right-8 -top-8 w-28 h-28 ${glowClass} rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10`} />
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none z-20" />
        </motion.div>
    );
}

const features = [
    {
        title: "Digital Business Identity",
        desc: "Create a professional digital presence for your logistics business. Share your lanes, fleet, contact details, and services with thousands of verified shippers.",
        icon: Building2,
        iconColor: "text-blue-600 bg-blue-50 border-blue-200/80 group-hover:bg-[#2563eb] group-hover:text-white",
        hoverBorder: "hover:border-blue-400",
        hoverShadow: "hover:shadow-[0_22px_45px_rgba(37,99,235,0.16)]",
        glow: "bg-blue-100/60",
        titleHover: "group-hover:text-[#2563eb]",
    },
    {
        title: "Swadeshi Trust Badge",
        desc: "Get verified by Pincode Partner. A verified badge builds immediate trust and credibility with shippers looking for authentic, reliable logistics partners.",
        icon: ShieldCheck,
        iconColor: "text-emerald-600 bg-emerald-50 border-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white",
        hoverBorder: "hover:border-emerald-400",
        hoverShadow: "hover:shadow-[0_22px_45px_rgba(16,185,129,0.16)]",
        glow: "bg-emerald-100/60",
        titleHover: "group-hover:text-emerald-600",
    },
    {
        title: "Interactive Map Visibility",
        desc: "Appear on our high-speed interactive map. Allow shippers to discover your depot, warehouse, or hub location and navigate directly to it.",
        icon: MapPin,
        iconColor: "text-rose-600 bg-rose-50 border-rose-200/80 group-hover:bg-rose-600 group-hover:text-white",
        hoverBorder: "hover:border-rose-400",
        hoverShadow: "hover:shadow-[0_22px_45px_rgba(244,63,94,0.16)]",
        glow: "bg-rose-100/60",
        titleHover: "group-hover:text-rose-600",
    },
    {
        title: "Direct Customer Inquiries",
        desc: "Receive calls and messages directly from potential leads. Connect with shippers at the exact moment they are looking for a transporter or courier partner.",
        icon: MessageSquare,
        iconColor: "text-purple-600 bg-purple-50 border-purple-200/80 group-hover:bg-purple-600 group-hover:text-white",
        hoverBorder: "hover:border-purple-400",
        hoverShadow: "hover:shadow-[0_22px_45px_rgba(168,85,247,0.16)]",
        glow: "bg-purple-100/60",
        titleHover: "group-hover:text-purple-600",
    },
    {
        title: "Category Optimization",
        desc: "List your business in specialized logistics categories (Freight, Courier, Warehousing, Fleet Rental, etc.) to ensure you appear in relevant searches.",
        icon: Search,
        iconColor: "text-amber-600 bg-amber-50 border-amber-200/80 group-hover:bg-amber-600 group-hover:text-white",
        hoverBorder: "hover:border-amber-400",
        hoverShadow: "hover:shadow-[0_22px_45px_rgba(245,158,11,0.16)]",
        glow: "bg-amber-100/60",
        titleHover: "group-hover:text-amber-600",
    },
    {
        title: "Business Insights",
        desc: "Understand your growth. Track how many shippers are viewing your profile and interacting with your logistics listings in real-time.",
        icon: BarChart3,
        iconColor: "text-cyan-600 bg-cyan-50 border-cyan-200/80 group-hover:bg-cyan-600 group-hover:text-white",
        hoverBorder: "hover:border-cyan-400",
        hoverShadow: "hover:shadow-[0_22px_45px_rgba(6,182,212,0.16)]",
        glow: "bg-cyan-100/60",
        titleHover: "group-hover:text-cyan-600",
    }
];

const steps = [
    {
        step: "01",
        title: "Join the Community",
        desc: "Register your account on the Pincode Partner Community Portal to begin your verified digital journey.",
        icon: Users,
        color: "text-blue-600 bg-blue-50 border-blue-200",
        border: "hover:border-blue-400"
    },
    {
        step: "02",
        title: "List Your Business",
        desc: "Provide accurate operational details, upload store photos, and pin your exact coordinates on the map.",
        icon: MapPin,
        color: "text-indigo-600 bg-indigo-50 border-indigo-200",
        border: "hover:border-indigo-400"
    },
    {
        step: "03",
        title: "Get Pincode Partner Verified",
        desc: "Our verification team validates your documents to grant the coveted Pincode Partner Swadeshi Trust Seal.",
        icon: ShieldCheck,
        color: "text-emerald-600 bg-emerald-50 border-emerald-200",
        border: "hover:border-emerald-400"
    }
];

export default function BusinessExploreClient() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <div 
            suppressHydrationWarning
            className="min-h-screen bg-white relative overflow-hidden select-none text-[#0b192c] font-sans antialiased selection:bg-blue-100 selection:text-[#2563eb]"
        >
            {/* Safe Client Only Cursor Glow */}
            {mounted && <CursorGlow />}

            {/* Ambient Multi-layer 3D Geometric Discs */}
            <motion.div 
                animate={{ y: [0, -18, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-12 -right-14 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-[#cadbec]/75 pointer-events-none -z-0 blur-[2px]" 
            />
            <motion.div 
                animate={{ y: [0, 22, 0], scale: [1, 1.08, 1] }}
                transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute top-[22%] -left-24 w-80 sm:w-[420px] h-80 sm:h-[420px] rounded-full bg-[#d2e2f0]/65 pointer-events-none -z-0 blur-[2px]" 
            />
            <motion.div 
                animate={{ y: [0, -25, 0], x: [0, 15, 0] }}
                transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                className="absolute top-[52%] -right-28 w-80 sm:w-[440px] h-80 sm:h-[440px] rounded-full bg-[#d6e5f3]/65 pointer-events-none -z-0 blur-[2px]" 
            />
            <motion.div 
                animate={{ y: [0, 15, 0], scale: [1, 1.04, 1] }}
                transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-20 -left-16 w-60 sm:w-80 h-60 sm:h-80 rounded-full bg-[#cee0f0]/60 pointer-events-none -z-0" 
            />

            <Navbar />

            <main className="pt-28 sm:pt-36 lg:pt-40 relative z-10">
                {/* Hero Section */}
                <section className="relative pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8">
                    <div className="container mx-auto max-w-7xl">
                        
                        {/* Top Roadmap Tag Rule */}
                        <div className="flex items-center justify-center gap-4 sm:gap-8 mb-8 sm:mb-12">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-300 to-blue-500" />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.94 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5 }}
                                className="text-center px-4"
                            >
                                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#1d4ed8] shadow-xs">
                                    <Sparkles size={12} className="text-amber-500 fill-amber-500" />
                                    <span>FOR AUTHENTIC INDIAN LOGISTICS BUSINESSES</span>
                                </span>
                            </motion.div>
                            <div className="h-px flex-1 bg-gradient-to-l from-transparent via-blue-300 to-blue-500" />
                        </div>

                        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
                            
                            {/* Left Hero Content with 3D Entrance */}
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.7, ease: "easeOut" }}
                                className="lg:col-span-7 space-y-6 text-center lg:text-left"
                            >
                                <h1 className="text-3xl sm:text-5xl lg:text-[64px] font-display font-black text-[#0b192c] uppercase tracking-tight leading-[1.08]">
                                    Put Your Business <br className="hidden sm:inline" />
                                    <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">On The Map</span>
                                </h1>

                                <p className="text-sm sm:text-base lg:text-[17.5px] text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-[1.8] font-medium">
                                    Pincode Partner is on a mission to organize India&apos;s logistics and freight network. Build a certified digital identity, showcase verified credentials, and reach high-intent shippers along your lanes.
                                </p>

                                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                                    <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
                                        <Link 
                                            href="/community/register" 
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2563eb] hover:bg-blue-700 text-white font-display font-black text-xs uppercase tracking-wider shadow-[0_12px_30px_rgba(37,99,235,0.3)] hover:shadow-[0_18px_40px_rgba(37,99,235,0.42)] transition-all border border-blue-400/40"
                                        >
                                            <span>Register My Business</span>
                                            <ArrowRight size={16} />
                                        </Link>
                                    </motion.div>

                                    <motion.div whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
                                        <Link 
                                            href="/why-logistics" 
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-[#0b192c] font-display font-black text-xs uppercase tracking-wider shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:border-blue-300 hover:text-[#2563eb] transition-all"
                                        >
                                            <span>Why Choose Logistics?</span>
                                        </Link>
                                    </motion.div>
                                </div>
                            </motion.div>

                            {/* Right PRO 3D Authenticated Growth Card with Dynamic Hover Background */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className="lg:col-span-5 relative perspective-1000"
                            >
                                <PerspectiveCard 
                                    className="rounded-[3rem] p-8 sm:p-10 bg-gradient-to-b from-white via-white to-blue-50/70 border border-slate-200/90 hover:border-blue-400 shadow-[0_20px_50px_rgba(15,23,42,0.08)] hover:shadow-[0_30px_70px_rgba(37,99,235,0.18)] transition-all duration-500 overflow-hidden cursor-pointer"
                                    glowClass="bg-blue-300/40"
                                >
                                    {/* Dynamic Background Mesh Grid Glow */}
                                    <div className="absolute inset-0 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:16px_16px] opacity-10 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none" />
                                    
                                    {/* Hover Interactive Radial Gradient Spill */}
                                    <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-gradient-to-br from-blue-400/20 via-indigo-500/20 to-transparent rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                                    <div className="relative z-10 text-center space-y-5">
                                        
                                        {/* 3D Floating Rotating Halo */}
                                        <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                                            <motion.div 
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                                                className="absolute inset-0 rounded-3xl border-2 border-dashed border-blue-400/50 group-hover:border-blue-600 transition-colors"
                                            />
                                            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-[#2563eb] group-hover:bg-[#2563eb] group-hover:text-white flex items-center justify-center shadow-md transition-all duration-500 group-hover:scale-110">
                                                <Shield size={32} strokeWidth={2.4} />
                                            </div>
                                        </div>

                                        <h3 className="text-2xl sm:text-3xl font-display font-black text-[#0b192c] tracking-tight group-hover:text-[#2563eb] transition-colors">
                                            Authenticated Growth
                                        </h3>

                                        <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                                            Every business on Pincode Partner undergoes strict physical and digital audits. We build a bulletproof trust ecosystem for transporters, fleet operators, warehouses, and the shippers who rely on them.
                                        </p>

                                        {/* Floating Trust Badge with Depth */}
                                        <motion.div 
                                            animate={{ y: [0, -8, 0] }}
                                            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                                            className="mt-6 inline-flex items-center gap-3.5 px-6 py-3.5 rounded-2xl bg-white border border-emerald-200/90 shadow-[0_14px_35px_rgba(16,185,129,0.18)] text-left group-hover:border-emerald-400 transition-colors"
                                        >
                                            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 shadow-xs group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                                                <CheckCircle2 size={24} strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                                    <p className="text-[10px] uppercase font-black text-emerald-600 tracking-wider">VERIFIED MERCHANT</p>
                                                </div>
                                                <p className="text-xs font-black text-[#0b192c]">Pincode Partner SWADESHI SEAL</p>
                                            </div>
                                        </motion.div>
                                    </div>
                                </PerspectiveCard>
                            </motion.div>

                        </div>
                    </div>
                </section>

                {/* Mission Statement Strip */}
                <section className="py-16 sm:py-20 bg-gradient-to-r from-blue-50/70 via-slate-50/80 to-indigo-50/70 border-y border-slate-200/80 relative">
                    <div className="container mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-4">
                        <motion.span 
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-blue-200/70 text-[10px] font-black uppercase tracking-widest text-[#2563eb] shadow-xs"
                        >
                            <Zap size={11} className="text-amber-500 fill-amber-500" />
                            <span>OUR CORE COMMITMENT</span>
                        </motion.span>
                        <motion.h2 
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.1 }}
                            className="text-2xl sm:text-4xl font-display font-black text-[#0b192c] tracking-tight"
                        >
                            Empowering Bharat&apos;s Logistics Partners
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                            className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-3xl mx-auto"
                        >
                            Our goal is to bring the authentic Swadeshi spirit into the digital age. By listing on Pincode Partner, you aren&apos;t just registering a web link—you become a recognized pillar in India&apos;s trusted logistics network.
                        </motion.p>
                    </div>
                </section>

                {/* Features Grid with 3D Tilt Cards */}
                <section className="py-24 sm:py-32 container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16 sm:mb-20 space-y-3.5 max-w-3xl mx-auto">
                        <motion.h2 
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="text-3xl sm:text-5xl font-display font-black text-[#0b192c] uppercase tracking-tight"
                        >
                            Tools for Your <span className="text-[#2563eb] font-serif italic normal-case font-bold">Success</span>
                        </motion.h2>
                        <motion.p 
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.1 }}
                            className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed"
                        >
                            A purpose-built suite of discovery and verification tools designed to bring verified shipper enquiries and booking leads directly to you.
                        </motion.p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                        {features.map((feature, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.08 }}
                            >
                                <PerspectiveCard
                                    glowClass={feature.glow}
                                    className={`h-full flex flex-col justify-between rounded-[2.5rem] p-7 sm:p-8 border border-slate-200/90 bg-gradient-to-b from-white via-white to-[#fbfdff] ${feature.hoverBorder} shadow-[0_10px_30px_rgba(15,23,42,0.04)] ${feature.hoverShadow} transition-all duration-300 overflow-hidden cursor-pointer`}
                                >
                                    <div>
                                        <div className="flex items-center gap-3.5 mb-5">
                                            <div className={`w-12 h-12 rounded-2xl flex shrink-0 items-center justify-center transition-all duration-300 border shadow-xs ${feature.iconColor} group-hover:scale-110 group-hover:rotate-2`}>
                                                <feature.icon size={22} strokeWidth={2.4} />
                                            </div>
                                            <h3 className={`font-display font-black text-base sm:text-lg text-[#0b192c] tracking-tight leading-snug ${feature.titleHover} transition-colors duration-300`}>
                                                {feature.title}
                                            </h3>
                                        </div>
                                        <p className="text-xs sm:text-[13.5px] leading-[1.75] text-slate-600 font-medium">
                                            {feature.desc}
                                        </p>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-[#2563eb]">
                                        <span className="group-hover:tracking-widest transition-all duration-300">EXPLORE FEATURE</span>
                                        <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </PerspectiveCard>
                            </motion.div>
                        ))}
                    </div>

                    {/* Pro Dashboard Preview & 4-Quadrant 3D Section */}
                    <div className="mt-28 sm:mt-36 grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
                        <div className="lg:col-span-6 relative group">
                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                className="relative rounded-[2.8rem] overflow-hidden border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.12)] bg-slate-900 aspect-[4/3]"
                            >
                                <Image
                                    src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1000"
                                    alt="Business Dashboard"
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                    className="object-cover brightness-90 group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0b192c] via-[#0b192c]/40 to-transparent flex flex-col justify-end p-8 sm:p-10">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300">Live Analytics Suite</span>
                                    </div>
                                    <h4 className="text-xl sm:text-2xl font-display font-black text-white mb-1">Partner Command Center</h4>
                                    <p className="text-white/70 text-xs sm:text-sm font-medium">Manage your fleet and services, track lead calls, and update operation hours with ease.</p>
                                </div>
                            </motion.div>
                        </div>

                        {/* Highly Elevated "Digitally Reimagined" & 4-Quadrant Cards */}
                        <div className="lg:col-span-6 space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[10px] font-black uppercase tracking-widest text-[#2563eb]">
                                <BarChart3 size={12} />
                                <span>CENTRALIZED MANAGEMENT</span>
                            </div>
                            <h2 className="text-2xl sm:text-4xl font-display font-black text-[#0b192c] uppercase tracking-tight leading-snug">
                                Your Business, <br />
                                <span className="text-[#2563eb] font-serif italic normal-case font-bold">Digitally Reimagined</span>
                            </h2>
                            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                                We furnish every onboarded logistics partner with an executive portal. Maintain real-time fleet and lane updates, capture high-conversion shipper inquiries, and protect your digital reputation with verified feedback.
                            </p>

                            {/* 4 Interactive 3D Status Badges */}
                            <div className="grid grid-cols-2 gap-4 pt-2">
                                {[
                                    { label: "Profile Views", value: "Real-time", icon: Activity, iconColor: "text-blue-600 bg-blue-50 border-blue-200", hoverShadow: "hover:shadow-blue-500/10" },
                                    { label: "Lead Tracking", value: "Instant", icon: TrendingUp, iconColor: "text-emerald-600 bg-emerald-50 border-emerald-200", hoverShadow: "hover:shadow-emerald-500/10" },
                                    { label: "Direct Calling", value: "Enabled", icon: PhoneCall, iconColor: "text-purple-600 bg-purple-50 border-purple-200", hoverShadow: "hover:shadow-purple-500/10" },
                                    { label: "Trust Score", value: "Verified", icon: Award, iconColor: "text-amber-600 bg-amber-50 border-amber-200", hoverShadow: "hover:shadow-amber-500/10" }
                                ].map((stat, i) => (
                                    <motion.div 
                                        key={i} 
                                        whileHover={{ y: -4, scale: 1.02 }}
                                        transition={{ type: "spring", stiffness: 400, damping: 20 }}
                                        className={`p-5 rounded-[1.8rem] bg-gradient-to-b from-white to-[#fbfdff] border border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)] ${stat.hoverShadow} hover:border-slate-300 transition-all cursor-pointer group`}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-2xs ${stat.iconColor} group-hover:scale-110 transition-transform`}>
                                                <stat.icon size={17} strokeWidth={2.4} />
                                            </div>
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        </div>
                                        <div className="text-[10.5px] font-black uppercase tracking-wider text-slate-400 mb-0.5">{stat.label}</div>
                                        <div className="text-xl sm:text-2xl font-display font-black text-[#0b192c] group-hover:text-[#2563eb] transition-colors">{stat.value}</div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* How It Works (Step Workflow with 3D Float) */}
                <section className="py-24 sm:py-32 bg-gradient-to-b from-blue-50/40 via-white to-white border-y border-slate-200/80">
                    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16 sm:mb-20 space-y-3.5 max-w-2xl mx-auto">
                            <h2 className="text-3xl sm:text-5xl font-display font-black text-[#0b192c] uppercase tracking-tight">
                                Your Path to <span className="text-[#2563eb] font-serif italic normal-case font-bold">Verification</span>
                            </h2>
                            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                                A simple 3-step structured process to establish your authorized presence as a logistics partner on Pincode Partner.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                            {steps.map((step, i) => (
                                <motion.div 
                                    key={i} 
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: i * 0.12 }}
                                    whileHover={{ y: -8, scale: 1.02 }}
                                    className={`p-8 rounded-[2.5rem] bg-white border border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.04)] ${step.border} hover:shadow-[0_20px_45px_rgba(37,99,235,0.12)] transition-all duration-300 flex flex-col items-center text-center relative group cursor-pointer`}
                                >
                                    <div className={`w-18 h-18 rounded-3xl flex items-center justify-center mb-6 border shadow-xs ${step.color} group-hover:scale-110 transition-transform duration-300`}>
                                        <step.icon size={30} strokeWidth={2.4} />
                                    </div>
                                    <span className="text-[11px] font-black uppercase tracking-widest text-[#2563eb] mb-1.5">STEP {step.step}</span>
                                    <h3 className="text-lg sm:text-xl font-display font-black text-[#0b192c] mb-3 group-hover:text-[#2563eb] transition-colors">{step.title}</h3>
                                    <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">{step.desc}</p>
                                </motion.div>
                            ))}
                        </div>

                        <div className="mt-16 sm:mt-20 text-center">
                            <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.98 }} className="inline-block">
                                <Link 
                                    href="/community/register" 
                                    className="inline-flex items-center gap-2 px-9 py-4 rounded-2xl bg-[#2563eb] hover:bg-blue-700 text-white font-display font-black text-xs sm:text-sm uppercase tracking-wider shadow-[0_12px_28px_rgba(37,99,235,0.28)] hover:shadow-[0_16px_36px_rgba(37,99,235,0.38)] transition-all border border-blue-400/40"
                                >
                                    <span>Start Your Registration</span>
                                    <ArrowRight size={16} />
                                </Link>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Trust & Transparency - PRO LEVEL COMMITMENT CARD */}
                <section className="py-24 sm:py-32 container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
                        <div className="lg:col-span-7 space-y-6">
                            <span className="text-[#2563eb] font-black text-[11px] uppercase tracking-[0.25em]">TRUST &amp; TRANSPARENCY</span>
                            <h2 className="text-3xl sm:text-5xl font-display font-black text-[#0b192c] uppercase tracking-tight leading-tight">
                                Building a <br />
                                <span className="text-[#2563eb] font-serif italic normal-case font-bold">Verified Network</span>
                            </h2>
                            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                                At Pincode Partner, we prioritize authenticity over inflated volume. Every listing is audited for genuine physical existence, giving shippers dependable access to verified transporters and fleet operators.
                            </p>

                            <div className="space-y-3.5 pt-2">
                                {[
                                    "Zero fake automated bot accounts",
                                    "Physical & digital verification of documentation",
                                    "Strict coordinate-based map pinning for accurate transit",
                                    "Unmediated direct contact lines with logistics partners"
                                ].map((item, i) => (
                                    <motion.div 
                                        key={i} 
                                        whileHover={{ x: 4 }}
                                        className="flex items-center gap-3.5 font-semibold text-xs sm:text-sm text-[#0b192c]"
                                    >
                                        <div className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Check size={13} strokeWidth={3} />
                                        </div>
                                        <span>{item}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Elevated Pro Commitment to Authenticity 3D Box */}
                        <div className="lg:col-span-5">
                            <PerspectiveCard 
                                className="rounded-[3rem] p-9 sm:p-11 bg-gradient-to-br from-white via-white to-blue-50/70 border border-slate-200/90 hover:border-blue-400 shadow-[0_20px_50px_rgba(15,23,42,0.08)] hover:shadow-[0_28px_60px_rgba(37,99,235,0.18)] transition-all duration-500 overflow-hidden cursor-pointer"
                                glowClass="bg-blue-300/40"
                            >
                                {/* Dynamic Geometric Accent Rings */}
                                <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full border-4 border-blue-100/60 pointer-events-none group-hover:scale-110 transition-transform duration-700" />
                                <div className="absolute -bottom-14 -left-14 w-36 h-36 rounded-full border-4 border-indigo-100/60 pointer-events-none group-hover:scale-110 transition-transform duration-700" />
                                
                                <div className="relative z-10 text-center space-y-4">
                                    {/* 3D Shield Icon with Rotating Glow */}
                                    <div className="relative w-20 h-20 mx-auto flex items-center justify-center mb-2">
                                        <motion.div 
                                            animate={{ rotate: [0, 360] }}
                                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                            className="absolute inset-0 rounded-full border border-blue-400/30 border-dashed"
                                        />
                                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-50 to-indigo-50 border border-blue-200 text-[#2563eb] flex items-center justify-center group-hover:bg-[#2563eb] group-hover:text-white shadow-md transition-all duration-500 group-hover:scale-110">
                                            <ShieldCheck size={36} strokeWidth={2.4} />
                                        </div>
                                    </div>

                                    <h3 className="text-2xl sm:text-3xl font-display font-black text-[#0b192c] tracking-tight group-hover:text-[#2563eb] transition-colors">
                                        Commitment to Authenticity
                                    </h3>

                                    <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                                        We maintain rigorous benchmarks across our logistics directory. Every authorized listing guarantees authentic presence, eliminating fraud and honoring India&apos;s trade legacy.
                                    </p>

                                    {/* Verified Seal Ribbon Widget */}
                                    <div className="pt-4 flex items-center justify-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[10.5px] font-black uppercase tracking-wider text-[#1d4ed8]">
                                            <ShieldAlert size={12} className="text-amber-500" />
                                            <span>Zero Tolerance Policy</span>
                                        </span>
                                    </div>
                                </div>
                            </PerspectiveCard>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}