"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Search, Star, RefreshCw, BarChart3, ShieldCheck, Zap, Layout, ArrowRight, TrendingUp } from "lucide-react";
import Link from "next/link";

const features = [
    {
        title: "Digital Map Integration",
        desc: "Interactive map enabling customers in your vicinity to locate your storefront with precise GPS navigation.",
        icon: Layout,
    },
    {
        title: "Search Engine Optimization",
        desc: "Engineered specifically to get your catalog and services ranked high on local and national search engines.",
        icon: Search,
    },
    {
        title: "Customer Reviews & Trust",
        desc: "Collect verified reviews from genuine patrons, reinforcing trust and turning passersby into loyal customers.",
        icon: Star,
    },
    {
        title: "Real-time Live Updates",
        desc: "Instantly update working hours, holiday schedules, discounts, or new seasonal catalogs in one click.",
        icon: RefreshCw,
    }
];

const benefits = [
    { 
        title: "Increased Exposure", 
        desc: "Reach a broader audience and convert daily search intent into walk-in footfall.", 
        icon: Zap,
    },
    { 
        title: "Verified Credibility", 
        desc: "Establish authentic brand reputation through the official Pincode Partner Swadeshi Trust Seal.", 
        icon: ShieldCheck,
    },
    { 
        title: "Competitive Edge", 
        desc: "Stand out distinctly from unverified local competitors with a rich profile layout.", 
        icon: TrendingUp,
    },
    { 
        title: "Valuable Insights", 
        desc: "Analyze customer interactions, route directions requested, and call volumes.", 
        icon: BarChart3,
    }
];

