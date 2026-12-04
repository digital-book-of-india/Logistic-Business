



"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { 
    ArrowRight, 
    Play, 
    ShoppingBag, 
    Plane, 
    GraduationCap, 
    Truck, 
    HeartPulse, 
    Sprout,
    Sparkles
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import React, { useRef } from "react";

// Pro 3D Orbit Badge with exact matching icon background & color hover states
function OrbitBadge3D({ 
    item 
}: { 
    item: { 
        title: string; 
        icon: React.ElementType; 
        color: string; 
        iconBg: string;
        hoverBorder: string;
        hoverText: string;
        hoverShadow: string;
        glow: string; 
    }; 
}) {
    const badgeRef = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x, { stiffness: 350, damping: 25 });
    const mouseYSpring = useSpring(y, { stiffness: 350, damping: 25 });

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["12deg", "-12deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-12deg", "12deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!badgeRef.current) return;
        const rect = badgeRef.current.getBoundingClientRect();
        x.set((e.clientX - rect.left) / rect.width - 0.5);
        y.set((e.clientY - rect.top) / rect.height - 0.5);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={badgeRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            className="group select-none relative"
        >
            <div 
                style={{ transform: "translateZ(30px)" }}
                className={`flex items-center gap-3 px-3.5 py-2.5 xl:px-4 xl:py-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_8px_20px_rgba(15,23,42,0.06)] ${item.hoverBorder} ${item.hoverShadow} hover:-translate-y-1 transition-all duration-300`}
            >
                {/* Icon with matching color background */}
                <div className={`w-8 h-8 xl:w-9 xl:h-9 rounded-xl ${item.iconBg} ${item.color} flex items-center justify-center shrink-0 border border-black/5 group-hover:scale-110 transition-transform duration-300`}>
                    <item.icon size={18} strokeWidth={2.4} />
                </div>
                <span className={`text-[11px] xl:text-[12px] font-black text-[#0b192c] ${item.hoverText} leading-tight whitespace-pre-line text-left transition-colors duration-300`}>
                    {item.title}
                </span>
            </div>

            {/* Ambient Radial Glow on Hover */}
            <div className={`absolute -right-2 -top-2 w-20 h-20 ${item.glow} rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10`} />

        </motion.div>
    );
}

const LEFT_BADGES = [
    { 
        id: "retail", 
        title: "Retail &\nCommerce", 
        icon: ShoppingBag, 
        color: "text-blue-600", 
        iconBg: "bg-blue-50",
        hoverBorder: "hover:border-blue-400",
        hoverText: "group-hover:text-blue-600",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(37,99,235,0.22)]",
        glow: "bg-blue-400/35"
    },
    { 
        id: "travel", 
        title: "Travel &\nHospitality", 
        icon: Plane, 
        color: "text-indigo-600", 
        iconBg: "bg-indigo-50",
        hoverBorder: "hover:border-indigo-400",
        hoverText: "group-hover:text-indigo-600",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(79,70,229,0.22)]",
        glow: "bg-indigo-400/35"
    },
    { 
        id: "education", 
        title: "Education\n& EdTech", 
        icon: GraduationCap, 
        color: "text-purple-600", 
        iconBg: "bg-purple-50",
        hoverBorder: "hover:border-purple-400",
        hoverText: "group-hover:text-purple-600",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(147,51,234,0.22)]",
        glow: "bg-purple-400/35"
    },
];

const RIGHT_BADGES = [
    { 
        id: "logistics", 
        title: "Logistics &\nSupply Chain", 
        icon: Truck, 
        color: "text-amber-600", 
        iconBg: "bg-amber-50",
        hoverBorder: "hover:border-amber-400",
        hoverText: "group-hover:text-amber-600",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(217,119,6,0.22)]",
        glow: "bg-amber-400/35"
    },
    { 
        id: "healthcare", 
        title: "Healthcare\n& Pharma", 
        icon: HeartPulse, 
        color: "text-rose-600", 
        iconBg: "bg-rose-50",
        hoverBorder: "hover:border-rose-400",
        hoverText: "group-hover:text-rose-600",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(225,29,72,0.22)]",
        glow: "bg-rose-400/35"
    },
    { 
        id: "agri", 
        title: "Agriculture\n& Agritech", 
        icon: Sprout, 
        color: "text-emerald-600", 
        iconBg: "bg-emerald-50",
        hoverBorder: "hover:border-emerald-400",
        hoverText: "group-hover:text-emerald-600",
        hoverShadow: "hover:shadow-[0_12px_28px_rgba(16,185,129,0.22)]",
        glow: "bg-emerald-400/35"
    },
];

