"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ListOrdered, ArrowUp, CalendarClock, type LucideIcon } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface LegalPageLayoutProps {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    icon: LucideIcon;
    lastUpdated: string;
    highlights?: { icon: LucideIcon; text: string }[];
    children: ReactNode;
}

// Styles every descendant of the legal body so the page files can keep plain <section>/<h2>/<p>/<ul> markup.
const BODY_STYLES = [
    "text-slate-700 text-[15px] sm:text-base leading-[1.85] font-medium",
    "[&_section]:scroll-mt-28 [&_section]:py-7 sm:[&_section]:py-8 [&_section+section]:border-t [&_section+section]:border-slate-100",
    "[&_section:first-child]:pt-0",
    "[&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:font-black [&_h2]:tracking-tight [&_h2]:text-[#0d1d3a] [&_h2]:mb-4",
    "[&_h3]:text-base sm:[&_h3]:text-lg [&_h3]:font-extrabold [&_h3]:text-[#1d4ed8] [&_h3]:mt-6 [&_h3]:mb-2",
    "[&_p]:mb-3 [&_p:last-child]:mb-0",
    "[&_ul]:my-4 [&_ul]:grid [&_ul]:grid-cols-1 sm:[&_ul]:grid-cols-2 [&_ul]:gap-2",
    "[&_li]:relative [&_li]:pl-8 [&_li]:pr-3 [&_li]:py-2.5 [&_li]:rounded-xl [&_li]:bg-slate-50/80 [&_li]:border [&_li]:border-slate-200/70 [&_li]:text-[14px] [&_li]:leading-snug",
    "[&_li]:before:content-[''] [&_li]:before:absolute [&_li]:before:left-3 [&_li]:before:top-[1.05rem] [&_li]:before:w-2 [&_li]:before:h-2 [&_li]:before:rounded-full [&_li]:before:bg-[#2563eb] [&_li]:before:shadow-[0_0_0_3px_rgba(37,99,235,0.15)]",
    "[&_a]:text-[#2563eb] [&_a]:font-semibold [&_a]:underline [&_a]:decoration-blue-300 [&_a]:underline-offset-2 hover:[&_a]:decoration-[#2563eb]",
].join(" ");