export default function BusinessListingSection() {
    return (
        <section className="py-12 sm:py-16 lg:py-20 relative overflow-hidden select-none">
            {/* Ambient Background Glows matching Home theme */}
            <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/4 left-[5%] w-[500px] h-[500px] rounded-full bg-[#cce1f8]/40 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute top-1/2 right-[5%] w-[450px] h-[450px] rounded-full bg-[#dbe8f7]/50 blur-[130px] pointer-events-none -z-0" />

            {/* Subtle Dot Matrix Accents */}
            <div className="hidden xl:block absolute left-6 top-24 w-24 h-24 opacity-25 bg-[radial-gradient(#2563eb_1.5px,transparent_1.5px)] [background-size:14px_14px] pointer-events-none" />
            <div className="hidden xl:block absolute right-6 bottom-24 w-24 h-24 opacity-25 bg-[radial-gradient(#2563eb_1.5px,transparent_1.5px)] [background-size:14px_14px] pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                {/* Header */}
                <div className="text-center mb-12 sm:mb-16 space-y-2.5">
                    <motion.div 
                        initial={{ opacity: 0, y: 15 }} 
                        whileInView={{ opacity: 1, y: 0 }} 
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="inline-block rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] bg-white/95 border border-slate-200/90 shadow-sm text-slate-700">
                            Business Growth
                        </span>
                        
                        <h1 className="text-3xl sm:text-5xl lg:text-[48px] font-black tracking-tight text-[#0d1d3a] font-display mt-3 leading-tight">
                            Effortlessly List Your Business &amp;{" "}
                            <span className="text-[#2563eb]">Boost Visibility</span>
                        </h1>
                        
                        <p className="text-slate-600 mt-3 max-w-2xl mx-auto text-xs sm:text-sm md:text-base font-medium leading-relaxed">
                            In today&apos;s digital era, having a verified online identity is critical. Pincode Partner enables entrepreneurs to broadcast their presence on our high-performance interactive map with guaranteed authenticity.
                        </p>
                    </motion.div>
                </div>

                {/* 2-Column Split: Narrative Story Card + 4 Features Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-16 sm:mb-20">
                    {/* Left Column: Streamlined Process Narrative */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="lg:col-span-5 p-7 sm:p-9 rounded-3xl bg-white/95 border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.04)] flex flex-col justify-between"
                    >
                        <div className="space-y-6">
                            {/* Step 1 */}
                            <div className="flex items-start gap-4">
                                <div className="shrink-0 w-10 h-10 rounded-2xl bg-[#eef5fc] border border-blue-200 text-[#2563eb] flex items-center justify-center font-black text-sm shadow-sm">
                                    01
                                </div>
                                <div>
                                    <h3 className="text-lg sm:text-xl font-bold text-[#0d1d3a] mb-1.5">
                                        Streamlined Listing Process
                                    </h3>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                                        Simplified onboard flow engineered to take less than 3 minutes. Upload your trade license or shop proof, customize operating hours, and pin your coordinates seamlessly.
                                    </p>
                                </div>
                            </div>

                            <div className="ml-5 w-px h-6 bg-slate-200" />

                            {/* Step 2 */}
                            <div className="flex items-start gap-4">
                                <div className="shrink-0 w-10 h-10 rounded-2xl bg-[#eef5fc] border border-blue-200 text-[#2563eb] flex items-center justify-center font-black text-sm shadow-sm">
                                    02
                                </div>
                                <div>
                                    <h3 className="text-lg sm:text-xl font-bold text-[#0d1d3a] mb-1.5">
                                        Enhanced Visibility
                                    </h3>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                                        Capture high-intent searches near your store. Our hyper-local filtering lets potential customers find your services filtered by locality, category, and real-time open status.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Trust Highlights */}
                        <div className="mt-8 pt-5 border-t border-slate-100 grid grid-cols-2 gap-3 text-[11px] sm:text-xs text-slate-700 font-semibold">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" />
                                <span>Verified Discovery</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" />
                                <span>Free Registration</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Column: 4 Core Features */}
                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {features.map((feature, i) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 15 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.08, duration: 0.4 }}
                                className="group p-5 sm:p-6 rounded-2xl bg-white/90 hover:bg-white border border-slate-200/90 hover:border-blue-400 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_-4px_rgba(37,99,235,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                            >
                                <div>
                                    <div className="w-11 h-11 rounded-xl bg-[#eef5fc] group-hover:bg-[#2563eb] text-[#2563eb] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm group-hover:scale-105 mb-4">
                                        <feature.icon className="w-5 h-5 transition-transform duration-300" strokeWidth={2.2} />
                                    </div>
                                    <h4 className="font-bold text-sm sm:text-base text-[#0d1d3a] group-hover:text-[#2563eb] transition-colors mb-2">
                                        {feature.title}
                                    </h4>
                                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                                        {feature.desc}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Benefits for Business Owners */}
                <div className="mt-12 sm:mt-16">
                    <div className="text-center mb-8 sm:mb-10 space-y-2.5">
                        <span className="inline-block rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] bg-white/95 border border-slate-200/90 shadow-sm text-slate-700">
                            Enterprise Value
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0d1d3a] font-display">
                            Benefits for Business Owners
                        </h2>
                        <p className="text-slate-600 max-w-xl mx-auto text-xs sm:text-sm font-medium leading-relaxed">
                            Gain an edge in your local market with comprehensive digital tools designed for sustainable growth.
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                        {benefits.map((benefit, i) => (
                            <motion.div
                                key={benefit.title}
                                initial={{ opacity: 0, y: 15 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.08, duration: 0.4 }}
                                className="group p-6 rounded-2xl bg-white/90 hover:bg-white border border-slate-200/90 hover:border-blue-400 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_-4px_rgba(37,99,235,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center"
                            >
                                <div className="w-14 h-14 rounded-2xl bg-[#eef5fc] group-hover:bg-[#2563eb] text-[#2563eb] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm group-hover:scale-105 mb-4">
                                    <benefit.icon className="w-6 h-6" strokeWidth={2.2} />
                                </div>
                                <h4 className="font-bold text-sm sm:text-base text-[#0d1d3a] group-hover:text-[#2563eb] transition-colors mb-1.5">
                                    {benefit.title}
                                </h4>
                                <p className="text-xs text-slate-500 leading-relaxed font-normal">
                                    {benefit.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Bottom Action Banner matching Home Page DiscoverSellers / HowToRegister CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mt-14 sm:mt-18 p-7 sm:p-10 rounded-3xl bg-[#09162e] border border-[#1b2f52] shadow-[0_10px_28px_rgba(9,22,46,0.3)] relative overflow-hidden text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6"
                >
                    <div className="absolute top-0 right-0 w-72 h-72 bg-blue-500/10 blur-[60px] rounded-full pointer-events-none" />
                    <div className="relative z-10 max-w-xl">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400 mb-2 block">
                            GROW WITH US
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                            Ready to Put Your Business on India&apos;s Map?
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                            Join verified businesses across India and start connecting with thousands of nearby customers looking for your services.
                        </p>
                    </div>
                    <div className="relative z-10 shrink-0">
                        <Link
                            href="/community/register"
                            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-extrabold tracking-wide uppercase shadow-[0_10px_24px_rgba(37,99,235,0.35)] hover:shadow-[0_14px_30px_rgba(37,99,235,0.45)] hover:translate-x-1 active:scale-95 transition-all duration-300"
                        >
                            <span>Register Your Business</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}