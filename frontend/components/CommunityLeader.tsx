

"use client";

import { motion } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { MapPin, Globe, Users, Flag, Heart, ChevronRight } from "lucide-react";
import Link from "next/link";

const communityLevels = [
    { title: "Your Hub", icon: MapPin, desc: "Lead your local dispatch hub", href: "/community-area-head" },
    { title: "Your Zone", icon: Globe, desc: "Manage your freight zone", href: "/community-zone-head" },
    { title: "Your City", icon: Users, desc: "Coordinate city-wide fleets", href: "/community-city-head" },
    { title: "Your State", icon: Flag, desc: "Represent state corridors", href: "/community-state-head" },
    { title: "Your India", icon: Heart, desc: "Pan-India logistics partner", href: "/community-india-head" },
];

export default function CommunityLeader() {
    const carouselRef = useRef<HTMLDivElement>(null);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        const carousel = carouselRef.current;
        if (!carousel || isPaused) return;

        const interval = setInterval(() => {
            if (carousel) {
                carousel.scrollLeft += 1;
                if (carousel.scrollLeft >= carousel.scrollWidth / 2) {
                    carousel.scrollLeft = 0;
                }
            }
        }, 25);

        return () => clearInterval(interval);
    }, [isPaused]);

    return (
        <section 
            className="py-5 sm:py-7 lg:py-8 bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] relative overflow-hidden select-none" 
            id="leader"
        >
            {/* Ambient Background Light Shading */}
            <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/2 left-[5%] -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#cce1f8]/40 blur-[130px] pointer-events-none -z-0" />
            <div className="absolute top-1/3 right-[5%] w-[450px] h-[450px] rounded-full bg-[#dbe8f7]/50 blur-[130px] pointer-events-none -z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                
                {/* Header */}
                <div className="text-center mb-8 sm:mb-10 space-y-2">
                    <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                        <span className="inline-block rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] bg-white/95 border border-slate-200/90 shadow-sm text-slate-700">
                            Network Leadership
                        </span>
                        
                        <h2 className="text-3xl sm:text-5xl lg:text-[50px] font-black tracking-tight text-[#0d1d3a] font-display mt-3 leading-tight">
                            Become a Logistics <span className="text-[#2563eb]">Hub Partner</span>
                        </h2>
                        
                        <p className="text-slate-600 mt-2 max-w-2xl mx-auto text-xs sm:text-sm md:text-base font-medium leading-relaxed">
                            Join our growing network of regional logistics leaders coordinating fleets, hubs, and verified carriers across India.
                        </p>
                    </motion.div>
                </div>

                {/* Desktop Grid Layout (5 Clean Soft-White Cards matching Target UI) */}
                <div className="hidden lg:grid lg:grid-cols-5 gap-4 xl:gap-5">
                    {communityLevels.map((level, i) => (
                        <CommunityLevelCard key={level.title} level={level} index={i} />
                    ))}
                </div>

                {/* Mobile & Tablet Auto-Scroll Marquee */}
                <div className="lg:hidden -mx-4 overflow-hidden relative">
                    <div
                        ref={carouselRef}
                        className="flex gap-3 px-4 overflow-x-auto no-scrollbar pb-3"
                        style={{ scrollBehavior: 'auto', WebkitOverflowScrolling: 'touch' }}
                        onMouseEnter={() => setIsPaused(true)}
                        onMouseLeave={() => setIsPaused(false)}
                        onTouchStart={() => setIsPaused(true)}
                        onTouchEnd={() => setIsPaused(false)}
                    >
                        {[...communityLevels, ...communityLevels].map((level, i) => (
                            <div key={`${level.title}-${i}`} className="flex-shrink-0 w-[200px] sm:w-[240px]">
                                <CommunityLevelCard level={level} index={i} isMobile={true} />
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </section>
    );
}

// Sub-component for individual clean soft-white card
function CommunityLevelCard({ level, index, isMobile = false }: { level: any, index: number, isMobile?: boolean }) {
    return (
        <motion.div
            initial={isMobile ? { opacity: 1, scale: 1 } : { opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08, duration: 0.4 }}
            className="group relative flex flex-col items-center justify-between p-4 sm:p-5 rounded-2xl bg-white/80 hover:bg-white backdrop-blur-md border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(37,99,235,0.14)] hover:-translate-y-1 transition-all duration-300 h-full"
        >
            <Link href={level.href || "#"} className="flex flex-col items-center w-full text-center">
                {/* Icon box */}
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563eb] flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-[#2563eb] group-hover:text-white transition-all duration-300 shadow-sm">
                    <level.icon size={21} strokeWidth={2.1} />
                </div>
                
                {/* Title */}
                <h3 className="font-bold text-sm sm:text-base text-[#0d1d3a] group-hover:text-[#2563eb] transition-colors mb-1 leading-snug">
                    {level.title}
                </h3>
                
                {/* Description */}
                <p className="text-[10px] sm:text-[11px] text-slate-500 uppercase tracking-widest font-semibold leading-relaxed mb-3">
                    {level.desc}
                </p>

                {/* Divider Line */}
                <div className="w-10 h-[1px] bg-slate-200 group-hover:w-16 group-hover:bg-blue-300 transition-all duration-300 mb-2.5" />

                {/* View Details Link */}
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 group-hover:text-[#2563eb] transition-colors">
                    <span>View Details</span>
                    <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
            </Link>
        </motion.div>
    );
}