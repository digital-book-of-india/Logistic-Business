"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Image from "next/image";

export default function RefreshLoader() {
    const [mounted, setMounted] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        setMounted(true);
        try {
            const navEntries = performance.getEntriesByType("navigation");
            if (navEntries.length > 0 && (navEntries[0] as PerformanceNavigationTiming).type === 'reload') {
                setIsRefreshing(true);
                const timer = setTimeout(() => setIsRefreshing(false), 1500); // Reduced from 6000ms to 1500ms
                return () => clearTimeout(timer);
            }
        } catch (e) {
            // Silently ignore if Performance API not supported
        }
    }, []);

    if (!mounted) return null;

    return (
        <AnimatePresence>
            {isRefreshing && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{
                        opacity: 0,
                        scale: 1.1,
                        transition: { duration: 0.6 }
                    }}
                    className="fixed inset-0 z-[10000] flex items-center justify-center overflow-hidden bg-white"
                >
                    {/* Soft background geometry */}
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute -top-12 -right-14 w-60 lg:w-80 h-60 lg:h-80 rounded-full bg-[#cadbec]/70" />
                        <div className="absolute top-[45%] -left-24 w-72 h-72 rounded-full bg-[#d2e2f0]/60" />
                        <div className="absolute -bottom-16 -right-20 w-64 h-64 rounded-full bg-[#d6e5f3]/60" />
                    </div>

                    {/* Expanding ripple rings */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        {[...Array(4)].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{ scale: 0.4, opacity: 0 }}
                                animate={{ scale: [0.4, 2.4], opacity: [0, 0.5, 0] }}
                                transition={{ duration: 3, repeat: Infinity, delay: i * 0.75, ease: "easeOut" }}
                                className="absolute w-64 h-64 rounded-full border-2 border-blue-200"
                            />
                        ))}
                    </div>

                    <div className="relative z-10 flex flex-col items-center px-4">
                        {/* THE "SYNC" CORE */}
                        <div className="relative w-32 h-32 md:w-40 md:h-40 flex items-center justify-center">
                            <div
                                className="absolute inset-0 border-[3px] border-dashed border-blue-200 rounded-full animate-spin"
                                style={{ animationDuration: '4s' }}
                            />

                            {/* Logo Sphere */}
                            <motion.div
                                animate={{ scale: [1, 1.08, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="w-24 h-24 rounded-full flex items-center justify-center relative bg-white border border-blue-100 shadow-[0_18px_40px_-12px_rgba(37,99,235,0.45)]"
                            >
                                <Image src="/assets/DLOGO.webp" width={85} height={48} className="w-[85px] h-12 object-contain" alt="Loading Pincode Partner" />

                                {/* Orbital arc */}
                                <div
                                    className="absolute -inset-4 border-[3px] border-transparent border-t-[#2563eb] rounded-full animate-spin"
                                    style={{ animationDuration: '1.5s' }}
                                />
                            </motion.div>
                        </div>

                        {/* CLEAN BRANDING LOADER */}
                        <div className="mt-12 text-center flex flex-col items-center">
                            <motion.h2
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 }}
                                className="text-base sm:text-xl md:text-3xl font-display font-black uppercase tracking-[0.15em] md:tracking-[0.35em] text-[#0d1d3a]"
                            >
                                Pincode Partner <span className="font-serif italic normal-case font-normal tracking-normal text-[#2563eb]">of</span> India
                            </motion.h2>
                            <p className="mt-3 text-[10px] uppercase tracking-[0.2em] font-extrabold text-slate-400">Refreshing...</p>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
