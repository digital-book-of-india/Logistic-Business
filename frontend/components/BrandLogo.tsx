"use client";

import React from "react";

export function BrandLogo() {
    return (
        <div className="relative flex items-center gap-2.5">
            {/* Clean SVG Logistics Mark (replaces baked-in DBI PNG) */}
            <div className="relative flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0d1d3a] via-[#1d4ed8] to-[#2563eb] shadow-md shadow-blue-600/20 ring-1 ring-white/20">
                <svg
                    viewBox="0 0 40 40"
                    className="h-7 w-7 sm:h-8 sm:w-8 text-white"
                    fill="none"
                    aria-hidden="true"
                >
                    {/* Express route arc */}
                    <path
                        d="M7 26C11 16 20 11 31 12"
                        stroke="#93c5fd"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeDasharray="3 3"
                    />
                    {/* Parcel / Freight Truck Cabin & Container */}
                    <rect
                        x="7"
                        y="17"
                        width="16"
                        height="11"
                        rx="2.5"
                        fill="white"
                        fillOpacity="0.95"
                    />
                    <path
                        d="M23 20H28.5L32 23.5V28H23V20Z"
                        fill="#bfdbfe"
                    />
                    <circle cx="13" cy="29.5" r="2.6" fill="#0d1d3a" stroke="white" strokeWidth="1.6" />
                    <circle cx="27.5" cy="29.5" r="2.6" fill="#0d1d3a" stroke="white" strokeWidth="1.6" />
                    {/* Hub pulse dot */}
                    <circle cx="31" cy="12" r="2.4" fill="#fb923c" />
                </svg>
            </div>
            <div className="flex flex-col items-start text-left leading-none">
                <span className="text-[15px] sm:text-[17px] font-extrabold text-[#0b1530] tracking-tight">
                    DIGITAL BOOK
                </span>
                <span className="text-[15px] sm:text-[17px] font-extrabold text-blue-600 tracking-tight mt-1">
                    OF LOGISTICS
                </span>
                <span className="mt-1 block h-[2px] w-8 rounded-full bg-gradient-to-r from-orange-500 via-slate-300 to-emerald-600" />
                <span className="mt-1 text-[8px] sm:text-[9px] font-bold tracking-[0.2em] text-slate-600 whitespace-nowrap">
                    TRACK <span className="text-orange-500 mx-0.5">•</span> CONNECT <span className="text-emerald-600 mx-0.5">•</span> DELIVER
                </span>
            </div>
        </div>
    );
}
