






"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import React from "react";
import { 
    ArrowRight, 
    MapPin, 
    Users, 
    Calendar, 
    Star 
} from "lucide-react";

const BOTTOM_HIGHLIGHTS = [
    {
        title: "FTL & PTL\nFreight",
        icon: MapPin
    },
    {
        title: "Express &\nLast-Mile",
        icon: Users
    },
    {
        title: "Warehousing\n& Cold Chain",
        icon: Calendar
    },
    {
        title: "Packers &\nSpecial Cargo",
        icon: Star
    }
];

export default function BrowseByNeed() {
    return (
        <section 
            className="relative py-5 sm:py-7 lg:py-8 bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] overflow-hidden select-none" 
            id="categories"
        >
            {/* Ambient Background Soft Light Blue Shading */}
            <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/2 left-[5%] -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-[#cce1f8]/45 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute top-1/3 right-[5%] w-[480px] h-[480px] rounded-full bg-[#dbe8f7]/55 blur-[130px] pointer-events-none -z-0" />
            <div className="absolute -bottom-16 left-1/3 w-[550px] h-[240px] rounded-full bg-[#b9d5f5]/30 blur-[120px] pointer-events-none -z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                
                {/* Main Grid: 7-col visual + 5-col content */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 xl:gap-8 items-center">
                    
                    {/* VISUAL COLUMN (Mobile: order-2, Desktop: order-1) */}
                    <div className="lg:col-span-7 order-2 lg:order-1 relative flex items-center justify-center w-full mt-2 lg:mt-0">
                        {/* Soft Radial Lighting behind visual */}
                        <div className="absolute w-[90%] h-[90%] rounded-full bg-blue-400/25 blur-[105px] pointer-events-none -z-0" />

                        {/* Gentle float only — no tilt / zoom on hover or click */}
                        <motion.div
                            animate={{ y: [-4, 4, -4] }}
                            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                            className="relative w-full max-w-[720px] aspect-[1277/887] pointer-events-none"
                        >
                            {/* The PNG is transparent on its right ~28%; the box is sized to the
                                artwork only and the image overflows to the right, so the visual
                                sits flush next to the text instead of leaving a dead gap. */}
                            <div className="absolute inset-y-0 left-0 w-[138.9%]">
                                <Image
                                    src="/assets/india-map-categories-v1.webp"
                                    alt="Every Freight Mode You Need — Logistics Catalog Map"
                                    fill
                                    className="object-contain drop-shadow-[0_24px_50px_rgba(30,58,138,0.22)]"
                                    sizes="(max-width: 1024px) 140vw, 1000px"
                                />
                            </div>
                        </motion.div>
                    </div>

                    {/* CONTENT COLUMN (Mobile: order-1, Desktop: order-2) */}
                    <motion.div 
                        className="lg:col-span-5 order-1 lg:order-2 flex flex-col items-center text-center lg:items-start lg:text-left lg:pl-2"
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55, ease: "easeOut" }}
                    >
                        {/* Sub-Header Pill */}
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-slate-200/90 shadow-sm text-[10.5px] font-black uppercase tracking-widest text-slate-700 mb-4 sm:mb-5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                            Logistics Catalog
                        </div>

                        {/* Title with clear vertical gap */}
                        <h2 className="text-3xl sm:text-4xl lg:text-[44px] xl:text-[50px] font-black tracking-tight leading-[1.2] sm:leading-[1.18] text-[#0d1d3a] font-display flex flex-col gap-2 sm:gap-2.5">
                            <span>Every Freight Mode</span>
                            <span className="text-[#2563eb]">You Need</span>
                        </h2>

                        {/* Subtitle with spacious leading */}
                        <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-[15px] font-medium text-slate-600 max-w-xl leading-[1.7] mx-auto lg:mx-0">
                            Experience India&apos;s comprehensive logistics catalog. From road, air, rail, and sea freight to 3PL warehousing, cold storage, and last-mile courier delivery — we&apos;ve mapped every capability.
                        </p>

                        {/* Explore All Categories Button */}
                        <div className="mt-6 sm:mt-7">
                            <Link
                                href="/explore-categories"
                                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#1b3b7a] hover:bg-[#152e60] text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-[0_8px_20px_rgba(27,59,122,0.28)] hover:shadow-[0_12px_24px_rgba(27,59,122,0.38)] hover:translate-x-1 active:scale-95 transition-all duration-300"
                            >
                                <span>Explore Logistics Categories</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* 4 HIGHLIGHT FEATURES */}
                        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-3 mt-7 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-300/60">
                            {BOTTOM_HIGHLIGHTS.map((item, idx) => (
                                <div 
                                    key={idx} 
                                    className={`flex flex-col items-center sm:items-start text-center sm:text-left px-2 py-1 ${
                                        idx !== 3 ? "sm:border-r border-slate-300/60" : ""
                                    }`}
                                >
                                    <div className="w-8 h-8 flex items-center justify-center text-[#2563eb] mb-1.5 hover:scale-110 transition-transform">
                                        <item.icon size={21} strokeWidth={2} />
                                    </div>
                                    <span className="text-[11.5px] font-bold text-slate-800 leading-snug whitespace-pre-line">
                                        {item.title}
                                    </span>
                                </div>
                            ))}
                        </div>

                    </motion.div>

                </div>

            </div>
        </section>
    );
}