




"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
    TrendingUp, Rocket, CalendarClock, MapPin, 
    Navigation, GraduationCap, Briefcase, Building2, 
    Wallet, UserCheck, Building, CreditCard,
    Zap, Bell, LucideIcon, Route, ArrowRight, Sparkles
} from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";

const ICON_MAP: Record<string, LucideIcon> = {
    TrendingUp, Rocket, CalendarClock, MapPin, Navigation, 
    GraduationCap, Briefcase, Building2, Wallet, UserCheck, 
    Building, CreditCard, Zap, Bell, Route
};

const COLOR_VARIANTS = [
    {
        iconColor: "text-blue-600 bg-blue-50 border-blue-200/80 group-hover:bg-[#2563eb] group-hover:text-white",
        hoverBorder: "hover:border-blue-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(37,99,235,0.14)]",
        glow: "bg-blue-100/50",
        titleHover: "group-hover:text-[#2563eb]",
        btnStyle: "text-[#2563eb] group-hover/btn:bg-[#2563eb] group-hover/btn:text-white",
    },
    {
        iconColor: "text-purple-600 bg-purple-50 border-purple-200/80 group-hover:bg-purple-600 group-hover:text-white",
        hoverBorder: "hover:border-purple-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(168,85,247,0.14)]",
        glow: "bg-purple-100/50",
        titleHover: "group-hover:text-purple-600",
        btnStyle: "text-purple-600 group-hover/btn:bg-purple-600 group-hover/btn:text-white",
    },
    {
        iconColor: "text-emerald-600 bg-emerald-50 border-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white",
        hoverBorder: "hover:border-emerald-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(16,185,129,0.14)]",
        glow: "bg-emerald-100/50",
        titleHover: "group-hover:text-emerald-600",
        btnStyle: "text-emerald-600 group-hover/btn:bg-emerald-600 group-hover/btn:text-white",
    },
    {
        iconColor: "text-amber-600 bg-amber-50 border-amber-200/80 group-hover:bg-amber-600 group-hover:text-white",
        hoverBorder: "hover:border-amber-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(245,158,11,0.14)]",
        glow: "bg-amber-100/50",
        titleHover: "group-hover:text-amber-600",
        btnStyle: "text-amber-600 group-hover/btn:bg-amber-600 group-hover/btn:text-white",
    },
    {
        iconColor: "text-rose-600 bg-rose-50 border-rose-200/80 group-hover:bg-rose-600 group-hover:text-white",
        hoverBorder: "hover:border-rose-400",
        hoverShadow: "hover:shadow-[0_20px_45px_rgba(244,63,94,0.14)]",
        glow: "bg-rose-100/50",
        titleHover: "group-hover:text-rose-600",
        btnStyle: "text-rose-600 group-hover/btn:bg-rose-600 group-hover/btn:text-white",
    }
];

const FALLBACK_FEATURES = [
    { 
        _id: "1", 
        title: "Grow Your Existing Business", 
        icon: "TrendingUp", 
        description: "Running a business is just the beginning. Real success comes when you consistently grow, scale, and build a strong position in your market.", 
        order: 0 
    },
    { 
        _id: "2", 
        title: "Start Ready To Kick Start Business", 
        icon: "Rocket", 
        description: "Starting a business is exciting, but it can also feel confusing and overwhelming without the right direction.", 
        order: 1 
    },
    { 
        _id: "3", 
        title: "Pre-Book(Anything)", 
        icon: "CalendarClock", 
        description: "In today's fast-moving digital world, customers expect convenience, speed, and guaranteed availability.", 
        order: 2 
    },
    { 
        _id: "4", 
        title: "Sale In Your Zone", 
        icon: "MapPin", 
        description: "In today's competitive market, reaching the right customers in the right location is the key to consistent growth.", 
        order: 3 
    },
    { 
        _id: "5", 
        title: "Live Route Guide", 
        icon: "Route", 
        description: "Real-time AI logistics and supply chain optimization for smart vendors.", 
        order: 4 
    },
    { 
        _id: "6", 
        title: "Education Gallery", 
        icon: "GraduationCap", 
        description: "Learn how to use AI tools to modernize your traditional business model.", 
        order: 5 
    },
    { 
        _id: "7", 
        title: "Gem Tenders Info", 
        icon: "Briefcase", 
        description: "Let AI find and notify you about relevant government contract opportunities.", 
        order: 6 
    },
    { 
        _id: "8", 
        title: "Govt. Contractual Job Openings", 
        icon: "Building2", 
        description: "Connect with the right talent or find the perfect contractual role using AI.", 
        order: 7 
    },
];

