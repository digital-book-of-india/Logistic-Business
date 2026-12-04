"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
    Truck,
    Package,
    MapPin,
    CheckCircle2,
    Clock,
    Warehouse,
    Navigation,
    ShieldCheck,
    Search,
    Sparkles,
} from "lucide-react";

const HUBS = [
    { id: "del", name: "Delhi NCR", x: 112, y: 68, color: "#2563eb" },
    { id: "amd", name: "Ahmedabad", x: 64, y: 122, color: "#0284c7" },
    { id: "mum", name: "Mumbai", x: 68, y: 162, color: "#2563eb" },
    { id: "kol", name: "Kolkata", x: 186, y: 126, color: "#7c3aed" },
    { id: "hyd", name: "Hyderabad", x: 118, y: 174, color: "#059669" },
    { id: "blr", name: "Bengaluru", x: 105, y: 212, color: "#2563eb" },
    { id: "chn", name: "Chennai", x: 136, y: 214, color: "#ea580c" },
];

const ROUTES = [
    { id: "r1", d: "M 112 68 Q 76 112 68 162", dur: 3.6 },
    { id: "r2", d: "M 112 68 Q 154 90 186 126", dur: 4.1 },
    { id: "r3", d: "M 68 162 Q 92 170 118 174", dur: 3.1 },
    { id: "r4", d: "M 118 174 Q 112 194 105 212", dur: 2.8 },
    { id: "r5", d: "M 186 126 Q 162 174 136 214", dur: 4.4 },
];

export function AnimatedIndiaRouteMap() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <div
            className="group relative mx-auto w-full max-w-[230px] select-none rounded-3xl border border-blue-200/80 bg-white/85 p-3 shadow-[0_18px_40px_-14px_rgba(37,99,235,0.22)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-1"
            aria-label="Animated India freight corridor map"
        >
            <div className="mb-1.5 flex items-center justify-between px-1">
                <span className="inline-flex items-center gap-1 text-[9.5px] font-black uppercase tracking-wider text-[#1e3a8a]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live Corridors
                </span>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-700">
                    Pan-India
                </span>
            </div>

            <svg viewBox="0 0 240 260" className="h-auto w-full overflow-visible" role="img" aria-label="India logistics network routes">
                <defs>
                    <linearGradient id="indiaFill" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#eff6ff" />
                        <stop offset="100%" stopColor="#dbeafe" />
                    </linearGradient>
                    <linearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#2563eb" />
                        <stop offset="100%" stopColor="#0ea5e9" />
                    </linearGradient>
                </defs>

                {/* Stylized India silhouette */}
                <path
                    d="M108 16 L126 24 L132 42 L152 58 L184 74 L212 88 L206 106 L192 114 L194 136 L172 152 L152 178 L140 208 L120 244 L104 238 L90 210 L70 182 L58 152 L42 132 L48 110 L70 98 L86 72 L94 42 Z"
                    fill="url(#indiaFill)"
                    stroke="#93c5fd"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                />

                {/* Freight corridors */}
                {ROUTES.map((r) => (
                    <g key={r.id}>
                        <path
                            d={r.d}
                            fill="none"
                            stroke="url(#routeGrad)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeDasharray="4 4"
                            opacity="0.7"
                        />
                        {!prefersReducedMotion && (
                            <circle r="3.4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.2">
                                <animateMotion dur={`${r.dur}s`} repeatCount="indefinite" path={r.d} />
                            </circle>
                        )}
                    </g>
                ))}

                {/* Pulsing hubs */}
                {HUBS.map((h, i) => (
                    <g key={h.id}>
                        {!prefersReducedMotion && (
                            <circle cx={h.x} cy={h.y} r="7" fill={h.color} opacity="0.22">
                                <animate
                                    attributeName="r"
                                    values="4;10;4"
                                    dur="2.4s"
                                    begin={`${i * 0.28}s`}
                                    repeatCount="indefinite"
                                />
                                <animate
                                    attributeName="opacity"
                                    values="0.35;0.05;0.35"
                                    dur="2.4s"
                                    begin={`${i * 0.28}s`}
                                    repeatCount="indefinite"
                                />
                            </circle>
                        )}
                        <circle cx={h.x} cy={h.y} r="3.5" fill={h.color} stroke="#ffffff" strokeWidth="1.4" />
                        <text
                            x={h.x + (h.x > 130 ? -6 : 6)}
                            y={h.y + 3}
                            textAnchor={h.x > 130 ? "end" : "start"}
                            className="fill-slate-700 text-[7.5px] font-bold"
                        >
                            {h.name}
                        </text>
                    </g>
                ))}
            </svg>

            <div className="mt-1.5 flex items-center justify-between border-t border-slate-100 pt-1.5 text-[9.5px] font-bold text-slate-600">
                <span className="inline-flex items-center gap-1">
                    <Truck size={11} className="text-blue-600" /> FTL &amp; PTL
                </span>
                <span className="inline-flex items-center gap-1">
                    <Package size={11} className="text-emerald-600" /> Express
                </span>
            </div>
        </div>
    );
}

const PHONE_APPS = [
    { name: "FTL / PTL Dispatch", sub: "Full & part truck load", icon: Truck, bg: "bg-blue-50 text-blue-600" },
    { name: "Live GPS Tracking", sub: "Real-time lane ETA", icon: Navigation, bg: "bg-emerald-50 text-emerald-600" },
    { name: "3PL Warehousing", sub: "Cold & bonded hubs", icon: Warehouse, bg: "bg-violet-50 text-violet-600" },
    { name: "E-POD & Insurance", sub: "OTP & photo proof", icon: ShieldCheck, bg: "bg-amber-50 text-amber-600" },
];

