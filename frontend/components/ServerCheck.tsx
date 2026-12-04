"use client";

import { useState, useEffect } from "react";
import { ServerCrash, RotateCcw, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ServerCheck() {
    const [isServerDown, setIsServerDown] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const [checking, setChecking] = useState(false);
    const isDev = process.env.NODE_ENV !== "production";

    // Same ping as the background check; returns true when the server answers.
    const pingServer = async () => {
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.digitalbookofindia.com";
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);
            const res = await fetch(`${API_URL}/global-settings/live-listing`, { signal: controller.signal, cache: "no-store" });
            clearTimeout(timeoutId);
            return !(!res.ok && res.status >= 500);
        } catch {
            return false;
        }
    };

    // "Monitoring Server Status" button: re-check now. In development it also lets you continue past the screen
    // (e.g. a tunnel/CORS problem makes the backend look down while you test); production only clears it once the server is back.
    const handleStatusClick = async () => {
        if (isDev) {
            setDismissed(true);
            return;
        }
        setChecking(true);
        const ok = await pingServer();
        setChecking(false);
        if (ok) setIsServerDown(false);
    };

    useEffect(() => {
        const checkServerStatus = async () => {
            try {
                // Ping the backend API
                const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.digitalbookofindia.com";
                // Add a timeout so it doesn't hang forever
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 8000);

                // Ping an endpoint to check if the VPS is alive
                const res = await fetch(`${API_URL}/global-settings/live-listing`, {
                    signal: controller.signal,
                    cache: 'no-store'
                });
                clearTimeout(timeoutId);

                // If backend returns 502 Bad Gateway (Nginx error) or 503, server is down
                if (!res.ok && res.status >= 500) {
                    setIsServerDown(true);
                } else {
                    setIsServerDown(false);
                }
            } catch (error) {
                // If fetch fails entirely (e.g. VPS is completely powered off / network error)
                // We only trigger this if the user is actually connected to the internet
                if (navigator.onLine) {
                    setIsServerDown(true);
                }
            }
        };

        // Initial check delay to avoid blocking hydration
        const initTimeout = setTimeout(() => {
            checkServerStatus();
        }, 2000);

        // Check every 30 seconds
        const interval = setInterval(checkServerStatus, 30000);

        return () => {
            clearTimeout(initTimeout);
            clearInterval(interval);
        };
    }, []);

    return (
        <AnimatePresence>
            {isServerDown && !dismissed && navigator.onLine && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100000] flex flex-col items-center justify-center bg-white p-4 overflow-hidden"
                >
                    {/* Background geometry */}
                    <div className="absolute -top-12 -right-14 w-60 lg:w-80 h-60 lg:h-80 rounded-full bg-[#cadbec]/70 pointer-events-none" />
                    <div className="absolute top-[40%] -left-24 w-72 h-72 rounded-full bg-[#d2e2f0]/60 pointer-events-none" />
                    <div className="absolute top-[46%] -left-10 w-36 h-36 rounded-full border-[12px] border-[#c0d5e8]/45 pointer-events-none" />
                    <div className="absolute -bottom-16 -right-20 w-64 h-64 rounded-full bg-[#d6e5f3]/60 pointer-events-none" />

                    <motion.div
                        initial={{ scale: 0.95, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="server-check-title"
                        className="max-w-2xl w-full bg-white/90 backdrop-blur-sm border border-slate-200/80 p-7 sm:p-10 md:p-14 rounded-3xl shadow-[0_24px_60px_-20px_rgba(13,29,58,0.3)] text-center flex flex-col items-center gap-7 relative overflow-hidden text-[#0d1d3a]"
                    >
                        <div className="relative">
                            <div className="absolute inset-0 rounded-[1.75rem] bg-blue-300/40 blur-xl" />
                            <div className="absolute inset-0 rounded-[1.75rem] border-2 border-[#2563eb]/30 animate-ping" />
                            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-[1.75rem] bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] flex items-center justify-center text-white shadow-[0_16px_34px_-8px_rgba(37,99,235,0.6),inset_0_2px_0_rgba(255,255,255,0.25)]">
                                <ServerCrash size={40} />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <p className="text-[11px] sm:text-xs font-extrabold text-[#2563eb] tracking-[0.2em] uppercase">Scheduled Maintenance</p>
                            <h2 id="server-check-title" className="text-3xl sm:text-4xl md:text-5xl font-display font-black tracking-tight leading-tight">
                                System <span className="font-serif italic font-normal text-[#2563eb]">Update</span>
                            </h2>
                            <p className="text-slate-600 text-base md:text-lg font-medium leading-relaxed max-w-lg mx-auto">
                                We are currently upgrading our servers to provide you with a faster and more secure experience.
                                <br /><br />
                                You will shortly be able to browse the site again. Thank you for your patience, and welcome to Digital Book of Logistics!
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 w-full max-w-sm">
                            <button
                                type="button"
                                onClick={handleStatusClick}
                                disabled={checking}
                                className="w-full flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 text-xs sm:text-sm leading-snug text-center font-bold text-[#2563eb] bg-blue-50 hover:bg-blue-100 min-h-[3rem] py-2.5 rounded-2xl border border-blue-200 cursor-pointer disabled:opacity-60 transition-colors"
                            >
                                <span className="inline-flex items-center gap-2">
                                    <Activity size={16} className="animate-pulse shrink-0" />
                                    {checking ? "Checking..." : "Monitoring Server Status..."}
                                </span>
                                {isDev && !checking && <span className="text-[10px] sm:text-xs font-semibold opacity-70">(tap to continue)</span>}
                            </button>

                            <button
                                onClick={() => window.location.reload()}
                                className="w-full h-14 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_-8px_rgba(37,99,235,0.65)] hover:-translate-y-0.5 active:scale-95 transition-all"
                            >
                                <RotateCcw size={18} />
                                Refresh Page
                            </button>
                        </div>

                        <p className="text-[10px] sm:text-xs uppercase tracking-widest font-extrabold text-slate-400">
                            Digital Book of Logistics • Platform Operations
                        </p>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
