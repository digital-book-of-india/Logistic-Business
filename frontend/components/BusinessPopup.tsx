"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Building2,
  ArrowRight,
  Sparkles,
  BadgeCheck,
  MapPin,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BusinessPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Do not show on registration pages or auth pages
    if (
      pathname?.includes("/register") ||
      pathname?.includes("/login") ||
      pathname?.includes("/business/") ||
      pathname?.includes("/how-to-register")
    ) {
      return;
    }

    const hasSeen = localStorage.getItem("dbi_business_popup_seen");
    if (!hasSeen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 5000); // 5 seconds delay
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem("dbi_business_popup_seen", "true");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#0d1d3a]/40 backdrop-blur-sm"
          />

          {/* Popup Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="business-popup-title"
            className="relative w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl shadow-[0_30px_80px_-20px_rgba(13,29,58,0.45)] text-[#0d1d3a]"
          >
            {/* Decorative header band */}
            <div className="relative h-28 sm:h-32 bg-gradient-to-br from-[#2563eb] via-[#3b82f6] to-[#1d4ed8] overflow-hidden">
              <div className="absolute -top-12 -right-8 w-44 h-44 rounded-full bg-white/10" />
              <div className="absolute -bottom-16 left-10 w-36 h-36 rounded-full border-[14px] border-white/10" />
              <div
                className="absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                  backgroundSize: "18px 18px",
                }}
              />
            </div>

            {/* Close Button */}
            <button
              onClick={handleClose}
              aria-label="Close"
              className="absolute top-3 right-3 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors z-10 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="px-6 sm:px-9 pb-7 sm:pb-9 text-center relative z-10 -mt-10">
              <div className="w-20 h-20 mx-auto rounded-[1.5rem] p-1 bg-white shadow-[0_14px_30px_-10px_rgba(13,29,58,0.35)] mb-5">
                <div className="w-full h-full rounded-[1.25rem] bg-gradient-to-br from-blue-50 to-sky-100 flex items-center justify-center">
                  <Building2 size={32} className="text-[#2563eb]" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 mb-4">
                <Sparkles size={13} className="text-amber-500" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                  Exclusive Pre-Launch Phase
                </span>
              </div>

              <h3
                id="business-popup-title"
                className="text-2xl sm:text-[28px] font-black tracking-tight leading-tight mb-3"
              >
                Get Your Verified Business Ready for{" "}
                <span className="font-serif italic font-normal text-[#2563eb]">
                  Pincode Partner
                </span>
              </h3>

              <p className="text-slate-600 text-sm sm:text-[15px] font-medium mb-6 leading-relaxed">
                Join thousands of businesses preparing for the official launch. Claim your
                profile, connect with customers locally, and unlock endless opportunities.
              </p>

              <div className="flex flex-wrap justify-center gap-2 mb-7">
                {[
                  { icon: BadgeCheck, t: "Verified badge" },
                  { icon: MapPin, t: "Map listing" },
                  { icon: Users, t: "Local customers" },
                ].map(({ icon: I, t }) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full"
                  >
                    <I size={12} className="text-[#2563eb]" /> {t}
                  </span>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/community/register"
                  onClick={handleClose}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-2xl font-bold text-sm shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Register Your Business <ArrowRight size={17} />
                </Link>

                <button
                  onClick={handleClose}
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl font-bold text-sm transition-colors cursor-pointer"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}