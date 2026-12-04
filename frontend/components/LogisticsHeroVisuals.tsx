"use client";

import React, { useEffect, useId, useState } from "react";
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
    Loader2,
} from "lucide-react";
import { INDIA_CITY_POINTS, INDIA_OUTLINE, INDIA_VIEWBOX } from "@/lib/indiaMapData";
import { trackShipment, type Shipment } from "@/lib/tracking";

const HUBS = [
    { id: "del", name: "Delhi NCR", color: "#2563eb" },
    { id: "amd", name: "Ahmedabad", color: "#0284c7" },
    { id: "mum", name: "Mumbai", color: "#2563eb" },
    { id: "kol", name: "Kolkata", color: "#7c3aed" },
    { id: "gau", name: "Guwahati", color: "#0284c7" },
    { id: "hyd", name: "Hyderabad", color: "#059669" },
    { id: "blr", name: "Bengaluru", color: "#2563eb" },
    { id: "chn", name: "Chennai", color: "#ea580c" },
] as const;

type HubId = (typeof HUBS)[number]["id"];

// Curved corridor between two cities; `bend` pushes the curve sideways
const corridor = (from: HubId, to: HubId, bend: number) => {
    const p = INDIA_CITY_POINTS[from];
    const q = INDIA_CITY_POINTS[to];
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const cx = (p.x + q.x) / 2 - ((q.y - p.y) / len) * bend;
    const cy = (p.y + q.y) / 2 + ((q.x - p.x) / len) * bend;
    return `M ${p.x} ${p.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${q.x} ${q.y}`;
};

const ROUTES = [
    { id: "r1", d: corridor("del", "mum", 18), dur: 3.6 },
    { id: "r2", d: corridor("del", "kol", -18), dur: 4.1 },
    { id: "r3", d: corridor("kol", "gau", -8), dur: 2.6 },
    { id: "r4", d: corridor("mum", "hyd", -10), dur: 3.1 },
    { id: "r5", d: corridor("hyd", "blr", 8), dur: 2.8 },
    { id: "r6", d: corridor("kol", "chn", 16), dur: 4.4 },
    { id: "r7", d: corridor("blr", "chn", -8), dur: 2.4 },
];

// State name positions in map units; "|" breaks a name onto two lines
const STATES: { name: string; x: number; y: number; small?: boolean }[] = [
    { name: "Ladakh", x: 77.5, y: 24.8 },
    { name: "Jammu &|Kashmir", x: 53.6, y: 29.3, small: true },
    { name: "Himachal", x: 75.0, y: 46.1, small: true },
    { name: "Punjab", x: 57.7, y: 54.9 },
    { name: "Uttarakhand", x: 92.2, y: 62.0, small: true },
    { name: "Haryana", x: 65.1, y: 69.1, small: true },
    { name: "Rajasthan", x: 44.6, y: 92.1 },
    { name: "Uttar Pradesh", x: 100.4, y: 90.3 },
    { name: "Bihar", x: 143.1, y: 100.1 },
    { name: "Sikkim", x: 166.1, y: 77.9, small: true },
    { name: "Arunachal", x: 217.0, y: 77.1, small: true },
    { name: "Assam", x: 201.4, y: 95.6, small: true },
    { name: "Nagaland", x: 230.2, y: 97.4, small: true },
    { name: "Meghalaya", x: 186.6, y: 103.6, small: true },
    { name: "Manipur", x: 226.1, y: 110.7, small: true },
    { name: "Tripura", x: 184.2, y: 122.2, small: true },
    { name: "Mizoram", x: 208.8, y: 127.5, small: true },
    { name: "West|Bengal", x: 160.4, y: 117.8, small: true },
    { name: "Jharkhand", x: 140.7, y: 119.5, small: true },
    { name: "Gujarat", x: 26.5, y: 128.4 },
    { name: "Madhya Pradesh", x: 83.2, y: 120.4 },
    { name: "Chhattisgarh", x: 114.4, y: 139.0, small: true },
    { name: "Odisha", x: 134.9, y: 148.7 },
    { name: "Maharashtra", x: 62.7, y: 155.8 },
    { name: "Telangana", x: 90.6, y: 167.3 },
    { name: "Andhra|Pradesh", x: 90.6, y: 190.3, small: true },
    { name: "Karnataka", x: 63.5, y: 196.5 },
    { name: "Goa", x: 37.2, y: 193.0, small: true },
    { name: "Tamil Nadu", x: 84.0, y: 231.0 },
    { name: "Kerala", x: 58.6, y: 237.2, small: true },
];

