
"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { EventsGraphic, VerifiedGraphic, AiSearchGraphic, FranchiseGraphic, VoiceGraphic, CommunityGraphic } from "./PlatformGraphics";
import Image from "next/image";
import Link from "next/link";
import React, { useRef } from "react";

// Pro 3D Feature Card with Dynamic Tilt and Matching Brand Hover
function FeatureCard3D({
    card,
    className = ""
}: {
    card: {
        title: string;
        graphic: React.ComponentType;
        href: string;
        color: string;
        iconBg: string;
        hoverBorder: string;
        hoverShadow: string;
        glow: string;
        external?: boolean;
    };
    className?: string;
}) {
    const cardRef = useRef<HTMLAnchorElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x, { stiffness: 350, damping: 25 });
    const mouseYSpring = useSpring(y, { stiffness: 350, damping: 25 });

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        x.set((e.clientX - rect.left) / rect.width - 0.5);
        y.set((e.clientY - rect.top) / rect.height - 0.5);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            className={`perspective-[900px] w-full ${className}`}
        >
            <Link
                ref={cardRef}
                href={card.href}
                {...(card.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className={`group relative flex flex-col items-center justify-between p-3 sm:p-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.05)] ${card.hoverBorder} ${card.hoverShadow} hover:-translate-y-1 active:scale-95 transition-all duration-300 w-full min-h-[128px] sm:min-h-[136px] overflow-hidden`}
            >
                {/* 3D Depth Content */}
                <div 
                    style={{ transform: "translateZ(26px)" }}
                    className="flex flex-col items-center justify-between w-full h-full pointer-events-none"
                >
                    {/* Matching Icon Background */}
                    <div className="w-14 h-14 sm:w-[60px] sm:h-[60px] transition-transform duration-300 group-hover:scale-110 drop-shadow-sm">
                        <card.graphic />
                    </div>

                    <span className="mt-2 text-center text-[11px] font-extrabold leading-tight text-slate-800 transition-colors group-hover:text-[#2563eb] sm:text-[11.5px]">
                        {card.title.split("\n")[0]}
                        {card.title.split("\n")[1] && (
                            <span className="block font-semibold text-slate-500">{card.title.split("\n")[1]}</span>
                        )}
                    </span>
                </div>

                {/* Subtle Hover Radial Glow */}
                <div className={`absolute -right-2 -top-2 w-16 h-16 ${card.glow} rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10`} />

                {/* Diagonal Glass Sheen Sweep */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none rounded-2xl z-20" />
            </Link>
        </motion.div>
    );
}

const FEATURE_CARDS = [
    {
        title: "FTL & PTL\nFreight",
        graphic: EventsGraphic,
        href: "/search",
        color: "text-purple-600",
        iconBg: "bg-purple-50",
        hoverBorder: "hover:border-purple-400",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(147,51,234,0.2)]",
        glow: "bg-purple-400/35"
    },
    {
        title: "Verified\nCarriers",
        graphic: VerifiedGraphic,
        href: "/why-logistics",
        color: "text-emerald-600",
        iconBg: "bg-emerald-50",
        hoverBorder: "hover:border-emerald-400",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(16,185,129,0.2)]",
        glow: "bg-emerald-400/35"
    },
    {
        title: "Pincode &\nLane Search",
        graphic: AiSearchGraphic,
        href: "/search",
        color: "text-cyan-600",
        iconBg: "bg-cyan-50",
        hoverBorder: "hover:border-cyan-400",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(8,145,178,0.2)]",
        glow: "bg-cyan-400/35"
    },
    {
        title: "Logistics\nFranchise",
        graphic: FranchiseGraphic,
        href: "https://franchise.digitalbookofindia.com",
        external: true,
        color: "text-orange-600",
        iconBg: "bg-orange-50",
        hoverBorder: "hover:border-orange-400",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(234,88,12,0.2)]",
        glow: "bg-orange-400/35"
    },
    {
        title: "Warehousing\n& 3PL",
        graphic: VoiceGraphic,
        href: "/explore-categories",
        color: "text-teal-600",
        iconBg: "bg-teal-50",
        hoverBorder: "hover:border-teal-400",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(13,148,136,0.2)]",
        glow: "bg-teal-400/35"
    },
    {
        title: "Partner\nNetwork",
        graphic: CommunityGraphic,
        href: "/register/logistics",
        color: "text-sky-600",
        iconBg: "bg-sky-50",
        hoverBorder: "hover:border-sky-400",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(2,132,199,0.2)]",
        glow: "bg-sky-400/35"
    }
];