export default function LegalPageLayout({ eyebrow, titleLead, titleAccent, icon: Icon, lastUpdated, highlights, children }: LegalPageLayoutProps) {
    const bodyRef = useRef<HTMLDivElement>(null);
    const [toc, setToc] = useState<{ id: string; label: string }[]>([]);
    const [activeId, setActiveId] = useState<string>("");
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const root = bodyRef.current;
        if (!root) return;
        const sections = Array.from(root.querySelectorAll<HTMLElement>("section[id]"));
        setToc(sections.map(s => ({ id: s.id, label: s.querySelector("h2")?.textContent?.trim() || s.id })));

        const observer = new IntersectionObserver(
            entries => {
                const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible[0]) setActiveId(visible[0].target.id);
            },
            { rootMargin: "-120px 0px -60% 0px" }
        );
        sections.forEach(s => observer.observe(s));
        return () => observer.disconnect();
    }, []);

    const jumpTo = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
        setMobileOpen(false);
    };

    const activeLabel = toc.find(t => t.id === activeId)?.label;

    return (
        <div className="min-h-screen bg-white relative overflow-x-clip text-[#0d1d3a] font-sans antialiased">
            <div className="absolute -top-10 sm:-top-12 -right-10 sm:-right-14 w-44 sm:w-60 lg:w-72 h-44 sm:h-60 lg:h-72 rounded-full bg-[#cadbec]/70 pointer-events-none z-0" />
            <div className="absolute top-[520px] -left-16 sm:-left-24 w-52 sm:w-72 lg:w-80 h-52 sm:h-72 lg:h-80 rounded-full bg-[#d2e2f0]/60 pointer-events-none z-0" />
            <div className="absolute top-[600px] -left-6 sm:-left-10 w-28 sm:w-36 h-28 sm:h-36 rounded-full border-[8px] sm:border-[12px] border-[#c0d5e8]/45 pointer-events-none z-0" />
            <div className="absolute top-[45%] -right-16 sm:-right-24 w-48 sm:w-64 lg:w-72 h-48 sm:h-64 lg:h-72 rounded-full bg-[#d6e5f3]/55 pointer-events-none z-0" />
            <div className="absolute top-[80%] -left-12 sm:-left-16 w-40 sm:w-56 h-40 sm:h-56 rounded-full bg-[#cee0f0]/50 pointer-events-none z-0" />

            <Navbar />

            <main className="pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-24 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">

                    {/* Hero */}
                    <motion.header
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-center mb-10 sm:mb-14"
                    >
                        <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-5">
                            <div className="absolute inset-0 rounded-[1.5rem] bg-blue-300/40 blur-xl" />
                            <div className="relative w-full h-full rounded-[1.5rem] bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] flex items-center justify-center shadow-[0_16px_34px_-8px_rgba(37,99,235,0.6),inset_0_2px_0_rgba(255,255,255,0.25)]">
                                <Icon className="w-8 h-8 sm:w-10 sm:h-10 text-white" strokeWidth={2.2} />
                            </div>
                        </div>
                        <p className="text-[11px] sm:text-xs font-extrabold text-[#2563eb] tracking-[0.2em] uppercase mb-2">{eyebrow}</p>
                        <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-black tracking-tight font-display leading-[1.08]">
                            {titleLead} <span className="font-serif italic font-normal text-[#2563eb]">{titleAccent}</span>
                        </h1>
                        <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold">
                            <CalendarClock size={14} className="text-[#2563eb]" /> Last Updated: {lastUpdated}
                        </div>

                        {highlights && highlights.length > 0 && (
                            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl mx-auto text-left">
                                {highlights.map(({ icon: HIcon, text }, i) => (
                                    <motion.div
                                        key={text}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, delay: 0.15 + i * 0.07 }}
                                        className="flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/80 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.1)]"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center shrink-0 shadow-[0_4px_10px_-2px_rgba(37,99,235,0.25)]">
                                            <HIcon size={18} className="text-[#2563eb]" />
                                        </div>
                                        <p className="text-[13px] font-bold text-[#0d1d3a] leading-snug">{text}</p>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.header>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                        {/* TOC – desktop */}
                        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-28">
                            <nav className="rounded-3xl border border-slate-200/80 bg-white/90 backdrop-blur-sm shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)] p-3">
                                <p className="flex items-center gap-2 px-3 pt-2 pb-3 text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                                    <ListOrdered size={14} className="text-[#2563eb]" /> On this page
                                </p>
                                <ul className="max-h-[calc(100vh-12rem)] overflow-y-auto space-y-0.5 pr-1">
                                    {toc.map(item => (
                                        <li key={item.id}>
                                            <button
                                                onClick={() => jumpTo(item.id)}
                                                className={`w-full text-left px-3 py-2 rounded-xl text-[13px] font-semibold leading-snug transition-all border-l-2 ${activeId === item.id
                                                    ? "bg-blue-50 text-[#1d4ed8] border-[#2563eb]"
                                                    : "text-slate-500 border-transparent hover:text-[#0d1d3a] hover:bg-slate-50"
                                                    }`}
                                            >
                                                {item.label}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        </aside>

                        <div className="lg:col-span-8 xl:col-span-9 min-w-0">
                            {/* TOC – mobile */}
                            {toc.length > 0 && (
                                <div className="lg:hidden sticky top-20 z-20 mb-4">
                                    <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur shadow-[0_8px_24px_-10px_rgba(15,23,42,0.2)] overflow-hidden">
                                        <button
                                            onClick={() => setMobileOpen(o => !o)}
                                            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left"
                                            aria-expanded={mobileOpen}
                                        >
                                            <span className="flex items-center gap-2 min-w-0">
                                                <ListOrdered size={16} className="text-[#2563eb] shrink-0" />
                                                <span className="text-sm font-bold truncate">{activeLabel || "Jump to section"}</span>
                                            </span>
                                            <ChevronDown size={18} className={`text-slate-400 shrink-0 transition-transform ${mobileOpen ? "rotate-180" : ""}`} />
                                        </button>
                                        {mobileOpen && (
                                            <ul className="max-h-[55vh] overflow-y-auto border-t border-slate-100 p-2">
                                                {toc.map(item => (
                                                    <li key={item.id}>
                                                        <button
                                                            onClick={() => jumpTo(item.id)}
                                                            className={`w-full text-left px-3 py-2.5 rounded-xl text-[13px] font-semibold ${activeId === item.id ? "bg-blue-50 text-[#1d4ed8]" : "text-slate-600"}`}
                                                        >
                                                            {item.label}
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            )}

                            <motion.article
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                                className="rounded-3xl border border-slate-200/80 bg-white/95 backdrop-blur-sm shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)] p-5 sm:p-8 lg:p-10"
                            >
                                <div ref={bodyRef} className={BODY_STYLES}>
                                    {children}
                                </div>
                            </motion.article>

                            <div className="mt-6 flex justify-center">
                                <button
                                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                                    className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold px-5 py-2.5 rounded-full border border-slate-200 shadow-[0_2px_8px_rgba(15,23,42,0.06)] transition-all"
                                >
                                    <ArrowUp size={14} /> Back to top
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
