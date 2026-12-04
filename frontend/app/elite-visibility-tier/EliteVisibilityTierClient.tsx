"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BusinessGrowthFunnel from "@/components/BusinessGrowthFunnel";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    Star,
    ShieldCheck,
    Crown,
    Search,
    MapPin,
    Users,
    Image as ImageIcon,
    Shield,
} from "lucide-react";

const features = [
    {
        label: "Market Takeover:",
        body: "Get the Primary Banner & Sponsor of the Day in your zone.",
    },
    {
        label: "Category Monopoly:",
        body: "Stand out with a Gold Animated Map Icon in broad category searches.",
    },
    {
        label: "Predictive Recommendations:",
        body: "AI proactively recommends your business to relevant customers.",
    },
    {
        label: "Immersive 360° Tours:",
        body: "Professional 360° virtual walkthroughs let customers explore before visiting.",
    },
];

const hierarchy = [
    {
        label: "1. Total Mindshare:",
        body: "Be the first choice across maps, banners, and AI recommendations.",
    },
    {
        label: "2. Prestige & Trust:",
        body: "Elite status signals success, reliability, and leadership in your area.",
    },
    {
        label: "3. Hyper-Conversion:",
        body: "Elite placements can drive up to 10× more digital enquiries than standard verified listings.",
    },
];

const comparison = [
    {
        icon: <Search size={16} className="text-[#1B3358]" />,
        feature: "Search Rank",
        badge: "Top 5 Results",
        elite: "Absolute Rank #1 (pinned)",
    },
    {
        icon: <MapPin size={16} className="text-[#1B3358]" />,
        feature: "Map Presence",
        badge: "Standard Pin",
        elite: "Gold Pulsing Animated Landmark",
    },
    {
        icon: <Users size={16} className="text-[#1B3358]" />,
        feature: "User Reach",
        badge: "Reactive (Search-based)",
        elite: "Proactive (push Notifications & Banners)",
    },
    {
        icon: <ImageIcon size={16} className="text-[#1B3358]" />,
        feature: "Visuals",
        badge: "Photo Gallery",
        elite: "360° VR Tour & Drone Shots",
    },
    {
        icon: <Shield size={16} className="text-[#1B3358]" />,
        feature: "Exclusivity",
        badge: "Unlimited per category",
        elite: "Limited (only 3 Per Market Zone)",
    },
];

