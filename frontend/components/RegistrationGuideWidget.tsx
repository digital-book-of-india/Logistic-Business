"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Play, X } from "lucide-react";

const VIDEO_SRC = "/videos/registration-guide.mp4";
const PREVIEW_SRC = "/videos/registration-guide-preview.mp4";
const DISMISS_KEY = "dbi-reg-guide-dismissed";

// Different pop-up lines that keep appearing above the button, one after the other.
const POPUPS = [
    { tag: "How to register", text: "Business register karna hai? Dekhiye kaise!" },
    { tag: "Step-by-step guide", text: "Phone number se documents tak, sab kuch samjhaya hai." },
    { tag: "Video", text: "Sirf kuch steps mein apna business list kijiye." },
    { tag: "New here?", text: "Pehli baar register kar rahe hain? Yeh video dekhiye." },
    { tag: "Watch the guide", text: "Registration kaise hota hai, 5 minute mein samjhiye." },
    { tag: "How to register", text: "Watch how to list your logistics business on Digital Book of Logistics." },
];

const SHOW_MS = 4500;
const GAP_MS = 2500;
const FIRST_DELAY_MS = 3500;

export default function RegistrationGuideWidget() {
    const [hidden, setHidden] = useState(false);
    const [open, setOpen] = useState(false);
    const [popup, setPopup] = useState<number | null>(null);
    const idx = useRef(0);
    const videoRef = useRef<HTMLVideoElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);

    // Stay hidden for the rest of the session once the visitor closes it.
    useEffect(() => {
        try {
            if (sessionStorage.getItem(DISMISS_KEY) === "1") setHidden(true);
        } catch {
            /* storage can be blocked */
        }
    }, []);

    // Pop-ups: show one, hide it, show the next one (different text each time).
    useEffect(() => {
        if (hidden || open) {
            setPopup(null);
            return;
        }
        let t: ReturnType<typeof setTimeout>;
        let cancelled = false;
        const show = () => {
            if (cancelled) return;
            setPopup(idx.current % POPUPS.length);
            idx.current += 1;
            t = setTimeout(() => {
                if (cancelled) return;
                setPopup(null);
                t = setTimeout(show, GAP_MS);
            }, SHOW_MS);
        };
        t = setTimeout(show, FIRST_DELAY_MS);
        return () => {
            cancelled = true;
            clearTimeout(t);
        };
    }, [hidden, open]);

    const close = useCallback(() => {
        videoRef.current?.pause();
        setOpen(false);
    }, []);

    // Esc to close, lock page scroll and move focus into the dialog while it is open.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
        };
        window.addEventListener("keydown", onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    }, [open, close]);

    const dismiss = () => {
        setHidden(true);
        try {
            sessionStorage.setItem(DISMISS_KEY, "1");
        } catch {
            /* ignore */
        }
    };

    if (hidden) return null;

    return (
        <>
            <div className="fixed bottom-4 right-4 z-[90] sm:bottom-6 sm:right-6">
                {/* Pop-up bubble above the button */}
                <AnimatePresence mode="wait">
                    {popup !== null && (
                        <motion.button
                            key={popup}
                            type="button"
                            onClick={() => setOpen(true)}
                            initial={{ opacity: 0, y: 12, scale: 0.92 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.95 }}
                            transition={{ duration: 0.28, ease: "easeOut" }}
                            className="absolute bottom-[80px] right-0 w-[230px] origin-bottom-right rounded-2xl border border-blue-100 bg-white px-4 py-3 text-left shadow-[0_14px_34px_-10px_rgba(29,78,216,0.45)] sm:bottom-[92px] sm:w-[260px]"
                        >
                            <span className="block text-[10px] font-black uppercase tracking-[0.18em] text-blue-600">{POPUPS[popup].tag}</span>
                            <span className="mt-1 block text-[13px] font-semibold leading-snug text-slate-800">{POPUPS[popup].text}</span>
                            <span className="absolute -bottom-1.5 right-7 h-3 w-3 rotate-45 border-b border-r border-blue-100 bg-white" />
                        </motion.button>
                    )}
                </AnimatePresence>

                {/* Round play button */}
                <div className="relative">
                    <span className="pointer-events-none absolute inset-0 rounded-full bg-blue-500/40 motion-safe:animate-ping" aria-hidden="true" />
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        aria-label="Watch how to register your business"
                        className="group relative block h-[64px] w-[64px] overflow-hidden rounded-full bg-[#1d4ed8] shadow-[0_14px_30px_-8px_rgba(29,78,216,0.7)] ring-[3px] ring-white transition-transform duration-300 hover:scale-105 active:scale-95 sm:h-[76px] sm:w-[76px]"
                    >
                        {/* Small muted preview that keeps playing; the full video opens on click */}
                        <video
                            src={PREVIEW_SRC}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            aria-hidden="true"
                            className="pointer-events-none h-full w-full object-cover"
                        />
                        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1d3a]/45 to-transparent" />
                        <span className="pointer-events-none absolute bottom-1 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-white/95 text-[#1d4ed8] shadow transition-transform group-hover:scale-110">
                            <Play className="ml-0.5 h-2.5 w-2.5" fill="currentColor" />
                        </span>
                    </button>
                    <span className="pointer-events-none absolute right-0 top-full mt-1.5 whitespace-nowrap rounded-full bg-[#0d1d3a] px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-white shadow">
                        How to register
                    </span>
                    <button
                        type="button"
                        onClick={dismiss}
                        aria-label="Hide this video button"
                        className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-slate-500 shadow ring-1 ring-slate-200 hover:text-slate-800"
                    >
                        <X className="h-3 w-3" />
                    </button>
                </div>
            </div>

            {/* Full video */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        key="guide-modal"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/80 p-3 backdrop-blur-sm sm:p-6"
                        onClick={close}
                        role="dialog"
                        aria-modal="true"
                        aria-label="How to register your business"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">Step-by-step guide</p>
                                    <h2 className="text-base font-black tracking-tight text-[#0d1d3a] sm:text-xl">How to register your business</h2>
                                </div>
                                <button
                                    ref={closeRef}
                                    type="button"
                                    onClick={close}
                                    aria-label="Close video"
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <div className="flex justify-center bg-black">
                                <div className="aspect-video" style={{ width: "min(100%, calc((100dvh - 190px) * 1.7778))" }}>
                                    <video
                                        ref={videoRef}
                                        src={VIDEO_SRC}
                                        controls
                                        autoPlay
                                        playsInline
                                        preload="auto"
                                        className="h-full w-full"
                                    >
                                        Your browser does not support the video tag.
                                    </video>
                                </div>
                            </div>
                            <div className="flex items-center justify-end gap-3 px-4 py-3 sm:px-6 sm:py-4">
                                <Link
                                    href="/community/register"
                                    className="inline-flex items-center gap-2 rounded-full bg-[#1b3b7a] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wide text-white transition-colors hover:bg-[#152e60] sm:text-sm"
                                >
                                    Register Your Business
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
