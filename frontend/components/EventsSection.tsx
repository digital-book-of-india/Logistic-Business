


"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Users, Rocket, Share2, TrendingUp } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import React from "react";

const EVENT_HIGHLIGHTS = [
    { icon: Users, title: "Meet Investors", desc: "In person & online", color: "text-[#2563eb] bg-blue-50 border-blue-100" },
    { icon: Rocket, title: "Discover Startups", desc: "Pitch · Collaborate", color: "text-[#9333ea] bg-purple-50 border-purple-100" },
    { icon: Share2, title: "Build Connections", desc: "Network across India", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { icon: TrendingUp, title: "Grow Your Business", desc: "Deals, leads & reach", color: "text-amber-600 bg-amber-50 border-amber-100" },
];

export default function EventsSection() {
    // Pro-level 3D interactive physics
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const smoothMouseX = useSpring(mouseX, { stiffness: 180, damping: 22 });
    const smoothMouseY = useSpring(mouseY, { stiffness: 180, damping: 22 });

    const rotateX = useTransform(smoothMouseY, [-0.5, 0.5], [8, -8]);
    const rotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-10, 10]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const xPct = (e.clientX - rect.left) / width - 0.5;
        const yPct = (e.clientY - rect.top) / height - 0.5;
        mouseX.set(xPct);
        mouseY.set(yPct);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    return (
        <section 
            className="relative py-5 sm:py-7 lg:py-8 bg-gradient-to-b from-[#eef4fa] via-[#e5eef7] to-[#eaf1f8] overflow-hidden select-none" 
            id="events"
        >
            {/* Multi-Layered Soft Ambient Background Shading */}
            <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#f3f7fb] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/2 left-[10%] -translate-y-1/2 w-[500px] sm:w-[600px] h-[500px] sm:h-[600px] rounded-full bg-[#cde0f5]/45 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute top-1/3 right-[5%] w-[450px] sm:w-[550px] h-[450px] sm:h-[550px] rounded-full bg-[#d6e5f7]/55 blur-[130px] pointer-events-none -z-0" />
            <div className="absolute -bottom-16 left-1/3 w-[500px] h-[220px] rounded-full bg-[#b9d5f5]/30 blur-[110px] pointer-events-none -z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">

                    {/* Left Column: Heading, Subtitle & CTA */}
                    <motion.div 
                        className="lg:col-span-5 flex flex-col items-start"
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55, ease: "easeOut" }}
                    >
                        {/* Sub-Header Pill */}
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_2px_8px_rgba(15,23,42,0.04)] text-[10.5px] font-black uppercase tracking-widest text-slate-700 mb-5 sm:mb-6">
                            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                            India&apos;s First Hybrid Investment Summit
                        </div>

                        {/* Title with Relaxed Line-Height */}
                        <h2 className="text-3xl sm:text-4xl lg:text-[46px] xl:text-[52px] font-black tracking-tight leading-[1.2] sm:leading-[1.18] text-[#0d1d3a] font-display flex flex-col gap-2 sm:gap-3">
                            <span>Upcoming</span>
                            <span className="text-[#2563eb]">Hybrid Events</span>
                        </h2>

                        {/* Subtitle */}
                        <p className="mt-5 sm:mt-6 text-sm sm:text-base lg:text-[15px] font-medium text-slate-600 max-w-md leading-[1.7]">
                            Join India&apos;s premier hybrid investment summit — bringing together investors, businesses and innovators in person and online.
                        </p>

                        {/* View Events CTA Button */}
                        <div className="mt-6 sm:mt-7">
                            <Link
                                href="/summit-2026"
                                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#1b3b7a] hover:bg-[#152e60] text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-[0_8px_20px_rgba(27,59,122,0.28)] hover:shadow-[0_12px_24px_rgba(27,59,122,0.38)] hover:translate-x-1 active:scale-95 transition-all duration-300"
                            >
                                <span>View Events</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* Event Highlights */}
                        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-6 sm:mt-8 w-full max-w-md">
                            {EVENT_HIGHLIGHTS.map((item) => (
                                <div
                                    key={item.title}
                                    className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.05)] hover:-translate-y-0.5 hover:border-blue-200 transition-all duration-300"
                                >
                                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 border ${item.color}`}>
                                        <item.icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2.3} />
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-[11.5px] sm:text-[13px] font-black text-[#0d1d3a] leading-tight">
                                            {item.title}
                                        </span>
                                        <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 leading-snug mt-0.5">
                                            {item.desc}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right Column: Full Cover 3D Stage (Zero Extra Gap, Natural Full Image) */}
                    <div 
                        onMouseMove={handleMouseMove}
                        onMouseLeave={handleMouseLeave}
                        className="lg:col-span-7 relative flex items-center justify-center w-full perspective-[1000px] mt-4 lg:mt-0"
                    >
                        {/* Dynamic 3D Floor Lighting */}
                        <motion.div 
                            style={{ x: useTransform(smoothMouseX, [-0.5, 0.5], [-20, 20]) }}
                            className="absolute w-[95%] h-[95%] rounded-full bg-blue-400/20 blur-[90px] pointer-events-none -z-0" 
                        />

                        {/* 3D Floating Mesh Wrapper */}
                        <motion.div
                            style={{
                                rotateX,
                                rotateY,
                                transformStyle: "preserve-3d",
                            }}
                            animate={{
                                y: [-4, 4, -4],
                            }}
                            transition={{
                                y: {
                                    duration: 4.5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                },
                            }}
                            className="relative w-full h-[240px] sm:h-[340px] md:h-[420px] lg:h-[440px] xl:h-[470px] flex items-center justify-center cursor-grab active:cursor-grabbing"
                        >
                            <div className="relative w-full h-full">
                                <Image
                                    src="/assets/upcoming-event-summit1.webp"
                                    alt="Upcoming Hybrid Events Desk Showcase"
                                    fill
                                    className="object-contain md:object-cover rounded-3xl drop-shadow-[0_20px_45px_rgba(30,58,138,0.22)] pointer-events-none transition-transform duration-300"
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 60vw, 850px"
                                />
                            </div>
                        </motion.div>
                    </div>

                </div>

                {/* Past Events */}
                <div className="mt-10 sm:mt-14">
                    <div className="mb-4 flex items-center gap-3">
                        <h3 className="font-display text-3xl font-black leading-[1.2] tracking-tight text-[#0d1d3a] sm:text-4xl lg:text-[46px] xl:text-[52px]">
                            Past <span className="text-[#2563eb]">Events</span>
                        </h3>
                        <span className="h-px flex-1 bg-slate-300/60" />
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="group flex w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-[0_6px_20px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(15,23,42,0.12)]">
                            <div className="relative w-[38%] shrink-0 sm:w-[34%]">
                                <Image
                                    src="/diwali/gifts-hampers.webp"
                                    alt="AI Driven Diwali Mela 2026"
                                    fill
                                    sizes="(max-width: 640px) 38vw, 300px"
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4 sm:p-6">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-slate-600">
                                        Past Event
                                    </span>
                                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-amber-700">
                                        AI Driven
                                    </span>
                                </div>
                                <h4 className="font-display text-xl font-black leading-[1.2] tracking-tight text-[#0d1d3a] sm:text-3xl">
                                    AI Driven Diwali Mela 2026
                                </h4>
                                <p className="text-xs font-bold text-[#2563eb] sm:text-sm">1 &ndash; 10 Nov 2026 &middot; Har Diwali Gift, Ek Hi Jagah</p>
                                <p className="text-xs font-medium leading-relaxed text-slate-600 sm:text-sm">
                                    An AI driven festive marketplace that connected families, corporates and sellers across India.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}