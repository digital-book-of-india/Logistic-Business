

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CUSTOM_PAGE_IDS } from "@/lib/page-routes";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import BusinessGrowthFunnel from "@/components/BusinessGrowthFunnel";
import {
    Loader2,
    ArrowLeft,
    ShieldCheck,
    Award,
    TrendingUp,
    CheckCircle2,
    Star,
    PlayCircle,
    BarChart3,
    MapPin,
    MessageSquareText,
} from "lucide-react";
import Link from "next/link";
import { splitDescription } from "@/lib/split-description";

interface PageDetail {
    _id: string;
    description: string;
    image: string;
    category: { name: string; icon?: string };
    subcategory?: { name: string };
}

export default function BadgeListingsClient({ initialDetail }: { initialDetail?: PageDetail | null }) {
    const id = CUSTOM_PAGE_IDS.badgeListings;
    const router = useRouter();
    const [detail, setDetail] = useState<PageDetail | null>(initialDetail ?? null);
    const [loading, setLoading] = useState(!initialDetail);
    const [error, setError] = useState(false);
    const { cleanDescription, extractedTable } = splitDescription(detail?.description);


    useEffect(() => {
        const fetchDetail = async () => {
            const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";
            try {
                const res = await fetch(`${API}/page-details/${id}`);
                const data = await res.json();
                if (data.success && data.data) {
                    setDetail(data.data);
                } else {
                    if (!initialDetail) setError(true);
                }
            } catch (err) {
                console.error("Failed to fetch detail:", err);
                if (!initialDetail) setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchDetail();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-[#1B3358] animate-spin" />
            </div>
        );
    }

    if (error || !detail) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center text-slate-900 p-4">
                <h1 className="text-4xl font-black mb-4 text-slate-900">404</h1>
                <p className="text-slate-500 mb-8">Information not found.</p>
                <Link
                    href="/"
                    className="bg-[#1B3358] text-white px-8 py-3 rounded-full font-bold hover:opacity-90 transition-all"
                >
                    Return Home
                </Link>
            </div>
        );
    }

    const title = detail.subcategory?.name || detail.category.name;

    return (
        <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-200 relative overflow-hidden">
            {/* Decorative background blobs — matching brand pages */}
            <div className="absolute -top-16 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <div className="absolute top-1/3 -left-32 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <div className="absolute bottom-24 -left-16 w-40 h-40 sm:w-56 sm:h-56 bg-blue-50 rounded-full pointer-events-none" />

            <Navbar />

            <main className="relative overflow-hidden pt-28 pb-20 z-10">
                <div className="container mx-auto px-4 max-w-7xl relative z-10">
                    {/* ========================================== */}
                    {/* 1. BACK BUTTON                              */}
                    {/* ========================================== */}
                    <div className="max-w-7xl mx-auto mb-8">
                        <motion.button
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            onClick={() => router.back()}
                            className="inline-flex items-center gap-2 bg-[#1B3358] text-white text-xs font-semibold px-4 py-2 rounded-full hover:opacity-90 transition-opacity"
                        >
                            <ArrowLeft size={14} />
                            Back
                        </motion.button>
                    </div>

                    <div className="max-w-7xl mx-auto text-center mb-10">
                        <span className="text-[10px] sm:text-xs font-bold tracking-widest text-blue-600 uppercase bg-blue-100/80 px-3 py-1 rounded-full mb-4 inline-block">
                            {title}
                        </span>
                        <motion.h1
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-3xl md:text-5xl font-display font-black tracking-tight text-[#1B3358] mb-4"
                        >
                            {title}
                        </motion.h1>
                        <div className="flex items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-blue-500">
                            <span>Solutions</span>
                            <span className="text-blue-300">&middot;</span>
                            <span>Verified Data</span>
                            <span className="text-blue-300">&middot;</span>
                            <span>High Intensity</span>
                        </div>
                    </div>

                    {/* ========================================== */}
                    {/* 2. TITLE, BADGES & SUB-DESCRIPTION          */}
                    {/* ========================================== */}
                    <div className="max-w-7xl mx-auto mb-14">
                        <motion.h2
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-3xl md:text-5xl font-display font-black tracking-tight mb-5 text-[#1B3358]"
                        >
                            The Gold Standard of <span className="text-blue-600">{title}</span>
                        </motion.h2>

                        <div className="flex flex-col gap-2 mb-5 text-sm">
                            <p className="text-slate-700">
                                <strong className="font-bold text-[#1B3358]">Verified Listing</strong>{" "}
                                <span className="text-blue-500">— Legitimacy</span>
                            </p>
                            <p className="text-slate-700">
                                <strong className="font-bold text-[#1B3358]">Badge Listing</strong>{" "}
                                <span className="text-blue-500">— Authority + Performance</span>
                            </p>
                        </div>

                        <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-2xl">
                            Badge Listing un businesses ke liye hai jo apne local market mein
                            stand out, perform aur lead karna chahte hain.
                        </p>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-7xl mx-auto mb-20 grid grid-cols-1 lg:grid-cols-3 gap-6"
                    >
                        {/* Left: Illustrative graphic card */}
                        <div className="lg:col-span-2 relative overflow-hidden rounded-[2rem] border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-sky-50 p-6 md:p-10 flex flex-col justify-between shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                            <div>
                                <span className="text-[10px] sm:text-xs font-bold tracking-widest text-blue-600 uppercase bg-blue-100/80 px-3 py-1 rounded-full mb-4 inline-block">
                                    Badge Program
                                </span>
                                <h3 className="text-2xl md:text-3xl font-display font-black text-[#1B3358] mb-2">
                                    The Gold Standard of <span className="text-blue-600">{title}</span>
                                </h3>
                                <p className="text-slate-500 text-sm mb-8 max-w-md">
                                    Stand out. Get noticed. Lead your local market.
                                </p>
                            </div>

                            {/* Container with background image */}
                            <div className="relative w-full rounded-2xl overflow-hidden shadow-sm min-h-[340px] md:min-h-[400px] flex items-center justify-center bg-sky-50 border border-blue-100">
                                {/* Background Image */}
                                <img
                                    src="/badges.png"
                                    alt="Isometric Map Background"
                                    className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                                />

                                {/* Soft overlay */}
                                <div className="absolute inset-0 bg-[#1B3358]/5 backdrop-blur-[0.5px]"></div>

                                {/* Floating Card 1: Verified Listing (Top Left) */}
                                <div className="absolute top-4 left-4 sm:left-6 rounded-xl bg-white/90 backdrop-blur-md border border-blue-100 shadow-lg px-3.5 py-2.5 z-20 transform -rotate-2">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                        <div>
                                            <p className="text-[10px] text-slate-400 font-medium leading-tight">Status</p>
                                            <p className="text-xs text-[#1B3358] font-bold">Verified Listing</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Card 2: Badge Listing / Active Badge (Top Right / Beside it) */}
                                <div className="absolute top-4 right-4 sm:right-6 rounded-xl bg-white/90 backdrop-blur-md border border-blue-100 shadow-lg px-3.5 py-2.5 z-20 transform rotate-2">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck size={16} className="text-blue-600 shrink-0" />
                                        <div>
                                            <p className="text-[10px] text-slate-400 font-medium leading-tight">Authority</p>
                                            <p className="text-xs text-[#1B3358] font-bold">Badge Active</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right: What You Get list */}
                        <div className="rounded-[2rem] border border-blue-100 bg-white p-8 flex flex-col justify-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-6">
                                What You Get
                            </h4>
                            <ul className="space-y-4 text-sm">
                                <li className="flex items-start gap-3">
                                    <span className="shrink-0 w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                                        <ShieldCheck className="w-4 h-4 text-[#1B3358]" />
                                    </span>
                                    <div>
                                        <strong className="text-[#1B3358] block">Authority Badge</strong>
                                        <span className="text-slate-500 text-xs">
                                            Category-specific badge builds instant trust.
                                        </span>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="shrink-0 w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                                    </span>
                                    <div>
                                        <strong className="text-[#1B3358] block">Top-of-Map Priority</strong>
                                        <span className="text-slate-500 text-xs">
                                            Appear at the top of relevant searches.
                                        </span>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="shrink-0 w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
                                        <Star className="w-4 h-4 text-amber-600" />
                                    </span>
                                    <div>
                                        <strong className="text-[#1B3358] block">Trust Score</strong>
                                        <span className="text-slate-500 text-xs">
                                            Realistic reviews show your performance.
                                        </span>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="shrink-0 w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
                                        <PlayCircle className="w-4 h-4 text-purple-600" />
                                    </span>
                                    <div>
                                        <strong className="text-[#1B3358] block">Featured Profile</strong>
                                        <span className="text-slate-500 text-xs">
                                            Showcase products with Hero Video &amp; HD Gallery.
                                        </span>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="shrink-0 w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                                        <BarChart3 className="w-4 h-4 text-[#1B3358]" />
                                    </span>
                                    <div>
                                        <strong className="text-[#1B3358] block">Performance Standard</strong>
                                        <span className="text-slate-500 text-xs">
                                            High-quality standards to maintain the badge.
                                        </span>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </motion.div>

                    {/* ========================================== */}
                    {/* 4. CMS DESCRIPTION + EXTRACTED TABLE        */}
                    {/* ========================================== */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-7xl mx-auto mb-16 px-4"
                    >
                        <div className="text-left font-sans text-slate-800 space-y-12">
                            {/* What You Get */}
                            <div>
                                <h2 className="text-2xl lg:text-3xl font-display font-black text-[#1B3358] mb-4 tracking-tight">
                                    What You <span className="text-blue-600">Get</span>
                                </h2>
                                <ul className="space-y-3 text-slate-600 text-base lg:text-lg">
                                    <li>
                                        <strong className="text-[#1B3358] font-semibold">Authority Badge</strong> — <span className="text-slate-500">Category-specific badge that instantly builds trust.</span>
                                    </li>
                                    <li>
                                        <strong className="text-[#1B3358] font-semibold">Top-of-Map Priority</strong> — <span className="text-slate-500">Appear at the top of relevant searches.</span>
                                    </li>
                                    <li>
                                        <strong className="text-[#1B3358] font-semibold">Trust Score</strong> — <span className="text-slate-500">Realistic Reviews ke basis par clear performance signal.</span>
                                    </li>
                                    <li>
                                        <strong className="text-[#1B3358] font-semibold">Featured Profile</strong> — <span className="text-slate-500">Showcase products with Hero Video & HD Gallery.</span>
                                    </li>
                                    <li>
                                        <strong className="text-[#1B3358] font-semibold">Performance Standard</strong> — <span className="text-slate-500">Badge maintain karne ke liye high-quality standards required.</span>
                                    </li>
                                </ul>
                            </div>

                            {/* Who Needs It? */}
                            <div>
                                <h2 className="text-2xl lg:text-3xl font-display font-black text-[#1B3358] mb-4 tracking-tight">
                                    Who <span className="text-blue-600">Needs It?</span>
                                </h2>
                                <ul className="space-y-3 text-slate-600 text-base lg:text-lg">
                                    <li>
                                        <strong className="text-[#1B3358] font-semibold">Market Leaders</strong> — <span className="text-slate-500">Apni existing authority ko digitally reflect karna.</span>
                                    </li>
                                    <li>
                                        <strong className="text-[#1B3358] font-semibold">New Challengers</strong> — <span className="text-slate-500">Better quality ke saath established competitors ke beech quickly stand out karna.</span>
                                    </li>
                                    <li>
                                        <strong className="text-[#1B3358] font-semibold">Premium Businesses</strong> — <span className="text-slate-500">Trust aur quality ko highlight karna.</span>
                                    </li>
                                </ul>
                            </div>

                            {/* The Insight */}
                            <div className="rounded-2xl border border-blue-100 bg-blue-50/60 px-6 py-6 sm:px-8 sm:py-8 border-l-4 border-l-blue-500">
                                <h2 className="text-2xl lg:text-3xl font-display font-black text-[#1B3358] mb-3 tracking-tight">
                                    The Insight
                                </h2>
                                <p className="text-xl lg:text-2xl text-blue-600 italic font-medium leading-relaxed">
                                    In a crowded market, the{" "}
                                    <span className="text-[#1B3358] font-bold not-italic">
                                        Badge is the Fast Track to Visibility & Authority.
                                    </span>
                                </p>
                            </div>

                            {/* How to Earn the Badge */}
                            <div>
                                <h2 className="text-2xl lg:text-3xl font-display font-black text-[#1B3358] mb-6 tracking-tight">
                                    How to Earn <span className="text-blue-600">the Badge</span>
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.06)]">
                                        <div className="w-9 h-9 rounded-full bg-[#1B3358] text-white flex items-center justify-center text-sm font-bold mb-3">
                                            01
                                        </div>
                                        <strong className="text-[#1B3358] font-semibold block mb-1">Get Verified</strong>
                                        <span className="text-slate-500 text-sm">Basic Verified Listing required</span>
                                    </div>
                                    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.06)]">
                                        <div className="w-9 h-9 rounded-full bg-[#1B3358] text-white flex items-center justify-center text-sm font-bold mb-3">
                                            02
                                        </div>
                                        <strong className="text-[#1B3358] font-semibold block mb-1">Quality Audit</strong>
                                        <span className="text-slate-500 text-sm">Service quality / customer satisfaction review</span>
                                    </div>
                                    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.06)]">
                                        <div className="w-9 h-9 rounded-full bg-[#1B3358] text-white flex items-center justify-center text-sm font-bold mb-3">
                                            03
                                        </div>
                                        <strong className="text-[#1B3358] font-semibold block mb-1">Activate Authority</strong>
                                        <span className="text-slate-500 text-sm">Badge goes live + boosted rank + Featured Destination</span>
                                    </div>
                                </div>
                            </div>
                        </div>


                    {extractedTable && (
    <div className="relative mt-10 w-full rounded-3xl border border-blue-100 bg-white/80 p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-md">
        
        
        <div className="absolute -top-1 -left-1 w-12 h-12 overflow-hidden pointer-events-none">
            <div className="absolute -top-6 -left-6 w-12 h-12 bg-[#EBF3FE] rotate-45 rounded-br-2xl"></div>
        </div>
        
        
        <div className="absolute -bottom-1 -right-1 w-12 h-12 overflow-hidden pointer-events-none">
            <div className="absolute -bottom-6 -right-6 w-12 h-12 bg-[#EBF3FE] -rotate-45 rounded-tl-2xl"></div>
        </div>

        <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[640px] border-collapse text-left relative z-10">
            <thead>
                <tr className="bg-[#EBF3FE] text-[#1B3358] rounded-2xl">
                    <th className="rounded-l-2xl px-6 py-4 font-bold text-xs uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                           
                            <svg className="w-4 h-4 text-[#1B3358]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                            Feature
                        </div>
                    </th>
                    <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                           
                            <svg className="w-4 h-4 text-[#1B3358]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            Verified Listing (Basic)
                        </div>
                    </th>
                    <th className="rounded-r-2xl px-6 py-4 font-bold text-xs uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                           
                            <svg className="w-4 h-4 text-[#1B3358]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3l3.057 3 3.943-3 3.943 3L19 3l1 13H4L5 3z" />
                            </svg>
                            Badge Listing (Premium)
                        </div>
                    </th>
                </tr>
            </thead>
            <tbody className="divide-y divide-blue-50 text-sm">
                
                <tr className="transition-colors hover:bg-blue-50/40">
                    <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-3">
                        <span className="p-2 rounded-xl bg-blue-50 text-[#1B3358]">👁️</span>
                        Visual Identity
                    </td>
                    <td className="px-6 py-4 text-slate-600">Standard Green Tick</td>
                    <td className="px-6 py-4 font-medium text-slate-800">Gold-Tier Authority Badge</td>
                </tr>

                
                <tr className="transition-colors hover:bg-blue-50/40">
                    <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-3">
                        <span className="p-2 rounded-xl bg-blue-50 text-[#1B3358]">🔍</span>
                        Search Placement
                    </td>
                    <td className="px-6 py-4 text-slate-600">Standard Listing</td>
                    <td className="px-6 py-4 font-medium text-slate-800">Priority Top-Of-Search</td>
                </tr>

                
                <tr className="transition-colors hover:bg-blue-50/40">
                    <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-3">
                        <span className="p-2 rounded-xl bg-blue-50 text-[#1B3358]">ℹ️</span>
                        Information
                    </td>
                    <td className="px-6 py-4 text-slate-600">Basic Contact & Hours</td>
                    <td className="px-6 py-4 font-medium text-slate-800">Rich Media (Video & HD Gallery)</td>
                </tr>

               
                <tr className="transition-colors hover:bg-blue-50/40">
                    <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-3">
                        <span className="p-2 rounded-xl bg-blue-50 text-[#1B3358]">🛡️</span>
                        Trust Signal
                    </td>
                    <td className="px-6 py-4 text-slate-600">"This business exists"</td>
                    <td className="px-6 py-4 font-medium text-slate-800">"This Business Is A Top Performer"</td>
                </tr>


                <tr className="transition-colors hover:bg-blue-50/40">
                    <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-3">
                        <span className="p-2 rounded-xl bg-blue-50 text-[#1B3358]">⭐</span>
                        Realistic Reviews
                    </td>
                    <td className="px-6 py-4 text-slate-600">Standard Access</td>
                    <td className="px-6 py-4 font-medium text-slate-800">Featured Reviews & Trust Score</td>
                </tr>

               
                <tr className="transition-colors hover:bg-blue-50/40">
                    <td className="px-6 py-4 font-medium text-[#1B3358] flex items-center gap-3">
                        <span className="p-2 rounded-xl bg-blue-50 text-[#1B3358]">👥</span>
                        Customer Reach
                    </td>
                    <td className="px-6 py-4 text-slate-600">Local Search</td>
                    <td className="px-6 py-4 font-medium text-slate-800">Featured In "Market Recommendations"</td>
                </tr>
            </tbody>
        </table>
        </div>
    </div>
)}



                    </motion.div>

                    {/* ========================================== */}
                    {/* 5. LEAD GEN FUNNEL / CTA                    */}
                    {/* ========================================== */}
                    <div className="max-w-7xl mx-auto">
                        <BusinessGrowthFunnel aspect={title} />
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