export function AnimatedIndiaRouteMap() {
    const prefersReducedMotion = useReducedMotion();
    // unique per copy: the page renders a mobile and a desktop map
    const fillId = `indiaFill${useId().replace(/:/g, "")}`;

    return (
        <div
            className="relative mx-auto w-full max-w-[420px] select-none"
            aria-label="Animated India freight corridor map"
        >
            <svg
                viewBox={`0 0 ${INDIA_VIEWBOX.width} ${INDIA_VIEWBOX.height}`}
                className="h-auto w-full overflow-visible"
                role="img"
                aria-label="India logistics network routes"
            >
                <defs>
                    <linearGradient id={fillId} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#dbeafe" />
                        <stop offset="100%" stopColor="#bfdbfe" />
                    </linearGradient>
                </defs>

                <path
                    d={INDIA_OUTLINE}
                    fill={`url(#${fillId})`}
                    stroke="#3b82f6"
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                />

                {ROUTES.map((r) => (
                    <g key={r.id}>
                        <path
                            d={r.d}
                            fill="none"
                            stroke="#2563eb"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeDasharray="3 3.5"
                            opacity="0.75"
                        />
                        {!prefersReducedMotion && (
                            <circle r="2.8" fill="#f97316" stroke="#ffffff" strokeWidth="1">
                                <animateMotion dur={`${r.dur}s`} repeatCount="indefinite" path={r.d} />
                            </circle>
                        )}
                    </g>
                ))}

                {HUBS.map((h, i) => {
                    const { x, y } = INDIA_CITY_POINTS[h.id];
                    return (
                        <g key={h.id}>
                            {!prefersReducedMotion && (
                                <circle cx={x} cy={y} r="4" fill={h.color} opacity="0.3">
                                    <animate attributeName="r" values="4;10;4" dur="2.4s" begin={`${i * 0.28}s`} repeatCount="indefinite" />
                                    <animate attributeName="opacity" values="0.35;0.04;0.35" dur="2.4s" begin={`${i * 0.28}s`} repeatCount="indefinite" />
                                </circle>
                            )}
                            <circle cx={x} cy={y} r="3.6" fill={h.color} stroke="#ffffff" strokeWidth="1.5" />
                        </g>
                    );
                })}

                {STATES.map((st) => (
                    <text
                        key={st.name}
                        x={st.x}
                        y={st.y}
                        textAnchor="middle"
                        stroke="#ffffff"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                        paintOrder="stroke"
                        fontSize={st.small ? 5 : 6}
                        className="fill-[#0d1d3a] font-bold"
                    >
                        {st.name.split("|").map((line, i) => (
                            <tspan key={line} x={st.x} dy={i ? "1.1em" : 0}>
                                {line}
                            </tspan>
                        ))}
                    </text>
                ))}
            </svg>
        </div>
    );
}

const PHONE_APPS = [
    { name: "FTL / PTL Dispatch", sub: "Full & part load", icon: Truck, bg: "bg-blue-600" },
    { name: "Live GPS Tracking", sub: "Real-time ETA", icon: Navigation, bg: "bg-emerald-500" },
    { name: "3PL Warehousing", sub: "Cold & bonded", icon: Warehouse, bg: "bg-violet-500" },
    { name: "E-POD & Insurance", sub: "OTP & photo proof", icon: ShieldCheck, bg: "bg-amber-500" },
];

// Sample state-to-state lanes shown on the phone mock, one after another
const SAMPLE_LANES = [
    ["Delhi", "Maharashtra"],
    ["Punjab", "Gujarat"],
    ["West Bengal", "Assam"],
    ["Tamil Nadu", "Karnataka"],
    ["Rajasthan", "Uttar Pradesh"],
    ["Telangana", "Kerala"],
];

