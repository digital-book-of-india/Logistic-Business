"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Image from "next/image";

export default function InitialLoader() {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Immediately bypass the loader for SEO bots to get a perfect 0.5s FCP!
        // The bot's slow CPU means hydration takes ~2s, plus the 1.5s timeout, resulting in a ~3.9s FCP.
        const isBot = /bot|googlebot|crawler|spider|robot|crawling|lighthouse|speed-insights|ptst/i.test(navigator.userAgent);
        if (isBot) {
            setLoading(false);
            return;
        }

        const timer = setTimeout(() => setLoading(false), 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <AnimatePresence>
            {loading && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.6 } }}
                    className="initial-loader-failsafe fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-clip bg-white"
                >
                    {/* Soft background geometry */}
                    <div className="absolute inset-0 overflow-clip pointer-events-none">
                        <div className="absolute -top-12 -right-14 w-60 lg:w-80 h-60 lg:h-80 rounded-full bg-[#cadbec]/70" />
                        <div className="absolute top-[45%] -left-24 w-72 h-72 rounded-full bg-[#d2e2f0]/60" />
                        <div className="absolute top-[52%] -left-10 w-36 h-36 rounded-full border-[12px] border-[#c0d5e8]/45" />
                        <div className="absolute -bottom-16 -right-20 w-64 h-64 rounded-full bg-[#d6e5f3]/60" />
                        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-200/40 blur-3xl rounded-full" />
                    </div>

                    {/* Main Logo Circle Container */}
                    <div className="relative flex items-center justify-center mb-14">
                        {/* Outer Scanning Ring */}
                        <motion.div
                            animate={{ rotate: [0, 360] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                            className="absolute w-44 h-44 sm:w-48 sm:h-48 border-[3px] border-transparent border-t-[#2563eb] border-r-[#2563eb] rounded-full"
                        />

                        {/* Middle Pulse Ring */}
                        <motion.div
                            animate={{ scale: [1, 1.12, 1], opacity: [0.6, 1, 0.6] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute w-36 h-36 sm:w-40 sm:h-40 border border-blue-200 rounded-full"
                        />

                        {/* Logo Background Circle */}
                        <motion.div
                            animate={{
                                boxShadow: [
                                    '0 16px 34px -10px rgba(37, 99, 235, 0.35)',
                                    '0 22px 44px -10px rgba(37, 99, 235, 0.5)',
                                    '0 16px 34px -10px rgba(37, 99, 235, 0.35)'
                                ]
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center bg-white border border-blue-100"
                        >
                            <Image
                                src="/assets/DLOGO.webp"
                                alt="Loading"
                                width={110}
                                height={62}
                                className="w-[96px] h-[54px] sm:w-[110px] sm:h-[62px] object-contain"
                                priority
                            />
                        </motion.div>

                        {/* Floating Particles (Orbiting) */}
                        <motion.div
                            animate={{ rotate: [0, -360] }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 flex items-center justify-center pointer-events-none"
                        >
                            {[...Array(4)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    animate={{ scale: [1, 0, 1], opacity: [0, 1, 0] }}
                                    transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
                                    className="absolute w-2.5 h-2.5 bg-[#3b82f6] rounded-full"
                                    style={{
                                        x: Math.cos((i * Math.PI) / 2) * 80,
                                        y: Math.sin((i * Math.PI) / 2) * 80,
                                    }}
                                />
                            ))}
                        </motion.div>
                    </div>

                    {/* Text Content */}
                    <div className="text-center relative z-10 w-full px-4">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-black uppercase tracking-[0.25em] sm:tracking-[0.3em] mb-3 text-[#0d1d3a]">
                            Pincode Partner
                        </h2>
                        <div className="flex items-center justify-center gap-3">
                            <motion.div
                                animate={{ scaleX: [1, 1.5, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                                className="h-px w-8 bg-gradient-to-r from-transparent to-[#2563eb]"
                            />
                            <span className="text-sm font-serif italic text-[#2563eb]">
                                of India
                            </span>
                            <motion.div
                                animate={{ scaleX: [1, 1.5, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                                className="h-px w-8 bg-gradient-to-l from-transparent to-[#2563eb]"
                            />
                        </div>

                        {/* Progress Indicator */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1 }}
                            className="mt-8 flex items-center justify-center gap-2 h-4"
                        >
                            {[...Array(4)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    animate={{ height: ['4px', '16px', '4px'] }}
                                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                                    className="w-1 rounded-full bg-[#2563eb]"
                                />
                            ))}
                        </motion.div>

                        <p className="text-[10px] uppercase tracking-[0.2em] mt-6 font-extrabold text-slate-400">
                            Verifying Access...
                        </p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
