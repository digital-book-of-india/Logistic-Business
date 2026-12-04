"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import {
    ShieldCheck,
    User,
    FileText,
    Radio,
    MapPin,
    Check,
    X,
    Star,
    Database,
    Shield,
    RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";

const features = [
    {
        icon: <ShieldCheck size={22} className="text-blue-600" />,
        badge: "Accuracy Difference",
        title: "Verified Data Matters",
        body: "Real businesses. Real data. No fakes.",
    },
    {
        icon: <User size={22} className="text-blue-600" />,
        badge: "Stay Ahead",
        title: "Free Updates & Community Intelligence",
        body: "Real-time updates. Local insights.",
    },
    {
        icon: <FileText size={22} className="text-blue-600" />,
        badge: "Unlock Opportunities",
        title: "Exclusive Tender Access",
        body: "Find and bid on the right opportunities.",
    },
    {
        icon: <ShieldCheck size={22} className="text-blue-600" />,
        badge: "Build Instant Trust",
        title: "The DBI Verified Badge",
        body: "Show customers you're real.",
    },
    {
        icon: <Radio size={22} className="text-blue-600" />,
        badge: "Real-Time Reliability",
        title: "Accurate Active / Inactive Status",
        body: "Know before you connect.",
    },
    {
        icon: <MapPin size={22} className="text-blue-600" />,
        badge: "Reclaiming Your Neighborhood",
        title: "The Hyper-Local Growth Engine",
        body: "Reach nearby customers, faster.",
    },
];

const comparison = [
    {
        icon: <Database size={16} className="text-[#1B3358]" />,
        feature: "Data Quality",
        standard: "Self-claimed / Unverified",
        dbi: 'DBI Verified "Accuracy Shield"',
    },
    {
        icon: <Shield size={16} className="text-[#1B3358]" />,
        feature: "Opportunity",
        standard: "General listings",
        dbi: "Direct Tender Alerts (Domain-Specific)",
    },
    {
        icon: <ShieldCheck size={16} className="text-[#1B3358]" />,
        feature: "Trust Signal",
        standard: "Basic 5-Star Rating",
        dbi: "Official Business Certification Badge",
    },
    {
        icon: <MapPin size={16} className="text-[#1B3358]" />,
        feature: "Local Reach",
        standard: "Competes with global brands",
        dbi: "Prioritizes Your Neighborhood Customers",
    },
    {
        icon: <RefreshCw size={16} className="text-[#1B3358]" />,
        feature: "Status Sync",
        standard: "Static hours (often wrong)",
        dbi: "Live Active / Inactive Pulse",
    },
];

export default function WhyDBIClient() {
    return (
        <div className="min-h-screen bg-white relative overflow-hidden">
            <div className="absolute -top-16 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <Navbar />

            <main className="pt-24 relative z-10">
                <div className="container mx-auto px-4 max-w-7xl">

                    {/* First Section: Hero + Feature Cards */}
                    <div className="py-8 px-6 sm:px-12 mb-16">
                        {/* Hero */}
                        <div className="text-center mb-12 space-y-4">
                            <motion.span
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="inline-block bg-blue-50 text-blue-600 border border-blue-100 px-3 py-0.5 rounded-full text-xs font-semibold uppercase tracking-widest"
                            >
                                Why DBI
                            </motion.span>
                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-3xl sm:text-5xl font-display font-bold text-gray-900 leading-tight"
                            >
                                The Power of the{" "}
                                <span className="text-blue-600">Verified Collective</span>
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="text-gray-500 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed"
                            >
                                In a market where everyone is shouting for attention, DBI is the only platform that speaks the language of truth, growth, and community. We don&apos;t just list your business — we certify your existence and arm you with the tools to dominate your local economy.
                            </motion.p>
                        </div>

                        {/* Feature Cards */}
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {features.map((f, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.07 }}
                                    className="bg-white border border-gray-100 rounded-2xl p-6 flex flex-col gap-3 shadow-[0_2px_16px_rgba(15,23,42,0.05)] hover:shadow-[0_4px_24px_rgba(15,23,42,0.08)] transition-shadow duration-300"
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                            {f.icon}
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                            {f.badge}
                                        </span>
                                    </div>
                                    <h3 className="text-base font-bold text-gray-900 leading-snug">{f.title}</h3>
                                    <p className="text-sm text-gray-500 leading-relaxed">{f.body}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                </div>

                {/* Comparison Table */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-slate-100 py-14 w-full"
                >
                    <div className="container mx-auto px-4 max-w-7xl">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#1B3358]">
                                <span className="font-extrabold">DBI</span> vs Traditional Platforms
                            </h2>
                            <div className="w-16 h-1 bg-[#1B3358] rounded-full mx-auto mt-3" />
                        </div>
                        <div className="bg-white rounded-2xl overflow-hidden shadow-[0_4px_24px_rgba(15,23,42,0.06)] overflow-x-auto">
                            <table className="w-full min-w-[640px] text-sm">
                                <thead>
                                    <tr className="bg-[#1B3358]">
                                        <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-white font-semibold text-xs sm:text-sm w-1/3">
                                            <span className="flex items-center gap-2">
                                                <Star size={16} className="fill-white shrink-0" />
                                                Feature
                                            </span>
                                        </th>
                                        <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-white font-semibold text-xs sm:text-sm w-1/3">
                                            <span className="flex items-center gap-2">
                                                <X size={16} className="shrink-0" />
                                                Traditional Directories
                                            </span>
                                        </th>
                                        <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-white font-semibold text-xs sm:text-sm w-1/3">
                                            <span className="flex items-center gap-2">
                                                <Check size={16} className="shrink-0" />
                                                DBI Platform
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
                                            <td className="px-4 sm:px-6 py-3 sm:py-4 text-slate-600 text-xs sm:text-sm">
                                                <span className="flex items-center gap-2">
                                                    <X size={14} className="text-slate-400 shrink-0" />
                                                    {row.standard}
                                                </span>
                                            </td>
                                            <td className="px-4 sm:px-6 py-3 sm:py-4 text-slate-700 text-xs sm:text-sm">
                                                <span className="flex items-center gap-2">
                                                    <Check size={14} className="text-[#1B3358] shrink-0" />
                                                    {row.dbi}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}
