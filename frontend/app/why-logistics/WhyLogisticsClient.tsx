"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
    ShieldCheck,
    Truck,
    FileText,
    Radio,
    MapPin,
    Check,
    X,
    Star,
    Database,
    Shield,
    RefreshCw,
    Warehouse,
    ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

const features = [
    {
        icon: <ShieldCheck size={22} className="text-blue-600" />,
        badge: "Verified Network",
        title: "Verified Fleet & Carrier Data",
        body: "Real transporters, fleet owners, and 3PL warehouses with KYC & GST checks — no ghost listings.",
    },
    {
        icon: <Truck size={22} className="text-blue-600" />,
        badge: "End-to-End Modes",
        title: "FTL, PTL, Express & Cold Chain",
        body: "From 32-ft multi-axle containers to hyperlocal last-mile riders, find the exact capacity for every lane.",
    },
    {
        icon: <FileText size={22} className="text-blue-600" />,
        badge: "Direct Quotes",
        title: "Transparent Rate & Lane Discovery",
        body: "Compare per-km, per-kg, or per-trip rate cards and request direct quotations without middleman markups.",
    },
    {
        icon: <Warehouse size={22} className="text-blue-600" />,
        badge: "Storage & 3PL",
        title: "Verified Warehousing & Fulfilment",
        body: "Discover bonded warehouses, cold storage, and cross-docking hubs by pincode and capacity.",
    },
    {
        icon: <Radio size={22} className="text-blue-600" />,
        badge: "Live Reliability",
        title: "Real-Time Fleet & Route Status",
        body: "Check vehicle availability, E-POD support, and GPS tracking readiness before you dispatch.",
    },
    {
        icon: <MapPin size={22} className="text-blue-600" />,
        badge: "Pan-India Reach",
        title: "Hyperlocal to National Corridors",
        body: "Connect with verified logistics partners serving metro hubs, industrial belts, and tier-2/3 pincodes.",
    },
];

const comparison = [
    {
        icon: <Database size={16} className="text-[#1B3358]" />,
        feature: "Partner Verification",
        standard: "Unverified brokers / static phone lists",
        logistics: "KYC, GST & fleet-verified Logistics Partners",
    },
    {
        icon: <Shield size={16} className="text-[#1B3358]" />,
        feature: "Capability Clarity",
        standard: "Generic transport listings",
        logistics: "Payload, body type, cold-chain & ODC specs upfront",
    },
    {
        icon: <ShieldCheck size={16} className="text-[#1B3358]" />,
        feature: "Trust & Compliance",
        standard: "No proof of transit insurance or POD",
        logistics: "Transit insurance, E-POD & GPS tracking indicators",
    },
    {
        icon: <MapPin size={16} className="text-[#1B3358]" />,
        feature: "Corridor & Pincode Match",
        standard: "Manual calling across multiple agents",
        logistics: "Direct lane & pincode serviceability discovery",
    },
    {
        icon: <RefreshCw size={16} className="text-[#1B3358]" />,
        feature: "Fleet Availability",
        standard: "Outdated availability & hidden charges",
        logistics: "Live availability status & transparent rate terms",
    },
];

export default function WhyLogisticsClient() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <div className="min-h-screen bg-white relative overflow-hidden">
            <div className="absolute -top-16 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <Navbar />

            <main className="pt-24 relative z-10">
                <div className="container mx-auto px-4 max-w-7xl">
                    {/* First Section: Hero + Feature Cards */}
                    <div className="py-8 px-2 sm:px-8 lg:px-12 mb-12 sm:mb-16">
                        {/* Hero */}
                        <div className="text-center mb-12 space-y-4">
                            <motion.span
                                initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="inline-block bg-blue-50 text-blue-600 border border-blue-100 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-widest"
                            >
                                Why Logistics
                            </motion.span>
                            <motion.h1
                                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.08 }}
                                className="text-3xl sm:text-5xl font-display font-bold text-gray-900 leading-tight"
                            >
                                The Power of a{" "}
                                <span className="text-blue-600">Verified Logistics Network</span>
                            </motion.h1>
                            <motion.p
                                initial={prefersReducedMotion ? false : { opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.16 }}
                                className="text-gray-500 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed"
                            >
                                Moving freight across India shouldn&apos;t rely on guesswork. Digital Book of Logistics connects businesses with verified fleet operators, courier networks, and warehousing partners — with transparent capabilities, lane coverage, and direct quotes.
                            </motion.p>
                        </div>

                        {/* Feature Cards with 3D-inspired lift and touch-safe fallback */}
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {features.map((f, i) => (
                                <motion.div
                                    key={f.title}
                                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: prefersReducedMotion ? 0 : i * 0.06 }}
                                    className="group bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col gap-3 shadow-[0_2px_16px_rgba(15,23,42,0.05)] hover:shadow-[0_12px_28px_rgba(37,99,235,0.12)] hover:-translate-y-1 hover:border-blue-200 active:scale-[0.99] transition-all duration-300"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                                            {f.icon}
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                                            {f.badge}
                                        </span>
                                    </div>
                                    <h3 className="text-base font-bold text-gray-900 leading-snug group-hover:text-blue-700 transition-colors">
                                        {f.title}
                                    </h3>
                                    <p className="text-sm text-gray-500 leading-relaxed">{f.body}</p>
                                </motion.div>
                            ))}
                        </div>

                        {/* CTA row */}
                        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                            <Link
                                href="/register/logistics"
                                className="inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-7 py-3 text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
                            >
                                Register Logistics Partner
                                <ArrowRight size={16} />
                            </Link>
                            <Link
                                href="/search"
                                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 px-7 py-3 text-sm font-bold shadow-sm transition-all active:scale-95"
                            >
                                Explore Carriers &amp; Hubs
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Comparison Table */}
                <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-slate-100 py-14 w-full"
                >
                    <div className="container mx-auto px-4 max-w-7xl">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#1B3358]">
                                <span className="font-extrabold">Logistics</span> Platform vs Traditional Brokers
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
                                                Capability
                                            </span>
                                        </th>
                                        <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-white font-semibold text-xs sm:text-sm w-1/3">
                                            <span className="flex items-center gap-2">
                                                <X size={16} className="shrink-0" />
                                                Traditional Freight Directories
                                            </span>
                                        </th>
                                        <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-white font-semibold text-xs sm:text-sm w-1/3">
                                            <span className="flex items-center gap-2">
                                                <Check size={16} className="shrink-0" />
                                                Digital Book of Logistics
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {comparison.map((row, i) => (
                                        <tr
                                            key={row.feature}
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
                                            <td className="px-4 sm:px-6 py-3 sm:py-4 text-slate-700 text-xs sm:text-sm font-medium">
                                                <span className="flex items-center gap-2">
                                                    <Check size={14} className="text-emerald-600 shrink-0" />
                                                    {row.logistics}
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
