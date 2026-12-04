"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Search, FileText, Zap, Layout, Star, Tag, UserCheck, BarChart4, Globe, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";

const profileFeatures = [
    { title: "In-depth Descriptions", desc: "Comprehensive information about features and benefits.", icon: FileText },
    { title: "Specs & Features", desc: "Technical details and unique attributes of every listing.", icon: Tag },
    { title: "Pricing & Packages", desc: "Clear information on costs and available options.", icon: BarChart4 },
    { title: "Reviews & Ratings", desc: "Insights from other users to help you choose wisely.", icon: Star },
    { title: "Provider Credentials", desc: "Verify the reliability and qualifications of experts.", icon: UserCheck }
];

const userBenefits = [
    { title: "Saves Time", desc: "Find what you need quickly and efficiently.", icon: Zap },
    { title: "Informed Decisions", desc: "Make choices with confidence, backed by data.", icon: ShieldCheck },
    { title: "Increased Productivity", desc: "Streamline your search and focus on what matters.", icon: Layout },
    { title: "Competitive Edge", desc: "Stay ahead with access to latest products.", icon: BarChart4 }
];

export default function ReliableSourceSection() {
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
                            Reliable Source
                        </span>

                        <h1 className="text-3xl sm:text-5xl lg:text-[48px] font-black tracking-tight text-[#0d1d3a] font-display mt-3 leading-tight">
                            Unlock a World of Information:{" "}
                            <span className="text-[#2563eb]">One-Stop Resource</span>
                        </h1>

                        <p className="text-slate-600 mt-3 max-w-2xl mx-auto text-xs sm:text-sm md:text-base font-medium leading-relaxed">
                            In today&apos;s fast-paced world, finding the right products and services can be daunting.
                            Our platform is a comprehensive resource designed to provide you with detailed
                            and accurate information from all sectors.
                        </p>
                    </motion.div>
                </div>

                {/* 2-Column Split: Coverage Narrative Card + Detailed Profiles List */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-16 sm:mb-20">
                    {/* Left Column: Comprehensive Coverage */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="lg:col-span-5 p-7 sm:p-9 rounded-3xl bg-white/95 border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.04)] flex flex-col justify-between"
                    >
                        <div>
                            <div className="w-11 h-11 rounded-2xl bg-[#eef5fc] border border-blue-200 text-[#2563eb] flex items-center justify-center shadow-sm mb-5">
                                <Globe className="w-5 h-5" strokeWidth={2.2} />
                            </div>
                            <h3 className="text-lg sm:text-xl font-bold text-[#0d1d3a] mb-2">
                                Comprehensive Coverage
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                                Our platform is an exhaustive repository covering industries from healthcare and finance
                                to technology and entertainment. Whether you&apos;re a consumer or a business,
                                we are the ultimate destination for finding exactly what you need.
                            </p>
                        </div>

                        {/* Advanced Search Highlight */}
                        <div className="mt-8 pt-5 border-t border-slate-100">
                            <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#f5f9fd] border border-blue-100">
                                <div className="shrink-0 w-10 h-10 rounded-xl bg-[#2563eb] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(37,99,235,0.28)]">
                                    <Search className="w-[18px] h-[18px]" strokeWidth={2.2} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-[#0d1d3a] mb-1">Advanced Search &amp; Filtering</h4>
                                    <p className="text-xs text-slate-600 leading-relaxed">
                                        Intuitive functionality allows you to narrow down results based on location,
                                        category, price range, and more.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3 text-[11px] sm:text-xs text-slate-700 font-semibold">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" />
                                    <span>All Sectors Covered</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" />
                                    <span>Accurate Details</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Column: Detailed Profiles Include */}
                    <div className="lg:col-span-7 flex flex-col">
                        <h3 className="text-base sm:text-lg font-bold text-[#0d1d3a] mb-3 sm:mb-4 px-1">
                            Detailed Profiles <span className="text-[#2563eb]">Include</span>
                        </h3>
                        <div className="flex-1 flex flex-col gap-2.5 sm:gap-3">
                            {profileFeatures.map((feature, i) => (
                                <motion.div
                                    key={feature.title}
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.08, duration: 0.4 }}
                                    className="group flex-1 flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white/85 hover:bg-white backdrop-blur-xl border border-slate-200/90 hover:border-blue-300 shadow-[0_4px_18px_-4px_rgba(37,99,235,0.06)] hover:shadow-[0_12px_28px_-6px_rgba(37,99,235,0.16)] hover:-translate-y-0.5 transition-all duration-300"
                                >
                                    <div className="shrink-0 w-10 h-10 rounded-xl bg-[#e8f1fc] text-[#2563eb] flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:bg-[#2563eb] group-hover:text-white transition-all duration-300">
                                        <feature.icon size={19} strokeWidth={2.2} />
                                    </div>
                                    <div className="space-y-0.5 flex-1">
                                        <h4 className="text-sm sm:text-[14.5px] font-bold text-[#0d1d3a] group-hover:text-[#2563eb] transition-colors leading-snug">
                                            {feature.title}
                                        </h4>
                                        <p className="text-xs text-slate-500 leading-relaxed font-normal">
                                            {feature.desc}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Benefits for Users */}
                <div className="mt-12 sm:mt-16">
                    <div className="text-center mb-8 sm:mb-10 space-y-2.5">
                        <span className="inline-block rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] bg-white/95 border border-slate-200/90 shadow-sm text-slate-700">
                            User Value
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0d1d3a] font-display">
                            Benefits for <span className="text-[#2563eb]">Users</span>
                        </h2>
                        <p className="text-slate-600 max-w-xl mx-auto text-xs sm:text-sm font-medium leading-relaxed">
                            Everything you need to discover, compare and choose the right products and services in one place.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                        {userBenefits.map((benefit, i) => (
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
                            START SEARCHING
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                            Find Exactly What You Need
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                            Search verified businesses, products and services across India with detailed profiles and genuine reviews.
                        </p>
                    </div>
                    <div className="relative z-10 shrink-0">
                        <Link
                            href="/search"
                            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-extrabold tracking-wide uppercase shadow-[0_10px_24px_rgba(37,99,235,0.35)] hover:shadow-[0_14px_30px_rgba(37,99,235,0.45)] hover:translate-x-1 active:scale-95 transition-all duration-300"
                        >
                            <span>Start Searching</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
