



"use client";

import { motion } from "framer-motion";
import Image from "next/image";

const logos = [
    "/assets/logo1.webp",
    "/assets/logo2.webp",
    "/assets/logo3.webp",
    "/assets/dbi-logo-full.webp",
    "/assets/logo5.webp",
    "/assets/logo6.webp",
    "/assets/logo7.webp"
];

// Display widths when height is 36px-40px inside the clean white capsule
const LOGO_DIMENSIONS: Record<string, { width: number; height: number }> = {
    "/assets/logo1.webp": { width: 48, height: 48 },
    "/assets/logo2.webp": { width: 120, height: 48 },
    "/assets/logo3.webp": { width: 102, height: 48 },
    "/assets/dbi-logo-full.webp": { width: 122, height: 48 },
    "/assets/logo5.webp": { width: 83, height: 48 },
    "/assets/logo6.webp": { width: 38, height: 48 },
    "/assets/logo7.webp": { width: 98, height: 48 },
};

const repeatingLogos = [...logos, ...logos, ...logos];

export default function MissionDigitalBharat() {
    return (
        <section 
            className="py-5 sm:py-7 lg:py-8 bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] relative overflow-hidden select-none" 
            id="mission"
        >
            {/* Ambient Lighting */}
            <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/2 left-[10%] -translate-y-1/2 w-[450px] h-[450px] rounded-full bg-[#cce1f8]/40 blur-[130px] pointer-events-none -z-0" />
            <div className="absolute top-1/2 right-[10%] -translate-y-1/2 w-[450px] h-[450px] rounded-full bg-[#dbe8f7]/50 blur-[130px] pointer-events-none -z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                {/* Header matching Target UI */}
                <div className="text-center mb-6 sm:mb-8 space-y-2">
                    <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                        {/* Curved Soft Sky-Blue Capsule with Blue Text matching WhatsApp reference */}
                        <span className="inline-block rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] bg-[#dbeafe]/80 border border-[#bfdbfe]/80 text-[#1d4ed8] shadow-[0_2px_8px_rgba(37,99,235,0.08)]">
                            SUPPORT
                        </span>
                        
                        <h3 className="text-2xl sm:text-4xl lg:text-[40px] font-black tracking-tight text-[#0d1d3a] font-display mt-2.5 leading-tight">
                            Mission Digital Bharat
                        </h3>
                    </motion.div>
                </div>

                {/* White Rounded-Full Capsule Container matching Target WhatsApp UI */}
                <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="w-full mx-auto rounded-full bg-white/85 backdrop-blur-md border border-slate-200/90 shadow-[0_6px_24px_rgba(15,23,42,0.05)] py-2.5 sm:py-3.5 px-4 relative overflow-hidden group"
                >
                    {/* Feathered side fade for seamless looping inside capsule */}
                    <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-r from-white via-white/80 to-transparent z-20 pointer-events-none rounded-l-full" />
                    <div className="absolute right-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-l from-white via-white/80 to-transparent z-20 pointer-events-none rounded-r-full" />

                    <div 
                        className="flex animate-marquee gap-0 whitespace-nowrap items-center min-w-max hover:[animation-play-state:paused]" 
                        style={{ animationDuration: "35s" }}
                    >
                        {repeatingLogos.map((logo, i) => (
                            <div
                                key={i}
                                className="flex-shrink-0 flex items-center justify-center px-6 sm:px-9 border-r border-slate-200/70 last:border-r-0 transition-all duration-300 cursor-pointer h-10 sm:h-12"
                            >
                                <Image
                                    src={logo}
                                    alt={`Partner Logo ${i}`}
                                    width={LOGO_DIMENSIONS[logo]?.width || 120}
                                    height={LOGO_DIMENSIONS[logo]?.height || 40}
                                    className="h-7 sm:h-9 w-auto object-contain transition-transform hover:scale-105 duration-300 opacity-90 hover:opacity-100"
                                    draggable={false}
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = 'none';
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </section>
    );
}