// Helper to strip any unexpected HTML tags safely for clean, uniform text
function stripHtml(html: string): string {
    if (!html) return "";
    return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export default function UpcomingBoardClient() {
    const [mounted, setMounted] = useState(false);
    const [features, setFeatures] = useState<any[]>(FALLBACK_FEATURES);

    useEffect(() => {
        setMounted(true);
        const fetchFeatures = async () => {
            try {
                const API = process.env.NEXT_PUBLIC_API_URL;
                const res = await fetch(`${API}/upcoming-categories`);
                const data = await res.json();
                if (data.success && data.data && data.data.length > 0) {
                    setFeatures(data.data);
                }
            } catch (err) {}
        };
        fetchFeatures();
    }, []);

    return (
        <div 
            suppressHydrationWarning
            className="min-h-screen bg-white relative overflow-hidden select-none text-[#0b192c] font-sans antialiased"
        >
            {/* Safe Client Only Cursor Glow */}
            {mounted && <CursorGlow />}

            {/* Ambient Background Circles Matching Verified Listings, Community & News */}
            <div className="absolute -top-12 -right-14 w-60 sm:w-80 h-60 sm:h-80 rounded-full bg-[#cadbec]/75 pointer-events-none -z-0" />
            <div className="absolute top-[24%] -left-20 w-64 sm:w-88 h-64 sm:h-88 rounded-full bg-[#d2e2f0]/65 pointer-events-none -z-0" />
            <div className="absolute top-[52%] -right-24 w-68 sm:w-92 h-68 sm:h-92 rounded-full bg-[#d6e5f3]/65 pointer-events-none -z-0" />
            <div className="absolute bottom-16 -left-16 w-52 sm:w-72 h-52 sm:h-72 rounded-full bg-[#cee0f0]/60 pointer-events-none -z-0" />

            <Navbar />
            
            <main className="pt-28 sm:pt-36 lg:pt-40 pb-24 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                    
                    {/* Top Decorative Rule & Subtitle Header */}
                    <div className="flex items-center justify-center gap-4 sm:gap-8 mb-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-300 to-blue-500" />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center px-4"
                        >
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#1d4ed8] shadow-xs">
                                <Sparkles size={12} className="text-amber-500 fill-amber-500" />
                                <span>PLATFORM INNOVATION ROADMAP</span>
                            </span>
                        </motion.div>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-blue-300 to-blue-500" />
                    </div>

                    {/* Hero Header Section */}
                    <div className="text-center mb-14 sm:mb-18 space-y-3.5 max-w-4xl mx-auto">
                        <motion.h1 
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-3xl sm:text-5xl lg:text-[56px] font-display font-black text-[#0b192c] uppercase tracking-tight leading-[1.12]"
                        >
                            Upcoming <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">Board</span>
                        </motion.h1>

                        <motion.p 
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-sm sm:text-base lg:text-[17px] text-slate-600 max-w-2xl mx-auto leading-[1.8] font-medium"
                        >
                            Explore cutting-edge tools, intelligent freight automation, and logistics solutions arriving soon to Pincode Partner.
                        </motion.p>
                    </div>

                    {/* Features Grid with Clean Typography */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
                        {features.map((f, i) => {
                            const Icon = ICON_MAP[f.icon] || Rocket;
                            const variant = COLOR_VARIANTS[i % COLOR_VARIANTS.length];
                            const cleanDesc = stripHtml(f.description);
                            
                            return (
                                <Link href={`/upcoming/${f._id || i}`} key={f._id || i} className="block outline-none h-full">
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.4, delay: (i % 8) * 0.05 }}
                                        whileHover={{ y: -6, scale: 1.015 }}
                                        className={`h-full flex flex-col justify-between rounded-[2.2rem] p-6 sm:p-7 border border-slate-200/90 bg-gradient-to-b from-white via-white to-[#fbfdff] ${variant.hoverBorder} shadow-[0_10px_30px_rgba(15,23,42,0.04)] ${variant.hoverShadow} transition-all duration-300 group relative overflow-hidden cursor-pointer`}
                                    >
                                        {/* Ambient Corner Glow on Hover */}
                                        <div className={`absolute -right-8 -top-8 w-24 h-24 ${variant.glow} rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />

                                        <div className="relative z-10">
                                            {/* Icon and Title */}
                                            <div className="flex items-center gap-3.5 mb-4">
                                                <div className={`w-12 h-12 rounded-2xl flex shrink-0 items-center justify-center transition-all duration-300 border shadow-xs ${variant.iconColor} group-hover:scale-110 group-hover:rotate-2`}>
                                                    <Icon size={22} strokeWidth={2.4} />
                                                </div>
                                                <h3 className={`font-display font-black text-base sm:text-[17px] text-[#0b192c] tracking-tight leading-snug ${variant.titleHover} transition-colors duration-300 line-clamp-2`}>
                                                    {f.title}
                                                </h3>
                                            </div>

                                            {/* Description with Clean, Consistent Slate Text */}
                                            <p className="text-xs sm:text-[13.5px] leading-[1.75] text-slate-600 font-medium line-clamp-3">
                                                {cleanDesc}
                                            </p>
                                        </div>

                                        {/* Card Footer CTA */}
                                        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-[#2563eb] relative z-10">
                                            <span className="group-hover:tracking-widest transition-all duration-300">Read about {f.title}</span>
                                            <div className={`w-7 h-7 rounded-full flex items-center justify-center border border-slate-200 bg-slate-50 transition-all duration-300 ${variant.btnStyle} group-hover:scale-110 shadow-xs`}>
                                                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                                            </div>
                                        </div>
                                    </motion.div>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Stay Notified 3D Banner */}
                    <div className="mt-18 sm:mt-24 text-center">
                        <motion.div 
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="inline-flex flex-col sm:flex-row items-center gap-5 sm:gap-6 p-6 sm:p-8 rounded-[2.5rem] bg-gradient-to-r from-blue-50/70 via-white to-indigo-50/70 border border-blue-200/90 shadow-[0_16px_40px_rgba(37,99,235,0.08)] max-w-3xl mx-auto"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-[#2563eb] text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/25">
                                <Bell size={26} className="animate-pulse" />
                            </div>

                            <div className="text-center sm:text-left">
                                <p className="font-display font-black text-lg text-[#0b192c] mb-0.5">Stay Early &amp; Stay Notified</p>
                                <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                                    Join our verified logistics partner network to receive early rollouts and beta invites for these features.
                                </p>
                            </div>

                            <motion.div
                                whileHover={{ scale: 1.04, y: -2 }}
                                whileTap={{ scale: 0.96 }}
                                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                                className="sm:ml-auto shrink-0 w-full sm:w-auto"
                            >
                                <Link 
                                    href="/join-community" 
                                    className="inline-flex items-center justify-center w-full sm:w-auto bg-[#2563eb] hover:bg-blue-700 text-white px-7 py-3 rounded-2xl text-xs font-black uppercase tracking-wider shadow-[0_10px_25px_rgba(37,99,235,0.3)] hover:shadow-[0_15px_30px_rgba(37,99,235,0.4)] transition-all gap-2 border border-blue-400/40"
                                >
                                    <span>Join Now</span>
                                    <ArrowRight size={14} />
                                </Link>
                            </motion.div>
                        </motion.div>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    );
}