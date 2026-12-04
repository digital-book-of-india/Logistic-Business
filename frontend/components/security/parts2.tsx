"use client";

import React from "react";
import { motion } from "framer-motion";
import { Play, ChevronDown, Quote, Target, TriangleAlert, Lightbulb } from "lucide-react";
import type { SecurityVideo } from "@/lib/securityProducts";
import type { Accent } from "./parts";

// Video place. Shows the product video when one is set in lib/securityProducts.ts, otherwise a "coming soon" placeholder.
export function VideoSlot({ video, accent, title }: { video: SecurityVideo; accent: Accent; title: string }) {
    const frame =
        "relative aspect-video w-full overflow-hidden rounded-[2rem] border border-slate-200/80 bg-slate-900 shadow-[0_24px_60px_-20px_rgba(15,42,92,0.5)]";
    if (video.youtubeId) {
        return (
            <div className={frame}>
                <iframe
                    className="absolute inset-0 h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0`}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                />
            </div>
        );
    }
    if (video.mp4) {
        return (
            <div className={frame}>
                <video
                    className="absolute inset-0 h-full w-full object-contain"
                    controls
                    playsInline
                    preload="metadata"
                    poster={video.poster || undefined}
                    src={video.mp4}
                />
            </div>
        );
    }
    return (
        <div className={frame} style={{ background: `linear-gradient(135deg, #0f2a5c, ${accent.dark} 60%, ${accent.main})` }}>
            <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(#fff_1.2px,transparent_1.2px)] [background-size:22px_22px]" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-white">
                <span
                    className="flex h-20 w-20 items-center justify-center rounded-full bg-white/95 shadow-2xl sm:h-24 sm:w-24"
                    style={{ color: accent.main }}
                >
                    <Play className="ml-1 h-9 w-9 sm:h-11 sm:w-11" fill="currentColor" />
                </span>
                <p className="text-lg font-bold sm:text-2xl">Video coming soon</p>
                <p className="max-w-md text-xs font-medium text-white/80 sm:text-sm">{title}</p>
            </div>
        </div>
    );
}

// a band of quick facts
export function StatBand({ items, accent }: { items: { big: string; small: string }[]; accent: Accent }) {
    return (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {items.map((it, i) => (
                <motion.div
                    key={it.big}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="rounded-3xl border border-slate-200/80 bg-white p-4 text-center shadow-sm sm:p-5"
                >
                    <p className="text-2xl font-bold leading-none sm:text-3xl" style={{ color: accent.main }}>
                        {it.big}
                    </p>
                    <p className="mt-2 text-xs font-bold leading-snug text-slate-600 sm:text-sm">{it.small}</p>
                </motion.div>
            ))}
        </div>
    );
}

// "who we build for": a shop owner with a goal, a frustration and a need
export function Persona({
    initial,
    name,
    role,
    quote,
    goal,
    frustration,
    need,
    accent,
}: {
    initial: string;
    name: string;
    role: string;
    quote?: string;
    goal: string;
    frustration: string;
    need: string;
    accent: Accent;
}) {
    const row = (icon: React.ReactNode, label: string, text: string, color: string) => (
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: color }}>
                {icon}
            </span>
            <div>
                <p className="text-sm font-bold text-[#0d1d3a]">{label}</p>
                <p className="mt-0.5 text-sm font-medium leading-relaxed text-slate-600">{text}</p>
            </div>
        </div>
    );
    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            <div className="rounded-3xl p-6 text-white shadow-lg lg:col-span-2" style={{ background: `linear-gradient(135deg, #0f2a5c, ${accent.dark})` }}>
                <span
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl font-bold shadow-md"
                    style={{ color: accent.main }}
                >
                    {initial}
                </span>
                <p className="mt-4 text-2xl font-bold">{name}</p>
                <p className="mt-1 text-sm font-semibold text-white/80">{role}</p>
                {quote && (
                    <div className="mt-5 rounded-2xl bg-white/10 p-4">
                        <Quote className="mb-1 h-5 w-5 text-white/60" />
                        <p className="text-sm font-medium italic leading-relaxed text-white/95">{quote}</p>
                    </div>
                )}
            </div>
            <div className="space-y-3 lg:col-span-3">
                {row(<Target size={18} />, "Goal", goal, "#10b981")}
                {row(<TriangleAlert size={18} />, "Frustration", frustration, "#ef4444")}
                {row(<Lightbulb size={18} />, "What they need", need, accent.main)}
            </div>
        </div>
    );
}

// a short story in numbered beats with an optional time label
export function Timeline({ items, accent }: { items: { time?: string; title: string; text: string }[]; accent: Accent }) {
    return (
        <ol className="relative mx-auto max-w-3xl space-y-4 border-l-2 pl-8 sm:pl-10" style={{ borderColor: accent.soft }}>
            {items.map((it, i) => (
                <motion.li
                    key={it.title}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="relative rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
                >
                    <span
                        className="absolute -left-[2.9rem] top-4 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shadow sm:-left-[3.4rem]"
                        style={{ background: accent.main }}
                    >
                        {i + 1}
                    </span>
                    {it.time && (
                        <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent.main }}>
                            {it.time}
                        </p>
                    )}
                    <h3 className="text-base font-black text-[#0d1d3a]">{it.title}</h3>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-slate-600">{it.text}</p>
                </motion.li>
            ))}
        </ol>
    );
}

// comparison table: first column is the feature, the last column is the DBI product
export function CompareTable({ columns, rows, accent }: { columns: string[]; rows: string[][]; accent: Accent }) {
    const grid = { gridTemplateColumns: `1.3fr repeat(${columns.length}, 1fr)` };
    return (
        <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
            <div className="grid text-center text-xs font-bold text-white sm:text-sm" style={{ ...grid, background: "#0f2a5c" }}>
                <div className="p-3" />
                {columns.map((c, i) => (
                    <div key={c} className="p-3" style={i === columns.length - 1 ? { background: accent.main } : undefined}>
                        {c}
                    </div>
                ))}
            </div>
            {rows.map((row, ri) => (
                <div
                    key={row[0]}
                    className={`grid items-center text-center text-xs font-semibold text-slate-700 sm:text-sm ${ri % 2 ? "bg-slate-50/70" : ""}`}
                    style={grid}
                >
                    {row.map((cell, ci) => (
                        <div
                            key={ci}
                            className={`p-3 ${ci === 0 ? "text-left font-semibold text-[#0d1d3a]" : ""} ${ci === row.length - 1 ? "font-bold" : ""}`}
                            style={ci === row.length - 1 ? { color: accent.dark, background: accent.soft + "55" } : undefined}
                        >
                            {cell}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

export function Faq({ items, accent }: { items: { q: string; a: string }[]; accent: Accent }) {
    const [open, setOpen] = React.useState<number | null>(0);
    return (
        <div className="mx-auto max-w-3xl space-y-3">
            {items.map((it, i) => {
                const isOpen = open === i;
                return (
                    <div key={it.q} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                        <button
                            type="button"
                            onClick={() => setOpen(isOpen ? null : i)}
                            aria-expanded={isOpen}
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                        >
                            <span className="text-sm font-semibold text-[#0d1d3a] sm:text-base">{it.q}</span>
                            <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} style={{ color: accent.main }} />
                        </button>
                        {isOpen && <p className="px-5 pb-5 text-sm font-medium leading-relaxed text-slate-600">{it.a}</p>}
                    </div>
                );
            })}
        </div>
    );
}
