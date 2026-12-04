


"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BusinessGrowthFunnel from "@/components/BusinessGrowthFunnel";
import { 
    Loader2, 
    ArrowRight, 
    ArrowLeft, 
    Shield, 
    MapPin, 
    Users, 
    Search, 
    FileText,
    TrendingUp,
    Target
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface PageDetail {
    _id: string;
    description: string;
    category: { name: string; icon?: string };
    subcategory?: { name: string };
}

const COMPARISON_ROWS = [
    {
        icon: Shield,
        feature: "Trust Badge",
        unlisted: "None",
        verified: 'Green "verified" Tick',
    },
    {
        icon: MapPin,
        feature: "Map Visibility",
        unlisted: "Hidden / Generic",
        verified: "Pinned With Brand Logo",
    },
    {
        icon: Users,
        feature: "Customer Reach",
        unlisted: "Only Walk-ins",
        verified: "App & Map Discoverable",
    },
    {
        icon: Search,
        feature: "Enquiry Access",
        unlisted: "Manual only",
        verified: "Direct Digital Enquiries",
    },
    {
        icon: FileText,
        feature: "Verification",
        unlisted: "Unchecked",
        verified: "Kyc & Document Vetted",
    },
];

export default function VerifiedListingsBasicClient({ initialDetail }: { initialDetail?: PageDetail | null }) {
    const id = "69b8fd0f77ecc346db60bb6b";
    const router = useRouter();
    const [detail, setDetail] = useState<PageDetail | null>(initialDetail ?? null);
    const [loading, setLoading] = useState(!initialDetail);
    const [error, setError] = useState(false);
    const [showFunnel, setShowFunnel] = useState(false);

    useEffect(() => {
        const fetchDetail = async () => {
            const API = process.env.NEXT_PUBLIC_API_URL;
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
                <Loader2 className="w-10 h-10 text-[#2563eb] animate-spin" />
            </div>
        );
    }

    if (error || !detail) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center text-[#0d1d3a] p-4">
                <h1 className="text-4xl font-display font-black mb-3">404</h1>
                <p className="text-slate-500 mb-8 font-medium">Information not found.</p>
                <Link href="/" className="bg-[#2563eb] text-white px-8 py-3 rounded-full font-bold hover:bg-[#1d4ed8] transition-all">
                    Return Home
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#ffffff] relative overflow-hidden select-none text-[#0d1d3a] font-sans antialiased">
            
            {/* ======================================================== */}
            {/* COMPACT & ELEGANT BACKGROUND VECTOR CIRCLES & ACCENTS */}
            {/* ======================================================== */}

            {/* Bubble 1: Top-Right Compact Disc */}
            <div className="absolute -top-10 sm:-top-12 -right-10 sm:-right-14 w-44 sm:w-60 lg:w-72 h-44 sm:h-60 lg:h-72 rounded-full bg-[#cadbec]/75 pointer-events-none z-0" />

            {/* Bubble 2: Mid-Left Subtle Organic Circle */}
            <div className="absolute top-[26%] -left-16 sm:-left-24 w-52 sm:w-68 lg:w-80 h-52 sm:h-68 lg:h-80 rounded-full bg-[#d2e2f0]/65 pointer-events-none z-0" />

            {/* Bubble 3: Minimalist Modern Ring Accent */}
            <div className="absolute top-[32%] -left-6 sm:-left-10 w-28 sm:w-36 h-28 sm:h-36 rounded-full border-[8px] sm:border-[12px] border-[#c0d5e8]/45 pointer-events-none z-0" />

            {/* Bubble 4: Mid-Right Beside Mockup Card */}
            <div className="absolute top-[49%] -right-16 sm:-right-24 w-48 sm:w-64 lg:w-72 h-48 sm:h-64 lg:h-72 rounded-full bg-[#d6e5f3]/65 pointer-events-none z-0" />

            {/* Bubble 5: Lower-Left Crisp Disc */}
            <div className="absolute top-[70%] -left-12 sm:-left-16 w-40 sm:w-56 h-40 sm:h-56 rounded-full bg-[#cee0f0]/60 pointer-events-none z-0" />

            {/* Bubble 6: Bottom Corner Disc */}
            <div className="absolute top-[84%] -right-10 sm:-right-16 w-36 sm:w-52 h-36 sm:h-52 rounded-full bg-[#d3e3f2]/55 pointer-events-none z-0" />

            <Navbar />

            <main className="pt-24 sm:pt-28 lg:pt-32 pb-16 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">

                    {/* Back Button with 3D Tactile Hover */}
                    <div className="mb-6 sm:mb-8">
                        <button
                            onClick={() => router.back()}
                            className="inline-flex items-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full shadow-[0_4px_14px_rgba(59,130,246,0.32)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.45)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                        >
                            <ArrowLeft size={15} strokeWidth={2.6} className="text-white" />
                            <span>Back</span>
                        </button>
                    </div>

                    {/* Main Header & Sub-breadcrumbs */}
                    <motion.div 
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-center mb-12 sm:mb-16"
                    >
                        <h1 className="text-3xl sm:text-4xl lg:text-[50px] font-black text-[#0d1d3a] tracking-tight font-display mb-3 leading-[1.12]">
                            Verified Listings(Basic)
                        </h1>
                        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm font-extrabold text-[#2563eb] tracking-wider uppercase">
                            <span>Solutions</span>
                            <span className="text-[#93c5fd]">·</span>
                            <span>Verified Data</span>
                            <span className="text-[#93c5fd]">·</span>
                            <span>High Intensity</span>
                        </div>
                    </motion.div>

                    {/* The Foundation of Digital Trust - Editorial Stylized Heading */}
                    <motion.div 
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="mb-10 sm:mb-14 p-6 sm:p-7 rounded-3xl bg-white/90 backdrop-blur-sm border border-slate-200/80 shadow-[0_4px_20px_rgba(15,23,42,0.03)]"
                    >
                        <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-serif italic text-[#1d4ed8] tracking-tight mb-3.5 leading-snug">
                            The Foundation of Digital Trust
                        </h2>
                        <p className="text-sm sm:text-base lg:text-[16px] font-medium text-slate-700 leading-[1.85]">
                            A <strong className="font-extrabold text-[#0d1d3a]">Verified Listing</strong> is your business&apos;s official <strong className="font-extrabold text-[#0d1d3a]">Digital ID Card</strong>&mdash; a map-integrated profile that confirms your business is <span className="inline-block px-2.5 py-0.5 rounded-lg bg-sky-50 text-[#0284c7] font-semibold border border-sky-100 shadow-xs">legitimate, open and ready for customers</span>.
                        </p>
                    </motion.div>

                    {/* What You Get - Elegant Split Typography */}
                    <motion.div 
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="mb-12 sm:mb-16"
                    >
                        <h3 className="text-xl sm:text-2xl lg:text-[28px] font-black tracking-tight font-display mb-5 sm:mb-6">
                            <span className="text-[#0d1d3a]">What You </span>
                            <span className="text-[#2563eb] font-serif italic font-normal">Get</span>
                        </h3>
                        <div className="space-y-3 sm:space-y-3.5">
                            {[
                                { title: "Green Tick Verification", desc: "Verified through basic business documents like GST, Udyam or Trade License." },
                                { title: "Smart Map Integration", desc: "Precise GPS location for easy local discovery." },
                                { title: "Business Profile", desc: "Name, logo, hours, contact details and service categories." },
                                { title: "Real-Time Search Presence", desc: "Discoverable through our One-Step Enquiry system." },
                            ].map((item, idx) => (
                                <div key={idx} className="p-3.5 sm:p-4 rounded-2xl bg-white/80 hover:bg-white border border-slate-200/80 hover:border-blue-200 shadow-xs transition-all flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 text-sm sm:text-base lg:text-[15.5px]">
                                    <strong className="font-extrabold text-[#0d1d3a] shrink-0 tracking-tight">{item.title} &mdash;</strong>
                                    <span className="text-[#2563eb] font-semibold leading-relaxed">{item.desc}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Center Visual Mockup Showcase matching PDF */}
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.96 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="relative flex items-center justify-center my-12 sm:my-16"
                    >
                        {/* Soft localized aura */}
                        <div className="absolute w-[80%] h-[80%] rounded-full bg-blue-200/40 blur-[80px] pointer-events-none -z-0" />

                        <div className="relative w-full max-w-[500px] sm:max-w-[580px] aspect-[1.3/1] flex items-center justify-center">
                            <Image
                                src="/assets/verified-listing-mockup.png"
                                alt="StyleHub Verified Listing Showcase on Live Map"
                                fill
                                priority
                                className="object-contain mix-blend-multiply drop-shadow-[0_18px_40px_rgba(28,53,94,0.12)]"
                                sizes="(max-width: 640px) 95vw, 580px"
                            />
                        </div>
                    </motion.div>

                    {/* Why Go Verified? - Cursive Highlight */}
                    <motion.div 
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="mb-10 sm:mb-14"
                    >
                        <h3 className="text-xl sm:text-2xl lg:text-[28px] font-black tracking-tight font-display mb-5 sm:mb-6">
                            <span className="text-[#0d1d3a]">Why Go </span>
                            <span className="text-[#2563eb] font-serif italic font-normal">Verified?</span>
                        </h3>
                        <div className="space-y-3 sm:space-y-3.5">
                            {[
                                { title: "Zero Clutter", desc: "A structured directory built to connect searchers with providers." },
                                { title: "Local Authority", desc: "Become part of the official digital presence of your market." },
                                { title: "SEO Optimized", desc: "Improve visibility for relevant \"near me\" searches." },
                            ].map((item, idx) => (
                                <div key={idx} className="p-3.5 sm:p-4 rounded-2xl bg-white/80 hover:bg-white border border-slate-200/80 hover:border-blue-200 shadow-xs transition-all flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 text-sm sm:text-base lg:text-[15.5px]">
                                    <strong className="font-extrabold text-[#0d1d3a] shrink-0 tracking-tight">{item.title} &mdash;</strong>
                                    <span className="text-[#2563eb] font-semibold leading-relaxed">{item.desc}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* The Goal: Unknown - Trusted Callout (Editorial Cursive Accent) */}
                    <motion.div 
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="mb-12 sm:mb-16 p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-blue-50/80 via-sky-50/50 to-white border border-blue-200/70 shadow-[0_6px_24px_rgba(37,99,235,0.06)]"
                    >
                        <h4 className="text-base sm:text-lg lg:text-[21px] font-bold tracking-tight mb-2 leading-snug">
                            <span className="text-[#0d1d3a]">The Goal: Move your business from </span>
                            <span className="font-serif italic text-blue-600 font-semibold text-[1.12em] tracking-normal">Unknown &ndash; Trusted</span>.
                        </h4>
                        <p className="text-sm sm:text-base font-medium text-slate-700">
                            <span>A Verified Listing is the </span>
                            <span className="font-serif italic text-[#1d4ed8] font-bold text-[1.08em]">foundation for advanced growth features</span>.
                        </p>
                    </motion.div>

                    {/* Get Listed in 3 Steps */}
                    <motion.div 
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="mb-14 sm:mb-18"
                    >
                        <h3 className="text-xl sm:text-2xl lg:text-[28px] font-black tracking-tight font-display mb-5 sm:mb-6">
                            <span className="text-[#0d1d3a]">Get Listed in </span>
                            <span className="text-[#2563eb] font-serif italic font-normal">3 Steps</span>
                        </h3>
                        <div className="space-y-3 sm:space-y-3.5">
                            {[
                                { step: "01", action: "Submit Details", desc: "Business name & category" },
                                { step: "02", action: "Upload Proof", desc: "Registration / identity document" },
                                { step: "03", action: "Go Live", desc: "Verification complete + Green Tick + Map Listing" },
                            ].map((item, idx) => (
                                <div key={idx} className="p-3.5 sm:p-4 rounded-2xl bg-white/80 hover:bg-white border border-slate-200/80 hover:border-blue-200 shadow-xs transition-all flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 text-sm sm:text-base lg:text-[15.5px]">
                                    <strong className="font-extrabold text-[#0d1d3a] shrink-0 tracking-tight font-mono text-xs sm:text-sm bg-slate-100 px-2 py-0.5 rounded-md mr-1">{item.step}</strong>
                                    <strong className="font-extrabold text-[#0d1d3a] shrink-0 tracking-tight">{item.action} &mdash;</strong>
                                    <span className="text-[#2563eb] font-semibold leading-relaxed">{item.desc}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Comparison Table */}
                    <motion.div 
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55 }}
                        className="mb-16 sm:mb-20"
                    >
                        <div className="rounded-3xl border border-slate-200/90 bg-white/95 shadow-[0_8px_30px_rgba(15,23,42,0.06)] overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse min-w-[580px]">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-[#f8fafc] text-[11px] font-black uppercase tracking-widest">
                                            <th className="py-4 px-6 sm:px-8 text-[#0d1d3a]">FEATURE</th>
                                            <th className="py-4 px-6 sm:px-8 text-slate-500">UNLISTED BUSINESS</th>
                                            <th className="py-4 px-6 sm:px-8 text-[#2563eb]">VERIFIED LISTING (BASIC)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                                        {COMPARISON_ROWS.map((row, idx) => {
                                            const Icon = row.icon;
                                            return (
                                                <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                                                    <td className="py-4 px-6 sm:px-8 font-extrabold text-[#0d1d3a] flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 shadow-xs">
                                                            <Icon 
                                                                size={16} 
                                                                className="text-[#1d4ed8] drop-shadow-[0_2px_4px_rgba(37,99,235,0.25)]" 
                                                                strokeWidth={2.6} 
                                                            />
                                                        </div>
                                                        <span>{row.feature}</span>
                                                    </td>
                                                    <td className="py-4 px-6 sm:px-8 font-medium text-slate-500">
                                                        {row.unlisted}
                                                    </td>
                                                    <td className="py-4 px-6 sm:px-8 font-black text-[#2563eb]">
                                                        {row.verified}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>

                </div>

                {/* Grow Your Business Smarter Section with Interactive Floating Icons */}
                {!showFunnel ? (
                    <div className="relative py-16 sm:py-20 w-full overflow-hidden bg-gradient-to-b from-[#f5f9fd] to-[#eaf2fb] border-t border-slate-200/90">
                        <div className="container mx-auto px-4 max-w-4xl text-center relative z-10">
                            
                            {/* Decorative Floating 3D Trend Chart Icon */}
                            <motion.div 
                                animate={{ y: [-5, 5, -5], rotate: [-2, 2, -2] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                whileHover={{ scale: 1.15, rotate: 6 }}
                                className="hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 cursor-pointer"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-white border border-blue-200 shadow-[0_12px_28px_rgba(37,99,235,0.18)] flex items-center justify-center text-[#2563eb] transition-all">
                                    <TrendingUp size={30} strokeWidth={2.5} className="drop-shadow-sm" />
                                </div>
                            </motion.div>

                            {/* Decorative Floating 3D Target Bullseye Icon */}
                            <motion.div 
                                animate={{ y: [5, -5, 5], rotate: [2, -2, 2] }}
                                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                                whileHover={{ scale: 1.15, rotate: -6 }}
                                className="hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 cursor-pointer"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-white border border-blue-200 shadow-[0_12px_28px_rgba(37,99,235,0.18)] flex items-center justify-center text-[#2563eb] transition-all">
                                    <Target size={30} strokeWidth={2.5} className="drop-shadow-sm" />
                                </div>
                            </motion.div>

                            {/* Tag Badge */}
                            <div className="inline-block bg-white text-[#2563eb] border border-blue-200/80 text-[10.5px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4 shadow-xs">
                                INTERACTIVE STRATEGY
                            </div>

                            {/* Heading */}
                            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight font-display mb-3">
                                <span className="text-[#0d1d3a]">Grow Your Business </span>
                                <span className="text-[#2563eb] font-serif italic font-normal">Smarter</span>
                            </h2>

                            <p className="text-xs sm:text-sm lg:text-base text-slate-600 font-medium max-w-md mx-auto mb-8 leading-relaxed">
                                Answer a few quick questions to get a personalized growth plan tailored to your goals.
                            </p>

                            {/* 3D Movement CTA Button */}
                            <motion.button
                                whileHover={{ y: -4, scale: 1.03 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => setShowFunnel(true)}
                                className="inline-flex items-center gap-2.5 px-9 py-3.5 rounded-full bg-[#1b3b7a] hover:bg-[#152e60] text-white text-xs sm:text-sm font-black tracking-widest uppercase shadow-[0_8px_24px_rgba(27,59,122,0.32)] hover:shadow-[0_12px_28px_rgba(27,59,122,0.45)] transition-all cursor-pointer"
                            >
                                <span>START ANALYSIS</span>
                                <ArrowRight size={16} strokeWidth={2.5} />
                            </motion.button>
                        </div>
                    </div>
                ) : (
                    /* Funnel Container */
                    <div className="container mx-auto px-4 max-w-4xl py-12 growth-funnel-wrapper">
                        <BusinessGrowthFunnel aspect={detail.subcategory?.name || detail.category.name} />
                    </div>
                )}
            </main>

            <Footer />

            {/* Global Force Contrast for Funnel inner elements */}
            <style jsx global>{`
                .growth-funnel-wrapper, 
                .growth-funnel-wrapper h1, 
                .growth-funnel-wrapper h2, 
                .growth-funnel-wrapper h3, 
                .growth-funnel-wrapper h4, 
                .growth-funnel-wrapper p, 
                .growth-funnel-wrapper span, 
                .growth-funnel-wrapper label {
                    color: #0d1d3a !important;
                }
                .growth-funnel-wrapper input, 
                .growth-funnel-wrapper textarea {
                    color: #0d1d3a !important;
                    background-color: #ffffff !important;
                    border: 1px solid #cbd5e1 !important;
                }
                .growth-funnel-wrapper input::placeholder, 
                .growth-funnel-wrapper textarea::placeholder {
                    color: #64748b !important;
                }
            `}</style>
        </div>
    );
}