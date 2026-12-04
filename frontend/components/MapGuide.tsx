

"use client";

import React from "react";
import { motion } from "framer-motion";
import { MapPin, Navigation, PhoneCall, Zap, Map as MapIcon, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const MAP_FEATURES = [
    {
        title: "Carrier & Hub Discovery",
        desc: "Find verified transporters, FTL/PTL fleet operators, warehouses, and courier hubs on an interactive map.",
        icon: MapPin,
        iconColor: "text-[#2563eb]",
        iconBg: "bg-[#e8f1fc]"
    },
    {
        title: "Smart Corridor Routing",
        desc: "Plan highway lanes and get accurate distance and route guidance between pickup and delivery hubs.",
        icon: Navigation,
        iconColor: "text-[#2563eb]",
        iconBg: "bg-[#e8f1fc]"
    },
    {
        title: "Instant Carrier Connect",
        desc: "Call, WhatsApp, or view fleet payload specs and rate cards directly from the map.",
        icon: PhoneCall,
        iconColor: "text-[#2563eb]",
        iconBg: "bg-[#e8f1fc]"
    },
    {
        title: "Live Route Updates",
        desc: "Track corridor progress, distance estimates, and serviceability across Indian pincodes.",
        icon: Zap,
        iconColor: "text-[#2563eb]",
        iconBg: "bg-[#e8f1fc]"
    }
];

export default function MapGuide() {
    return (
        <section 
            className="py-5 sm:py-7 lg:py-8 bg-gradient-to-b from-[#eaf2fb] via-[#e2edfa] to-[#e8f1fb] relative overflow-hidden select-none" 
            id="business-map"
        >
            {/* Ambient Multi-Layered Light Blue Shading matching reference */}
            <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#f3f7fb] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/4 left-[5%] w-[500px] h-[500px] rounded-full bg-[#bfdbfe]/50 blur-[130px] pointer-events-none -z-0" />
            <div className="absolute top-1/2 right-[5%] -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-[#c7dffa]/60 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute -bottom-20 left-1/3 w-[500px] h-[250px] rounded-full bg-[#dbeafe]/70 blur-[120px] pointer-events-none -z-0" />

            {/* Subtle decorative dot matrix grid on sides */}
            <div className="hidden xl:block absolute left-6 top-1/3 w-28 h-44 opacity-25 bg-[radial-gradient(#2563eb_1.5px,transparent_1.5px)] [background-size:16px_16px] pointer-events-none" />
            <div className="hidden xl:block absolute right-6 top-1/3 w-28 h-44 opacity-25 bg-[radial-gradient(#2563eb_1.5px,transparent_1.5px)] [background-size:16px_16px] pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                {/* Header */}
                <div className="text-center mb-8 sm:mb-10 space-y-2.5">
                    <motion.h2
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="text-3xl sm:text-4xl lg:text-[48px] xl:text-[52px] font-black tracking-tight text-[#0d1d3a] font-display"
                    >
                        Explore India&apos;s <span className="text-[#2563eb]">Logistics Map</span>
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-slate-600 text-xs sm:text-sm md:text-[15px] max-w-2xl mx-auto leading-relaxed font-medium"
                    >
                        Discover verified transporters, explore nearby warehouses, plan freight corridors, and connect with logistics partners across India.
                    </motion.p>
                </div>

                {/* 2-Column Content Layout */}
                <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,620px)_minmax(0,1fr)] lg:gap-10">
                    
                    {/* Left Column: Map Guide UI Preview */}
                    <motion.div
                        initial={{ opacity: 0, x: -24 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="relative w-full flex items-center justify-center"
                    >
                        {/* Soft blue aura behind screenshot */}
                        <div className="absolute inset-0 rounded-3xl bg-blue-400/20 blur-[50px] -z-0 pointer-events-none" />

                        <div className="relative w-full max-w-[620px] aspect-[1521/1034] rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_20px_45px_-10px_rgba(30,58,138,0.2)] border border-slate-200/90 bg-white">
                            <Image
                                src="/assets/map-guide-pincode.webp"
                                alt="Explore India's Logistics Map Interactive Experience"
                                fill
                                priority
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 620px"
                                className="object-cover"
                                quality={100}
                            />
                        </div>
                    </motion.div>

                    {/* Right Column: 4 Clean Soft-Glass Cards */}
                    <motion.div 
                        initial={{ opacity: 0, x: 24 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="space-y-2.5 sm:space-y-3"
                    >
                        {MAP_FEATURES.map((item, idx) => (
                            <div
                                key={idx}
                                className="group flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white/85 hover:bg-white backdrop-blur-xl border border-white/80 hover:border-blue-300 shadow-[0_4px_18px_-4px_rgba(37,99,235,0.06)] hover:shadow-[0_12px_28px_-6px_rgba(37,99,235,0.16)] hover:-translate-y-0.5 transition-all duration-300"
                            >
                                <div className={`shrink-0 w-10 h-10 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:bg-[#2563eb] group-hover:text-white transition-all duration-300`}>
                                    <item.icon size={19} strokeWidth={2.2} />
                                </div>
                                <div className="space-y-0.5 flex-1">
                                    <h3 className="text-sm sm:text-[14.5px] font-bold text-[#0d1d3a] group-hover:text-[#2563eb] transition-colors leading-snug">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs text-slate-500 leading-relaxed font-normal">
                                        {item.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </motion.div>

                </div>

                {/* Centered CTA Pill Button */}
                <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="flex justify-center mt-8 sm:mt-10"
                >
                    <Link
                        href="/nearby-map"
                        className="inline-flex items-center gap-2 px-8 sm:px-9 py-3 sm:py-3.5 rounded-full bg-[#1e40af] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_10px_24px_rgba(30,64,175,0.3)] hover:shadow-[0_14px_30px_rgba(30,64,175,0.42)] hover:scale-[1.02] active:scale-95 transition-all duration-300"
                    >
                        <MapIcon size={15} />
                        <span>Explore The Business Map</span>
                        <ArrowRight size={14} />
                    </Link>
                </motion.div>

            </div>
        </section>
    );
}