export function LogisticsPhoneMock() {
    const prefersReducedMotion = useReducedMotion();
    const [lane, setLane] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setLane((i) => (i + 1) % SAMPLE_LANES.length), 3000);
        return () => clearInterval(t);
    }, []);
    const [from, to] = SAMPLE_LANES[lane];

    return (
        <div
            className="group relative mx-auto w-full max-w-[250px] select-none transition-transform duration-300 hover:-translate-y-1.5"
            aria-label="Pincode Partner mobile suite preview"
        >
            <div className="pointer-events-none absolute inset-6 -z-10 rounded-[2.5rem] bg-blue-400/40 opacity-40 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
            <div className="rounded-[2.4rem] border-[6px] border-[#0d1d3a] bg-[#f4f8ff] p-2.5 shadow-[0_26px_50px_-18px_rgba(13,29,58,0.45)]">
                {/* Dynamic island */}
                <div className="mx-auto mb-2.5 h-4 w-20 rounded-full bg-[#0d1d3a]" />

                {/* Header card with sample route */}
                <div className="rounded-2xl bg-gradient-to-br from-[#1e3a8a] via-[#1d4ed8] to-[#0ea5e9] p-3 text-left text-white shadow-md">
                    <div className="flex items-center justify-between text-[8.5px] font-bold uppercase tracking-wider text-blue-100">
                        <span>Logistics OS</span>
                        <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[8px]">Sample</span>
                    </div>
                    <p className="mt-1 text-[13px] font-black leading-tight">Dispatch &amp; Fleet Suite</p>

                    <div className="mt-2.5 flex items-center justify-between text-[9px] font-bold">
                        <span>{from}</span>
                        <span>{to}</span>
                    </div>
                    <div className="relative mt-1.5 mb-1 h-1 rounded-full bg-white/25">
                        <motion.div
                            className="absolute inset-y-0 left-0 rounded-full bg-white"
                            initial={{ width: prefersReducedMotion ? "62%" : "12%" }}
                            animate={{ width: prefersReducedMotion ? "62%" : "88%" }}
                            transition={{ duration: 4, repeat: prefersReducedMotion ? 0 : Infinity, repeatType: "reverse", ease: "easeInOut" }}
                        >
                            <span className="absolute -right-2.5 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#1d4ed8] shadow">
                                <Truck size={11} />
                            </span>
                        </motion.div>
                    </div>
                </div>

                {/* Feature tiles */}
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {PHONE_APPS.map((app) => (
                        <div
                            key={app.name}
                            className="rounded-2xl border border-slate-100 bg-white p-2.5 text-left shadow-sm transition-colors group-hover:border-blue-200"
                        >
                            <div className={`flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-sm ${app.bg}`}>
                                <app.icon size={15} />
                            </div>
                            <p className="mt-2 min-h-[26px] text-[10px] font-extrabold leading-[13px] text-[#0d1d3a]">{app.name}</p>
                            <p className="mt-0.5 text-[8.5px] font-medium leading-tight text-slate-500">{app.sub}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#0d1d3a] py-2 text-[10px] font-bold text-white">
                    <ShieldCheck size={12} className="text-emerald-400" /> Verified carriers &amp; hubs
                </div>
                <div className="mx-auto mt-2 h-1 w-16 rounded-full bg-slate-300" />
            </div>
        </div>
    );
}

export function ShipmentTracker() {
    const prefersReducedMotion = useReducedMotion();
    const [awb, setAwb] = useState("");
    const [loading, setLoading] = useState(false);
    const [shipment, setShipment] = useState<Shipment | null>(null);
    const [error, setError] = useState("");

    const handleTrack = async (e: React.FormEvent) => {
        e.preventDefault();
        const clean = awb.trim().toUpperCase();
        if (!clean || loading) return;
        setLoading(true);
        setShipment(null);
        setError("");
        try {
            setShipment(await trackShipment(clean));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not fetch tracking details.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div id="track" className="scroll-mt-28 mx-auto mt-5 w-full max-w-2xl rounded-2xl border border-slate-200/90 bg-white/90 p-3.5 sm:p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)] backdrop-blur-md">
            <div className="mb-2.5 flex items-center gap-2 text-left">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Package size={15} />
                </span>
                <div>
                    <p className="text-xs font-extrabold text-[#0d1d3a]">Track Your Shipment</p>
                    <p className="text-[10px] font-medium text-slate-500">Enter your AWB / waybill number</p>
                </div>
            </div>

            <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <Search size={15} className="shrink-0 text-slate-400" />
                    <input
                        type="text"
                        value={awb}
                        onChange={(e) => setAwb(e.target.value)}
                        placeholder="Enter AWB / Waybill number"
                        aria-label="AWB or Waybill number"
                        className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading || !awb.trim()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1d4ed8] px-5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#1e40af] active:scale-95 disabled:opacity-60"
                >
                    {loading ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
                    {loading ? "Tracking..." : "Track Shipment"}
                </button>
            </form>

            <div aria-live="polite">
                {error && (
                    <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-left text-[11px] font-semibold text-amber-800">
                        {error}
                    </p>
                )}
            </div>

            <AnimatePresence>
                {shipment && (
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
                                    Waybill: <span className="font-black text-[#1d4ed8]">{shipment.awb}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                    <Truck size={11} /> {shipment.status}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                                {shipment.steps.map((step, idx) => (
                                    <div
                                        key={`${step.label}-${idx}`}
                                        className={`rounded-xl border p-2.5 ${
                                            step.current
                                                ? "border-blue-300 bg-blue-50/70"
                                                : step.done
                                                ? "border-emerald-200 bg-emerald-50/40"
                                                : "border-slate-200 bg-slate-50/60"
                                        }`}
                                    >
                                        <div className="flex items-center gap-1.5">
                                            {step.done ? (
                                                <CheckCircle2 size={14} className={step.current ? "text-blue-600" : "text-emerald-600"} />
                                            ) : (
                                                <Clock size={14} className="text-slate-400" />
                                            )}
                                            <span className="text-[11px] font-extrabold text-[#0d1d3a]">{step.label}</span>
                                        </div>
                                        {step.place && <p className="mt-1 truncate text-[10px] font-semibold text-slate-600">{step.place}</p>}
                                        {step.time && <p className="text-[9.5px] font-medium text-slate-400">{step.time}</p>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
