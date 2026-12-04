"use client";

import { motion } from "framer-motion";
import { ShieldCheck, CheckCircle2, Clock, Briefcase, Heart, Home, Laptop, Star, Search, ArrowRight } from "lucide-react";
import Link from "next/link";

const features = [
    {
        title: "Up-to-date Listings",
        desc: "Ensure you have the latest information on services, including all recent changes.",
        icon: Clock,
    },
    {
        title: "Verified Details",
        desc: "Trust that service information is accurate, complete, and fully reliable.",
        icon: ShieldCheck,
    },
    {
        title: "Consistent Monitoring",
        desc: "Our team continuously reviews information to maintain the highest standards.",
        icon: Search,
    },
    {
        title: "Expert Curation",
        desc: "Meticulously curated content focused on providing pertinent info for your needs.",
        icon: Star,
    }
];

const serviceSectors = [
    { title: "Home & Maintenance", icon: Home },
    { title: "Health & Wellness", icon: Heart },
    { title: "Financial & Legal", icon: Briefcase },
    { title: "Technology & IT", icon: Laptop }
];

const trustBenefits = [
    { title: "Informed Decisions", desc: "Make choices with confidence, knowing you have accurate data.", icon: CheckCircle2 },
    { title: "Time Savings", desc: "Avoid wasted time due to incorrect or outdated information.", icon: Clock },
    { title: "Reduced Stress", desc: "Rely on our platform for consistent, trustworthy information.", icon: Heart }
];

export default function ComprehensiveInformationSection() {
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
                            Comprehensive Information
                        </span>

                        <h1 className="text-3xl sm:text-5xl lg:text-[48px] font-black tracking-tight text-[#0d1d3a] font-display mt-3 leading-tight">
                            Experience Unwavering Trust:{" "}
                            <span className="text-[#2563eb]">Reliable Information</span>
                        </h1>

                        <p className="text-slate-600 mt-3 max-w-2xl mx-auto text-xs sm:text-sm md:text-base font-medium leading-relaxed">
                            In today&apos;s fast-paced world, relying on accurate and up-to-date information is crucial
                            for making informed decisions. Our platform is dedicated to providing unwavering accuracy,
                            ensuring you have the confidence to make decisions with precision.
                        </p>
                    </motion.div>
                </div>

                {/* 2-Column Split: Reliability Narrative Card + 4 Features Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-16 sm:mb-20">
                    {/* Left Column: Reliability Narrative */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="lg:col-span-5 p-7 sm:p-9 rounded-3xl bg-white/95 border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.04)] flex flex-col justify-between"
                    >
                        <div>
                            <div className="w-11 h-11 rounded-2xl bg-[#eef5fc] border border-blue-200 text-[#2563eb] flex items-center justify-center shadow-sm mb-5">
                                <ShieldCheck className="w-5 h-5" strokeWidth={2.2} />
                            </div>
                            <h3 className="text-lg sm:text-xl font-bold text-[#0d1d3a] mb-2">
                                Reliability That Sets Us Apart
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                                We understand the importance of dependability. That&apos;s why we&apos;ve implemented robust
                                verification processes, regular maintenance, and a culture of transparency and
                                accountability to ensure highest accuracy across all listings.
                            </p>
                        </div>

                        {/* Service Sectors */}
                        <div className="mt-8 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {serviceSectors.map((sector) => (
                                <div
                                    key={sector.title}
                                    className="group flex items-center gap-2.5 p-2.5 rounded-xl bg-[#f5f9fd] border border-slate-200/80 hover:border-blue-300 hover:bg-white transition-all duration-300"
                                >
                                    <div className="shrink-0 w-8 h-8 rounded-lg bg-[#eef5fc] group-hover:bg-[#2563eb] text-[#2563eb] group-hover:text-white flex items-center justify-center transition-all duration-300">
                                        <sector.icon className="w-4 h-4" strokeWidth={2.2} />
                                    </div>
                                    <span className="text-[11px] sm:text-xs font-semibold text-slate-700 group-hover:text-[#2563eb] transition-colors">
                                        {sector.title}
                                    </span>
                                </div>
                            ))}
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
                                className="group p-5 sm:p-6 rounded-2xl bg-white/90 hover:bg-white border border-slate-200/90 hover:border-blue-400 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_-4px_rgba(37,99,235,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#eef5fc] group-hover:bg-[#2563eb] text-[#2563eb] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm group-hover:scale-105 mb-4">
                                    <feature.icon className="w-5 h-5" strokeWidth={2.2} />
                                </div>
                                <h4 className="font-bold text-sm sm:text-base text-[#0d1d3a] group-hover:text-[#2563eb] transition-colors mb-2">
                                    {feature.title}
                                </h4>
                                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                                    {feature.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Benefits of Unwavering Trust */}
                <div className="mt-12 sm:mt-16">
                    <div className="text-center mb-8 sm:mb-10 space-y-2.5">
                        <span className="inline-block rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] bg-white/95 border border-slate-200/90 shadow-sm text-slate-700">
                            Why It Matters
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0d1d3a] font-display">
                            Benefits of <span className="text-[#2563eb]">Unwavering Trust</span>
                        </h2>
                        <p className="text-slate-600 max-w-xl mx-auto text-xs sm:text-sm font-medium leading-relaxed">
                            Accurate, verified information saves you time and helps you choose the right service every time.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                        {trustBenefits.map((benefit, i) => (
                            <motion.div
                                key={benefit.title}
                                initial={{ opacity: 0, y: 15 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.08, duration: 0.4 }}
                                className="group p-6 sm:p-7 rounded-2xl bg-white/90 hover:bg-white border border-slate-200/90 hover:border-blue-400 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_-4px_rgba(37,99,235,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center"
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

                {/* Bottom Action Banner matching Home Page CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mt-14 sm:mt-16 p-7 sm:p-10 rounded-3xl bg-[#09162e] border border-[#1b2f52] shadow-[0_10px_28px_rgba(9,22,46,0.3)] relative overflow-hidden text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6"
                >
                    <div className="absolute top-0 right-0 w-72 h-72 bg-blue-500/10 blur-[60px] rounded-full pointer-events-none" />
                    <div className="relative z-10 max-w-xl">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400 mb-2 block">
                            VERIFIED DISCOVERY
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                            Find Services You Can Trust
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                            Explore verified businesses near you with accurate details, live timings and direct contact options.
                        </p>
                    </div>
                    <div className="relative z-10 shrink-0">
                        <Link
                            href="/nearby-map"
                            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-extrabold tracking-wide uppercase shadow-[0_10px_24px_rgba(37,99,235,0.35)] hover:shadow-[0_14px_30px_rgba(37,99,235,0.45)] hover:translate-x-1 active:scale-95 transition-all duration-300"
                        >
                            <span>Explore Businesses</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