export default function EliteVisibilityTierClient() {
    const router = useRouter();
    const [showFunnel, setShowFunnel] = useState(false);

    return (
        <div className="min-h-screen bg-white relative overflow-hidden">
            <div className="absolute -top-16 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <div className="absolute top-1/3 -left-32 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <div className="absolute bottom-24 -left-16 w-40 h-40 sm:w-56 sm:h-56 bg-blue-50 rounded-full pointer-events-none" />
            <Navbar />

            <main className="pt-24 relative z-10">
                <div className="container mx-auto px-4 max-w-7xl">
                    <div className="py-8 px-6 sm:px-12 mb-16">

                        {/* Back */}
                        <button
                            onClick={() => router.back()}
                            className="inline-flex items-center gap-2 bg-[#1B3358] text-white text-xs font-semibold px-4 py-2 rounded-full mb-8 hover:opacity-90 transition-opacity"
                        >
                            <ArrowLeft size={14} />
                            Back
                        </button>

                        {/* Hero */}
                        <div className="text-center mb-10 space-y-3">
                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-3xl sm:text-5xl font-display font-bold text-[#1B3358] leading-tight"
                            >
                                Elite Visibility Tier
                            </motion.h1>
                            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-blue-500">
                                <span>Solutions</span>
                                <span className="text-blue-300">&middot;</span>
                                <span>Verified Data</span>
                                <span className="text-blue-300">&middot;</span>
                                <span>High Intensity</span>
                            </div>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.15 }}
                                className="text-blue-500 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed pt-3"
                            >
                                The Elite Visibility Tier is our highest, invitation-only level&mdash;designed for businesses that want to become the landmark of their zone. If Growth Suite is the &ldquo;brain,&rdquo; Elite is the &ldquo;voice and face&rdquo; of the business.
                            </motion.p>
                        </div>

                        {/* Super-Premium Features */}
                        <section className="mb-12">
                            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#1B3358] mb-6">
                                Super-Premium <span className="text-blue-600">Features</span>
                            </h2>
                            <div className="space-y-4">
                                {features.map((f, i) => (
                                    <p key={i} className="text-sm sm:text-base leading-relaxed">
                                        <span className="font-bold text-[#1B3358]">{f.label}</span>{" "}
                                        <span className="text-blue-500">{f.body}</span>
                                    </p>
                                ))}
                            </div>
                        </section>

                        {/* Visibility Hierarchy */}
                        <section className="mb-12">
                            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#1B3358] mb-4">
                                Visibility <span className="text-blue-600">Hierarchy</span>
                            </h2>
                            <h3 className="text-lg sm:text-xl font-bold text-blue-600 mb-5">
                                Why Elite is the Ultimate Investment
                            </h3>
                            <div className="space-y-4">
                                {hierarchy.map((h, i) => (
                                    <p key={i} className="text-sm sm:text-base leading-relaxed">
                                        <span className="font-bold text-[#1B3358]">{h.label}</span>{" "}
                                        <span className="text-blue-500">{h.body}</span>
                                    </p>
                                ))}
                            </div>
                        </section>

                        {/* The Concept */}
                        <section className="mb-12">
                            <p className="text-base sm:text-lg leading-relaxed">
                                <span className="font-bold text-[#1B3358]">The Concept: </span>
                                <span className="text-blue-500">Don&apos;t compete for the market</span>{" "}
                                <span className="font-bold text-[#1B3358]">&mdash; define the market.</span>
                            </p>
                        </section>

                        {/* How to Qualify */}
                        <section>
                            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#1B3358] mb-6">
                                How to <span className="text-blue-600">Qualify</span>
                            </h2>
                            <div className="space-y-4">
                                <p className="text-sm sm:text-base leading-relaxed">
                                    <span className="font-bold text-[#1B3358]">1. Proven Performance: </span>
                                    <span className="text-blue-500">Strong ratings in our Realistic Review system.</span>
                                </p>
                                <p className="text-sm sm:text-base leading-relaxed">
                                    <span className="font-bold text-[#1B3358]">2. Operational Excellence: </span>
                                    <span className="text-blue-500">
                                        Use of <span className="font-bold text-[#1B3358]">Professional Growth Suite</span> for seamless lead handling.
                                    </span>
                                </p>
                                <p className="text-sm sm:text-base leading-relaxed">
                                    <span className="font-bold text-[#1B3358]">3. Exclusive Slots: </span>
                                    <span className="text-blue-500">
                                        Only <span className="font-bold text-[#1B3358]">3 Elite slots per market</span> to maintain exclusivity and high ROI.
                                    </span>
                                </p>
                            </div>
                        </section>
                    </div>
                </div>

                {/* Comparison Table */}
                <div className="container mx-auto px-4 max-w-7xl mb-16">
                    <div className="px-6 sm:px-12">
                        <div className="bg-white rounded-2xl overflow-hidden shadow-[0_4px_24px_rgba(15,23,42,0.06)] border border-slate-100 overflow-x-auto">
                            <table className="w-full min-w-[560px] text-sm">
                                <thead>
                                    <tr className="bg-[#1B3358]">
                                        <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-white font-semibold text-xs w-1/3">
                                            <span className="flex items-center gap-2">
                                                <Star size={14} className="fill-white shrink-0" />
                                                FEATURE
                                            </span>
                                        </th>
                                        <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-white font-semibold text-xs w-1/3">
                                            <span className="flex items-center gap-2">
                                                <ShieldCheck size={14} className="shrink-0" />
                                                BADGE LISTING
                                            </span>
                                        </th>
                                        <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-white font-semibold text-xs w-1/3">
                                            <span className="flex items-center gap-2">
                                                <Crown size={14} className="shrink-0" />
                                                ELITE VISIBILITY TIER
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {comparison.map((row, i) => (
                                        <tr
                                            key={i}
                                            className={`border-b border-slate-100 last:border-0 transition-colors ${i % 2 === 0 ? "bg-white" : "bg-slate-50"}`}
                                        >
                                            <td className="px-4 sm:px-6 py-3 sm:py-4">
                                                <span className="flex items-center gap-2.5 text-[#1B3358] font-semibold text-xs sm:text-sm">
                                                    {row.icon}
                                                    {row.feature}
                                                </span>
                                            </td>
                                            <td className="px-4 sm:px-6 py-3 sm:py-4 text-slate-500 text-xs sm:text-sm">
                                                {row.badge}
                                            </td>
                                            <td className="px-4 sm:px-6 py-3 sm:py-4 text-[#1B3358] font-semibold text-xs sm:text-sm">
                                                {row.elite}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* CTA */}
                {!showFunnel ? (
                    <div className="relative bg-slate-100 py-16 sm:py-20 w-full overflow-hidden">
                        <div
                            className="absolute top-0 left-0 w-0 h-0 pointer-events-none"
                            style={{ borderTop: "70px solid #1B3358", borderRight: "70px solid transparent" }}
                        />
                        <div
                            className="absolute bottom-0 right-0 w-0 h-0 pointer-events-none"
                            style={{ borderBottom: "90px solid #1B3358", borderLeft: "90px solid transparent" }}
                        />
                        <div className="absolute -top-10 right-16 w-40 h-40 bg-blue-100/60 rounded-full pointer-events-none" />
                        <div className="absolute bottom-10 -right-10 w-32 h-32 bg-blue-100/60 rounded-full pointer-events-none" />
                        <div
                            className="absolute bottom-10 left-10 w-20 h-20 pointer-events-none opacity-60"
                            style={{
                                backgroundImage: "radial-gradient(circle, #94a3b8 1.5px, transparent 1.5px)",
                                backgroundSize: "10px 10px",
                            }}
                        />

                        <div className="container mx-auto px-4 max-w-7xl text-center relative z-10">
                            <span className="inline-flex items-center gap-2 bg-blue-100 text-[#1B3358] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
                                <Crown size={14} className="text-amber-500" />
                                Interactive Strategy
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#1B3358] mb-4">
                                Grow Your Business Smarter
                            </h2>
                            <p className="text-gray-500 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
                                Answer a few quick questions to get a personalized growth plan tailored to your goals.
                            </p>
                            <button
                                onClick={() => setShowFunnel(true)}
                                className="inline-flex items-center gap-3 bg-[#1B3358] text-white font-bold uppercase tracking-widest text-sm px-8 py-4 rounded-full hover:opacity-90 transition-opacity"
                            >
                                Start Analysis
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <BusinessGrowthFunnel aspect="elite-visibility" />
                )}
            </main>

            <Footer />
        </div>
    );
}