export function LogisticsPhoneMock() {
    return (
        <div
            className="group relative mx-auto w-full max-w-[250px] select-none transition-transform duration-300 hover:-translate-y-1.5"
            aria-label="Digital Book of Logistics mobile suite preview"
        >
            <div className="pointer-events-none absolute inset-6 -z-10 rounded-[2.5rem] bg-blue-400/30 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
            <div className="rounded-[2.2rem] border-[5px] border-[#0d1d3a] bg-gradient-to-b from-[#f8fbff] to-white p-3.5 shadow-[0_22px_45px_-15px_rgba(13,29,58,0.35)]">
                {/* Speaker notch */}
                <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-slate-200" />

                {/* Header card inside phone */}
                <div className="rounded-2xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] p-3 text-white shadow-sm">
                    <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-blue-100">
                        <span>Logistics OS</span>
                        <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[8px]">Active</span>
                    </div>
                    <p className="mt-1 text-xs font-black">Dispatch &amp; Fleet Suite</p>
                    <p className="text-[10px] text-blue-100">Verified carriers &amp; hubs</p>
                </div>

                {/* App list */}
                <div className="mt-2.5 space-y-2">
                    {PHONE_APPS.map((app) => (
                        <div
                            key={app.name}
                            className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-white p-2 shadow-xs transition-colors group-hover:border-blue-100"
                        >
                            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${app.bg}`}>
                                <app.icon size={14} />
                            </div>
                            <div className="min-w-0 flex-1 text-left">
                                <p className="truncate text-[10.5px] font-extrabold text-[#0d1d3a]">{app.name}</p>
                                <p className="truncate text-[9px] font-medium text-slate-500">{app.sub}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const DEMO_STEPS = [
    { label: "Order Booked", place: "Delhi NCR Hub", time: "Day 1 · 09:30", done: true },
    { label: "Picked Up", place: "Okhla Industrial Phase II", time: "Day 1 · 13:15", done: true },
    { label: "In Transit", place: "Jaipur Express Corridor", time: "Day 2 · 04:40", done: true, current: true },
    { label: "Out for Delivery", place: "Bhiwandi / Mumbai Hub", time: "Est. Today", done: false },
];

export function ShipmentTrackerDemo() {
    const prefersReducedMotion = useReducedMotion();
    const [awb, setAwb] = useState("DBL-IN-849201");
    const [trackedId, setTrackedId] = useState<string | null>(null);

    const handleTrack = (e: React.FormEvent) => {
        e.preventDefault();
        const clean = awb.trim();
        if (!clean) return;
        setTrackedId(clean.toUpperCase());
    };

    return (
        <div className="mx-auto mt-5 w-full max-w-2xl rounded-2xl border border-slate-200/90 bg-white/90 p-3.5 sm:p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)] backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2 text-left">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <Package size={15} />
                    </span>
                    <div>
                        <p className="text-xs font-extrabold text-[#0d1d3a]">Quick Shipment Tracker</p>
                        <p className="text-[10px] font-medium text-slate-500">Demo mode — sample milestone preview</p>
                    </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[9.5px] font-black uppercase tracking-wider text-amber-700">
                    <Sparkles size={10} /> Demo Timeline
                </span>
            </div>

            <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <Search size={15} className="shrink-0 text-slate-400" />
                    <input
                        type="text"
                        value={awb}
                        onChange={(e) => setAwb(e.target.value)}
                        placeholder="Enter AWB / Waybill (e.g. DBL-IN-849201)"
                        aria-label="AWB or Waybill number"
                        className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                    />
                </div>
                <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1d4ed8] px-5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#1e40af] active:scale-95"
                >
                    <MapPin size={14} />
                    Track Shipment
                </button>
            </form>

            <AnimatePresence>
                {trackedId && (
                    <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                    >
                        <div className="mt-3.5 border-t border-slate-100 pt-3.5 text-left">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="font-bold text-slate-700">
                                    Waybill: <span className="font-black text-[#1d4ed8]">{trackedId}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                    <Truck size={11} /> In Transit · Sample Demo
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                                {DEMO_STEPS.map((step, idx) => (
                                    <motion.div
                                        key={step.label}
                                        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: prefersReducedMotion ? 0 : idx * 0.08 }}
                                        className={`relative rounded-xl border p-2.5 ${
                                            step.current
                                                ? "border-blue-300 bg-blue-50/70"
                                                : step.done
                                                ? "border-emerald-200 bg-emerald-50/40"
                                                : "border-slate-200 bg-slate-50/60"
                                        }`}
                                    >
                                        <div className="flex items-center gap-1.5">
                                            {step.done ? (
                                                <CheckCircle2
                                                    size={14}
                                                    className={step.current ? "text-blue-600" : "text-emerald-600"}
                                                />
                                            ) : (
                                                <Clock size={14} className="text-slate-400" />
                                            )}
                                            <span className="text-[11px] font-extrabold text-[#0d1d3a]">{step.label}</span>
                                        </div>
                                        <p className="mt-1 truncate text-[10px] font-semibold text-slate-600">{step.place}</p>
                                        <p className="text-[9.5px] font-medium text-slate-400">{step.time}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