export default function UpcomingFeatures() {
    return (
        <section 
            className="py-5 sm:py-7 lg:py-8 bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] relative overflow-hidden select-none" 
            id="upcoming"
        >
            {/* Ambient Shading Background */}
            <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/2 left-[5%] -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-[#cce1f8]/45 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute top-1/3 right-[5%] w-[480px] h-[480px] rounded-full bg-[#dbe8f7]/55 blur-[130px] pointer-events-none -z-0" />
            <div className="absolute -bottom-16 left-1/3 w-[520px] h-[220px] rounded-full bg-[#b9d5f5]/30 blur-[120px] pointer-events-none -z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 xl:gap-8 items-center">
                    
                    {/* LEFT STAGE: Perfectly Balanced Bharat Map with Optical Left Nudge */}
                    <motion.div 
                        className="lg:col-span-7 order-2 lg:order-1 relative w-full flex flex-col items-center justify-center"
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.65, ease: "easeOut" }}
                    >
                        {/* Floor Aura behind stage */}
                        <div className="absolute w-[85%] h-[85%] rounded-full bg-blue-400/20 blur-[100px] pointer-events-none -z-0" />

                        {/* DESKTOP & TABLET ORBIT WRAPPER */}
                        <div className="w-full flex items-center justify-center gap-3 lg:gap-4 xl:gap-8 relative">
                            
                            {/* Left 3 Badges */}
                            <div className="hidden md:flex flex-col justify-between h-[340px] lg:h-[250px] xl:h-[370px] py-4 z-20 shrink-0">
                                {LEFT_BADGES.map((item) => (
                                    <OrbitBadge3D key={item.id} item={item} />
                                ))}
                            </div>

                            {/* Map — the PNG is transparent on its left ~40%, so the box is sized to
                                the map only and the image overflows to the left behind the badges. */}
                            <div className="relative w-[270px] sm:w-[320px] md:w-[330px] lg:w-[230px] xl:w-[350px] aspect-[9/10] shrink-0 pointer-events-none">
                                <div className="absolute inset-y-0 right-0 w-[166.7%]">
                                    <Image
                                        src="/assets/india-business-os-map1.webp"
                                        alt="Upcoming Categories Innovation Map"
                                        fill
                                        className="object-contain drop-shadow-[0_24px_50px_rgba(30,58,138,0.22)]"
                                        sizes="(max-width: 1024px) 560px, 600px"
                                    />
                                </div>
                            </div>

                            {/* Right 3 Badges */}
                            <div className="hidden md:flex flex-col justify-between h-[340px] lg:h-[250px] xl:h-[370px] py-4 z-20 shrink-0">
                                {RIGHT_BADGES.map((item) => (
                                    <OrbitBadge3D key={item.id} item={item} />
                                ))}
                            </div>

                        </div>

                        {/* PHONE / MOBILE VIEW: ALL 6 FUNCTIONS CLEARLY DISPLAYED BELOW MAP */}
                        <div className="md:hidden w-full grid grid-cols-2 gap-2.5 mt-4 z-20 px-1">
                            {[...LEFT_BADGES, ...RIGHT_BADGES].map((item) => (
                                <div 
                                    key={item.id} 
                                    className={`flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/95 border border-slate-200/90 shadow-sm ${item.hoverBorder}`}
                                >
                                    <div className={`w-7 h-7 rounded-xl ${item.iconBg} ${item.color} flex items-center justify-center shrink-0 border border-black/5`}>
                                        <item.icon size={15} strokeWidth={2.4} />
                                    </div>
                                    <span className="text-[11px] font-black text-[#0b192c] leading-tight whitespace-pre-line text-left">
                                        {item.title}
                                    </span>
                                </div>
                            ))}
                        </div>

                    </motion.div>

                    {/* RIGHT COLUMN: Roadmap Text & Action Buttons */}
                    <motion.div 
                        className="lg:col-span-5 order-1 lg:order-2 flex flex-col items-center text-center lg:items-start lg:text-left lg:pl-4 mt-2 lg:mt-0"
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55, ease: "easeOut" }}
                    >
                        {/* Sub-Header Pill */}
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-slate-200/90 shadow-sm text-[10px] font-black uppercase tracking-widest text-slate-700 mb-4 sm:mb-5">
                            <Sparkles size={12} className="text-[#2563eb]" />
                            <span>INNOVATION ROADMAP</span>
                        </div>

                        {/* Title */}
                        <h2 className="text-3xl sm:text-4xl lg:text-[40px] xl:text-[46px] font-black tracking-tight leading-[1.15] text-[#0d1d3a] font-display xl:whitespace-nowrap">
                            Upcoming <span className="text-[#2563eb]">Categories</span>
                        </h2>

                        {/* Paragraph 1 */}
                        <p className="mt-5 text-sm sm:text-base lg:text-[15.5px] font-medium text-slate-600 max-w-xl leading-[1.7] mx-auto lg:mx-0">
                            We&apos;re not just building a directory; we&apos;re building the future of digital commerce in Bharat. Our upcoming roadmap includes AI-driven business intelligence, automated logistics optimization, and seamless financial solutions designed to empower every local vendor.
                        </p>

                        {/* Paragraph 2 */}
                        <p className="mt-4 text-xs sm:text-sm lg:text-[14px] font-normal text-slate-500 max-w-xl leading-[1.7] mx-auto lg:mx-0">
                            Stay ahead of the curve with tools that predict market trends, manage your supply chain in real-time, and connect you with high-intent buyers in your immediate vicinity.
                        </p>

                        {/* Action Buttons */}
                        <div className="mt-6 sm:mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3.5 sm:gap-4">
                            <Link
                                href="/upcoming-board"
                                className="inline-flex items-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-full bg-[#1b3b7a] hover:bg-[#152e60] text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-[0_10px_24px_rgba(27,59,122,0.28)] hover:shadow-[0_14px_28px_rgba(27,59,122,0.38)] hover:translate-x-0.5 active:scale-95 transition-all duration-300"
                            >
                                <span>View Future Roadmap</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>

                            <Link
                                href="/upcoming-board"
                                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-bold shadow-sm active:scale-95 transition-all duration-300"
                            >
                                <Play className="w-3.5 h-3.5 text-[#2563eb] fill-[#2563eb]" />
                                <span>See what is coming next</span>
                            </Link>
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    );
}