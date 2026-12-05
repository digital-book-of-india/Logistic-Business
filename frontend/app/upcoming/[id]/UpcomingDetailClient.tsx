




"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";
import BusinessGrowthFunnel from "@/components/BusinessGrowthFunnel";
import {
    Loader2, ArrowLeft, ArrowRight, Sparkles, CheckCircle2, TrendingUp, Globe, ShieldCheck, Zap
} from "lucide-react";
import Link from "next/link";

interface UpcomingDetail {
    _id: string;
    title: string;
    icon: string;
    description?: string;
    image?: string;
    category?: { _id: string; name: string };
    order: number;
    isActive: boolean;
}

export default function UpcomingDetailClient({ initialDetail }: { initialDetail?: UpcomingDetail | null }) {
    const { id } = useParams();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [detail, setDetail] = useState<UpcomingDetail | null>(initialDetail ?? null);
    const [loading, setLoading] = useState(!initialDetail);
    const [error, setError] = useState(false);

    useEffect(() => {
        setMounted(true);
        window.scrollTo(0, 0);
        const fetchDetail = async () => {
            const API = process.env.NEXT_PUBLIC_API_URL;
            try {
                const res = await fetch(`${API}/upcoming-categories/${id}`);
                const data = await res.json();
                if (data.success && data.data) {
                    setDetail(data.data);
                } else {
                    if (!initialDetail) setError(true);
                }
            } catch (err) {
                console.error("Failed to fetch upcoming category:", err);
                if (!initialDetail) setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchDetail();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-10 h-10 text-[#2563eb] animate-spin" />
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading Innovation Details...</p>
            </div>
        );
    }

    if (error || !detail) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center text-[#0b192c] p-4">
                <h1 className="text-5xl font-display font-black mb-3">404</h1>
                <p className="text-slate-500 mb-8 font-medium">Upcoming category details could not be found.</p>
                <Link 
                    href="/upcoming-board" 
                    className="bg-[#2563eb] hover:bg-blue-700 text-white px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md transition-all active:scale-95"
                >
                    Return to Upcoming Board
                </Link>
            </div>
        );
    }

    const titleWords = detail.title.trim().split(" ");
    const firstWord = titleWords[0];
    const restTitle = titleWords.slice(1).join(" ");

    return (
        <div 
            suppressHydrationWarning
            className="min-h-screen bg-white relative overflow-hidden select-none text-[#0b192c] font-sans antialiased"
        >
            {/* Safe Client Only Cursor Glow */}
            {mounted && <CursorGlow />}

            {/* Ambient Background Circles Matching Verified Listings, Community & News */}
            <div className="absolute -top-12 -right-14 w-60 sm:w-80 h-60 sm:h-80 rounded-full bg-[#cadbec]/75 pointer-events-none -z-0" />
            <div className="absolute top-[22%] -left-20 w-64 sm:w-88 h-64 sm:h-88 rounded-full bg-[#d2e2f0]/65 pointer-events-none -z-0" />
            <div className="absolute top-[50%] -right-24 w-68 sm:w-92 h-68 sm:h-92 rounded-full bg-[#d6e5f3]/65 pointer-events-none -z-0" />
            <div className="absolute bottom-16 -left-16 w-52 sm:w-72 h-52 sm:h-72 rounded-full bg-[#cee0f0]/60 pointer-events-none -z-0" />

            <Navbar />

            <main className="pt-28 sm:pt-36 lg:pt-40 pb-20 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-20">
                    
                    {/* Back Button */}
                    <motion.div
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mb-8"
                    >
                        <button
                            onClick={() => router.back()}
                            className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white border border-slate-200/90 text-slate-600 hover:text-[#2563eb] hover:border-blue-400 transition-all group shadow-[0_4px_14px_rgba(15,23,42,0.03)] cursor-pointer"
                        >
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                            <span className="text-[11px] font-black uppercase tracking-[0.2em] mt-0.5">Back to Board</span>
                        </button>
                    </motion.div>

                    {/* Header Section */}
                    <div className="text-center mb-12 sm:mb-16 max-w-4xl mx-auto space-y-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#1d4ed8] shadow-xs"
                        >
                            <Sparkles size={12} className="text-amber-500 fill-amber-500" />
                            <span>UPCOMING DIGITAL MODULE</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-3xl sm:text-5xl lg:text-[56px] font-display font-black text-[#0b192c] tracking-tight leading-[1.12] uppercase"
                        >
                            {firstWord}{" "}
                            {restTitle && (
                                <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">
                                    {restTitle}
                                </span>
                            )}
                        </motion.h1>

                        {/* Tag Pills */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.15 }}
                            className="flex flex-wrap justify-center gap-2.5 pt-2"
                        >
                            {['Early Access', 'Next Gen', 'Digital Bharat'].map((tag) => (
                                <span 
                                    key={tag} 
                                    className="px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-blue-200/70 bg-blue-50/60 text-[#1d4ed8] shadow-xs"
                                >
                                    {tag}
                                </span>
                            ))}
                        </motion.div>

                        {/* Live Status Indicator Bar */}
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="inline-flex items-center gap-3 px-6 py-2.5 bg-gradient-to-r from-emerald-50/80 via-white to-blue-50/80 border border-emerald-200/90 rounded-full shadow-[0_8px_20px_rgba(16,185,129,0.06)] mt-2"
                        >
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
                                <span className="text-emerald-700 font-black text-[10.5px] uppercase tracking-widest">Active Onboarding</span>
                            </div>
                            <div className="w-px h-3.5 bg-slate-200" />
                            <p className="text-slate-600 font-bold text-xs sm:text-sm">
                                Taking priority listings for <strong className="text-[#0b192c] font-black">{detail.title}</strong>
                            </p>
                        </motion.div>
                    </div>

                    {/* Market Metrics & Content */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
                    >
                        {/* Stats Column (Left - 4 cols) */}
                        <div className="lg:col-span-4 space-y-5">
                            {[
                                { label: "Anticipated Listings", value: `${(detail.title.length * 42) + 250}+`, icon: TrendingUp, color: "text-[#2563eb] bg-blue-50 border-blue-200", hoverBorder: "hover:border-blue-400" },
                                { label: "Daily Market Reach", value: `${(detail.title.length * 150) + 5000}+`, icon: Globe, color: "text-purple-600 bg-purple-50 border-purple-200", hoverBorder: "hover:border-purple-400" },
                                { label: "Verified Partners", value: `${(detail.title.length * 12) + 80}+`, icon: ShieldCheck, color: "text-emerald-600 bg-emerald-50 border-emerald-200", hoverBorder: "hover:border-emerald-400" }
                            ].map((stat, idx) => {
                                const IconComponent = stat.icon;
                                return (
                                    <motion.div 
                                        key={idx} 
                                        whileHover={{ y: -4, scale: 1.015 }}
                                        transition={{ duration: 0.25 }}
                                        className={`bg-white border border-slate-200/90 p-6 rounded-[2rem] shadow-[0_8px_24px_rgba(15,23,42,0.03)] ${stat.hoverBorder} transition-all duration-300 group flex items-center justify-between cursor-pointer`}
                                    >
                                        <div>
                                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{stat.label}</p>
                                            <h4 className="text-2xl sm:text-3xl font-display font-black text-[#0b192c] leading-none">{stat.value}</h4>
                                        </div>
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-xs ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
                                            <IconComponent size={22} strokeWidth={2.4} />
                                        </div>
                                    </motion.div>
                                );
                            })}
                            
                            {/* Pro-Level CTA Card */}
                            <motion.div 
                                whileHover={{ y: -4 }}
                                transition={{ duration: 0.3 }}
                                className="bg-gradient-to-b from-white via-white to-blue-50/40 border border-blue-200/90 p-7 sm:p-8 rounded-[2.4rem] text-center shadow-[0_14px_36px_rgba(37,99,235,0.08)] relative overflow-hidden group"
                            >
                                {/* Ambient glow backdrop */}
                                <div className="absolute -right-8 -top-8 w-28 h-28 bg-blue-100/60 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />

                                <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-[#1d4ed8] to-[#2563eb] text-white flex items-center justify-center mx-auto mb-4 shadow-[0_8px_20px_rgba(37,99,235,0.3)] group-hover:scale-105 transition-transform">
                                    <Sparkles size={24} className="text-amber-300" />
                                </div>

                                <h5 className="text-[#0b192c] font-display font-black text-xl mb-2 tracking-tight">Secure Your Position</h5>
                                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6 font-medium">
                                    Join the verified logistics network and secure early launch access in <strong className="text-[#0b192c]">{detail.title}</strong>.
                                </p>

                                {/* Upgraded 3D Hero Register Interest Button */}
                                <motion.div
                                    whileHover={{ y: -3, scale: 1.02 }}
                                    whileTap={{ scale: 0.97 }}
                                    transition={{ type: "spring", stiffness: 450, damping: 20 }}
                                    className="relative w-full"
                                >
                                    <Link 
                                        href="/community/register"
                                        className="relative flex items-center justify-center gap-3 w-full h-14 rounded-2xl bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#3b82f6] text-white font-display font-black text-xs uppercase tracking-wider shadow-[0_12px_28px_rgba(37,99,235,0.32)] hover:shadow-[0_18px_40px_rgba(37,99,235,0.48)] border border-blue-300/30 overflow-hidden transition-all duration-300 group/btn"
                                    >
                                        {/* Sheen light sweep overlay */}
                                        <div className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none" />

                                        <Zap size={16} className="text-amber-300 fill-amber-300 shrink-0 group-hover/btn:rotate-12 transition-transform" />
                                        <span className="relative z-10">Register Interest Now</span>
                                        <ArrowRight size={16} className="shrink-0 relative z-10 group-hover/btn:translate-x-1.5 transition-transform" />
                                    </Link>
                                </motion.div>

                                <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[10.5px] font-bold text-slate-500">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span>Instant Early-Access Priority Pass</span>
                                </div>
                            </motion.div>
                        </div>

                        {/* Description Column (Right - 8 cols) */}
                        <div className="lg:col-span-8">
                            <div className="border border-slate-200/90 rounded-[2.5rem] bg-gradient-to-b from-white via-white to-[#fbfdff] shadow-[0_12px_36px_rgba(15,23,42,0.04)] p-7 sm:p-10 lg:p-12 relative overflow-hidden">
                                <div className="absolute -right-12 -top-12 w-36 h-36 bg-blue-100/40 rounded-full blur-2xl pointer-events-none" />

                                <div className="flex items-center gap-3 pb-6 mb-6 border-b border-slate-100">
                                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-[#2563eb]">
                                        <CheckCircle2 size={20} strokeWidth={2.4} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl sm:text-2xl font-display font-black text-[#0b192c]">Module Specifications</h3>
                                        <p className="text-xs text-slate-500 font-semibold">Detailed architectural and functional breakdown</p>
                                    </div>
                                </div>

                                {detail.description && (
                                    <div
                                        className="prose prose-slate max-w-none text-slate-700 font-medium leading-[1.8] text-left
                                            prose-headings:font-display prose-headings:font-black prose-headings:tracking-tight prose-headings:text-[#0b192c] prose-headings:mt-6 prose-headings:mb-3
                                            prose-h2:text-2xl sm:prose-h2:text-3xl prose-h2:text-[#0b192c]
                                            prose-h3:text-xl sm:prose-h3:text-2xl prose-h3:text-[#0b192c]
                                            prose-p:text-sm sm:prose-p:text-base prose-p:mb-4 prose-p:text-slate-600
                                            prose-strong:font-black prose-strong:text-[#0b192c]
                                            prose-a:text-[#2563eb] prose-a:font-bold underline-offset-4 hover:prose-a:text-blue-700 transition-colors
                                            prose-li:marker:text-[#2563eb] prose-li:my-1.5 prose-li:text-sm sm:prose-li:text-base prose-li:text-slate-600
                                            prose-hr:border-slate-100 prose-hr:my-8
                                        "
                                        dangerouslySetInnerHTML={{ 
                                            __html: detail.description
                                                .replace(/height\s*:\s*[^;"]+;?/gi, '')
                                                .replace(/max-height\s*:\s*[^;"]+;?/gi, '')
                                                .replace(/overflow\s*:\s*[^;"]+;?/gi, '') 
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    </motion.div>

                    {/* Interactive Lead Generation Funnel */}
                    <div className="mt-16 sm:mt-20">
                        <BusinessGrowthFunnel aspect={detail.title} />
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    );
}