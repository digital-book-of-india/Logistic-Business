"use client";

import React from "react";
import { useReducedMotion } from "framer-motion";
import { Truck, Package } from "lucide-react";

const DECORATIVE_PATHS = [
    { id: "p1", d: "M 112 68 Q 76 112 68 162", dur: 3.6 },
    { id: "p2", d: "M 112 68 Q 154 90 186 126", dur: 4.1 },
    { id: "p3", d: "M 68 162 Q 92 170 118 174", dur: 3.1 },
    { id: "p4", d: "M 118 174 Q 112 194 105 212", dur: 2.8 },
    { id: "p5", d: "M 186 126 Q 162 174 136 214", dur: 4.4 },
];

export function AnimatedIndiaRouteMap() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <div
            className="group relative mx-auto w-full max-w-[230px] select-none rounded-3xl border border-blue-200/80 bg-white/85 p-3 shadow-[0_18px_40px_-14px_rgba(37,99,235,0.22)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-1"
            aria-hidden="true"
        >
            <svg viewBox="0 0 240 260" className="h-auto w-full overflow-visible">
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

                {/* Decorative freight paths */}
                {DECORATIVE_PATHS.map((r) => (
                    <g key={r.id}>
                        <path
                            d={r.d}
                            fill="none"
                            stroke="url(#routeGrad)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeDasharray="4 4"
                            opacity="0.65"
                        />
                        {!prefersReducedMotion && (
                            <circle r="3.2" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.2">
                                <animateMotion dur={`${r.dur}s`} repeatCount="indefinite" path={r.d} />
                            </circle>
                        )}
                    </g>
                ))}
            </svg>

            <div className="mt-1.5 flex items-center justify-between border-t border-slate-100 pt-1.5 text-[9.5px] font-bold text-slate-600">
                <span className="inline-flex items-center gap-1">
                    <Truck size={11} className="text-blue-600" /> Freight
                </span>
                <span className="inline-flex items-center gap-1">
                    <Package size={11} className="text-emerald-600" /> Parcel
                </span>
            </div>
        </div>
    );
}

export function LogisticsPhoneMock() {
    return (
        <div
            className="group relative mx-auto w-full max-w-[230px] select-none transition-transform duration-300 hover:-translate-y-1.5"
            aria-hidden="true"
        >
            <div className="pointer-events-none absolute inset-6 -z-10 rounded-[2.5rem] bg-blue-400/30 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
            <div className="rounded-[2.2rem] border-[5px] border-[#0d1d3a] bg-gradient-to-b from-[#f8fbff] to-white p-3.5 shadow-[0_22px_45px_-15px_rgba(13,29,58,0.35)]">
                {/* Speaker notch */}
                <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-slate-200" />

                {/* Decorative header card */}
                <div className="rounded-2xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] p-3 text-white shadow-sm">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-blue-100">
                        Logistics
                    </p>
                    <p className="mt-1 text-xs font-black">Partner Directory</p>
                    <p className="text-[10px] text-blue-100">Road · Air · Rail · Sea · 3PL</p>
                </div>

                {/* Decorative wireframe rows */}
                <div className="mt-3 space-y-2">
                    <div className="h-9 rounded-xl border border-slate-100 bg-slate-50/90" />
                    <div className="h-9 rounded-xl border border-slate-100 bg-slate-50/90" />
                    <div className="h-9 rounded-xl border border-slate-100 bg-slate-50/90" />
                </div>
            </div>
        </div>
    );
}