export default function PlatformIntro() {
    return (
        <section 
            className="relative w-full py-5 sm:py-7 lg:py-8 bg-[#f3f7fb] overflow-hidden select-none" 
            id="about"
        >
            {/* Seamless ambient background glow curves */}
            <div className="absolute top-0 right-0 w-[65%] h-full bg-gradient-to-l from-[#e5eff9]/95 via-[#eff5fb]/50 to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/2 right-[5%] -translate-y-1/2 w-[480px] h-[480px] rounded-full bg-[#d6e7f9]/50 blur-[120px] pointer-events-none -z-0" />
            <div className="absolute -bottom-24 left-0 w-72 h-72 rounded-full bg-blue-100/40 blur-[90px] pointer-events-none -z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 xl:gap-8 items-center">
                    
                    {/* Left Column Content */}
                    <motion.div 
                        className="lg:col-span-6 flex flex-col items-center text-center z-10"
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                    >
                        {/* Indian Flag Circular Roundel Badge */}
                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200/90 shadow-sm mb-3 sm:mb-4">
                            <span className="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full overflow-hidden border border-slate-200 shadow-inner">
                                <span className="absolute inset-x-0 top-0 h-[33.33%] bg-[#FF9933]" />
                                <span className="absolute inset-x-0 top-[33.33%] h-[33.34%] bg-white flex items-center justify-center">
                                    <svg className="h-1.5 w-1.5 text-[#000080]" viewBox="0 0 24 24" fill="currentColor">
                                        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" fill="none" />
                                        <circle cx="12" cy="12" r="2" fill="currentColor" />
                                    </svg>
                                </span>
                                <span className="absolute inset-x-0 bottom-0 h-[33.33%] bg-[#128807]" />
                            </span>
                            
                            <span className="uppercase font-black tracking-widest text-[9.5px] sm:text-[10px] text-slate-700">
                                Digital Book of Logistics
                            </span>
                        </div>

                        {/* Title with Proper Gap */}
                        <h2 className="text-3xl sm:text-4xl lg:text-[42px] xl:text-[48px] font-black tracking-tight text-[#0d1d3a] font-display flex flex-col gap-0.5 sm:gap-1.5 leading-tight sm:leading-[1.15]">
                            <span>Building India&apos;s</span>
                            <span className="text-[#2563eb]">Logistics OS</span>
                        </h2>

                        {/* Subtitle */}
                        <p className="mt-2.5 sm:mt-3.5 text-xs sm:text-sm lg:text-[15px] font-medium text-slate-600 max-w-xl leading-relaxed mx-auto">
                            Your verified logistics network for a faster, connected, and resilient Indian supply chain.
                        </p>

                        {/* 6 Feature Cards: 2 columns on mobile, 3 columns on larger screens */}
                        <div className="w-full my-5 sm:my-6">
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-3">
                                {FEATURE_CARDS.map((card, idx) => (
                                    <FeatureCard3D 
                                        key={idx} 
                                        card={card}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Explore Platform Button + trust points */}
                        <div className="flex flex-col sm:flex-row sm:flex-wrap items-center sm:items-center gap-x-5 gap-y-3 w-full justify-center">
                        <Link
                            href="/nearby-map"
                            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#173775] hover:bg-[#122c5e] text-white text-xs sm:text-sm font-black tracking-wide shadow-[0_6px_18px_rgba(23,55,117,0.28)] hover:shadow-[0_10px_22px_rgba(23,55,117,0.38)] active:scale-95 transition-all duration-300"
                        >
                            <span>Explore Platform</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11.5px] sm:text-xs font-bold text-slate-600">
                                {["Verified carriers", "Pan-India lanes", "Direct quotes"].map((point) => (
                                    <li key={point} className="flex items-center gap-1.5">
                                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2.5} />
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>

                    {/* Right Column: Transparent 3D Map */}
                    <div className="lg:col-span-6 flex items-center justify-center relative mt-2 sm:mt-6 lg:mt-0 w-full overflow-hidden sm:overflow-visible">
                        {/* Ambient Floor Glow under map */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[300px] sm:w-[460px] h-[140px] rounded-full bg-cyan-300/30 blur-[65px] pointer-events-none -z-0" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] rounded-full bg-blue-400/22 blur-[85px] pointer-events-none -z-0" />

                        {/* Outer Floating Animation without overwriting translateX */}
                        <motion.div 
                            animate={{ y: [0, -6, 0] }}
                            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
                            className="relative w-full flex items-center justify-center lg:justify-start"
                        >
                            {/* The PNG is transparent on its left ~45% — mobile shifts it left to centre the map;
                                desktop pulls it left with a negative margin so the map sits next to the text. */}
                            <div className="relative w-full max-w-[340px] xs:max-w-[400px] sm:max-w-[560px] md:max-w-[660px] lg:max-w-none lg:w-[645px] xl:w-[720px] lg:shrink-0 h-[330px] xs:h-[360px] sm:h-[380px] lg:h-[430px] xl:h-[480px] flex items-center justify-center -translate-x-[33%] scale-[1.5] xs:scale-[1.5] sm:scale-100 sm:-translate-x-[24%] md:translate-x-0 mx-auto lg:mx-0 lg:-ml-[240px] xl:-ml-[210px]">
                                <Image
                                    src="/assets/india-business-os-map1.webp"
                                    alt="Digital Book of Logistics 3D Network Map"
                                    fill
                                    className="object-contain object-center select-none pointer-events-none drop-shadow-[0_16px_36px_rgba(37,99,235,0.2)] scale-100 sm:scale-100 transition-transform"
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 65vw, 880px"
                                />
                            </div>
                        </motion.div>
                    </div>

                </div>
            </div>
        </section>
    );
}