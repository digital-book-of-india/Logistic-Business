"use client";

import { useState, useEffect } from "react";
import { WifiOff, RotateCcw, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function OfflineCheck() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    // Initial check
    if (!navigator.onLine) setIsOffline(true);

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0d1d3a]/40 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="offline-title"
            className="max-w-md w-full bg-white border border-slate-200 p-7 sm:p-10 rounded-3xl shadow-[0_30px_80px_-20px_rgba(13,29,58,0.45)] text-center flex flex-col items-center gap-6 text-[#0d1d3a]"
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-[1.75rem] bg-amber-300/40 blur-xl" />
              <div className="relative w-20 h-20 rounded-[1.75rem] bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-[0_14px_30px_-8px_rgba(245,158,11,0.6)] animate-bounce">
                <WifiOff size={36} />
              </div>
            </div>

            <div className="space-y-3">
              <h2
                id="offline-title"
                className="text-2xl sm:text-3xl font-black tracking-tight"
              >
                Internet{" "}
                <span className="font-serif italic font-normal text-[#2563eb]">
                  Disconnected
                </span>
              </h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Oops! It seems you are offline. Please check your internet
                connection to continue using Digital Book of Logistics.
              </p>
            </div>

            <div className="flex flex-col gap-3 w-full">
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-700 bg-amber-50 py-3 rounded-2xl border border-amber-200">
                <Loader2 size={14} className="animate-spin" /> Waiting for connection...
              </div>

              <button
                onClick={() => window.location.reload()}
                className="w-full h-14 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
              >
                <RotateCcw size={18} /> Refresh Page
              </button>
            </div>

            <p className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400">
              Digital Book of Logistics / Connectivity Shield
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}