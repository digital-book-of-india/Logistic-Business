"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
    Truck,
    MapPin,
    ShieldCheck,
    Warehouse,
    Search,
    AlertCircle,
    RefreshCw,
    ArrowRight,
    PackageOpen,
} from "lucide-react";

interface LogisticsListingCard {
    businessId: string;
    businessName: string;
    brandName?: string;
    city?: string;
    state?: string;
    isVerified?: boolean;
    servicesOffered?: string[];
    modesSupported?: string[];
    operatingModel?: string;
    serviceCoverage?: string[];
    fleetVehicleCount?: number;
    vehicleCategories?: string[];
    warehouseAvailable?: boolean;
    tracking?: string[];
}

export default function LiveLogisticsPartners() {
    const prefersReducedMotion = useReducedMotion();
    const [partners, setPartners] = useState<LogisticsListingCard[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState("");
    const [modeFilter, setModeFilter] = useState("All");

    const API = process.env.NEXT_PUBLIC_API_URL;

    const loadPartners = useCallback(async () => {
        if (!API) {
            setError("API URL is not configured.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API}/logistics/listings`);
            if (!res.ok) {
                throw new Error(`Server returned ${res.status}`);
            }
            const json = await res.json();
            if (!json?.success || !Array.isArray(json.data)) {
                throw new Error(json?.error || "Unexpected response format");
            }
            setPartners(json.data);
        } catch (err: any) {
            setPartners([]);
            setError(err?.message || "Failed to load logistics partners.");
        } finally {
            setLoading(false);
        }
    }, [API]);

    useEffect(() => {
        loadPartners();
    }, [loadPartners]);

    const modes = useMemo(() => {
        const set = new Set<string>();
        partners.forEach((p) => (p.modesSupported || []).forEach((m) => set.add(m)));
        return ["All", ...Array.from(set)];
    }, [partners]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return partners.filter((p) => {
            const matchesMode = modeFilter === "All" || (p.modesSupported || []).includes(modeFilter);
            if (!matchesMode) return false;
            if (!q) return true;
            const hay = [
                p.brandName,
                p.businessName,
                p.city,
                p.state,
                ...(p.servicesOffered || []),
                ...(p.vehicleCategories || []),
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
            return hay.includes(q);
        });
    }, [partners, query, modeFilter]);

    return (
        <section
            id="live-partners"
            className="relative py-8 sm:py-12 bg-gradient-to-b from-[#f7fafd] via-[#eef4fb] to-[#f3f7fb] overflow-hidden"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-[#1d4ed8] shadow-xs">
                            <Truck size={12} /> Live Partner Directory
                        </span>
                        <h2 className="mt-2.5 text-2xl sm:text-4xl font-black tracking-tight text-[#0d1d3a] font-display">
                            Registered <span className="text-[#2563eb]">Logistics Partners</span>
                        </h2>
                        <p className="mt-1.5 text-xs sm:text-sm font-medium text-slate-600 max-w-xl">
                            Live listings fetched from our logistics backend. Filter by city, service, or transport mode.
                        </p>
                    </div>

                    {!loading && !error && partners.length > 0 && (
                        <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
                            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xs focus-within:border-blue-500">
                                <Search size={15} className="text-slate-400 shrink-0" />
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Filter by city, name, service..."
                                    aria-label="Filter logistics partners"
                                    className="w-full sm:w-56 bg-transparent text-xs font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                                />
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {modes.map((m) => (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => setModeFilter(m)}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                                            modeFilter === m
                                                ? "bg-[#1d4ed8] text-white shadow-xs"
                                                : "bg-white text-slate-600 border border-slate-200 hover:border-blue-300"
                                        }`}
                                    >
                                        {m}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Loading state */}
                {loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
                        {[0, 1, 2].map((n) => (
                            <div
                                key={n}
                                className="h-44 rounded-2xl border border-slate-200/80 bg-white/80 p-5 animate-pulse flex flex-col justify-between"
                            >
                                <div className="space-y-2">
                                    <div className="h-4 w-2/3 rounded bg-slate-200" />
                                    <div className="h-3 w-1/3 rounded bg-slate-100" />
                                </div>
                                <div className="flex gap-2">
                                    <div className="h-6 w-20 rounded-full bg-slate-100" />
                                    <div className="h-6 w-20 rounded-full bg-slate-100" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error state (never falls back to fake data) */}
                {!loading && error && (
                    <div className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-xs">
                        <AlertCircle size={28} className="mx-auto text-red-500 mb-2" />
                        <p className="text-sm font-bold text-[#0d1d3a]">Unable to load logistics partners</p>
                        <p className="mt-1 text-xs text-slate-500">{error}</p>
                        <button
                            type="button"
                            onClick={loadPartners}
                            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1d4ed8] px-5 py-2 text-xs font-bold text-white hover:bg-[#1e40af] transition-colors"
                        >
                            <RefreshCw size={13} /> Retry
                        </button>
                    </div>
                )}

                {/* Empty state (backend returned 0 records) */}
                {!loading && !error && partners.length === 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
                        <PackageOpen size={28} className="mx-auto text-slate-400 mb-2" />
                        <p className="text-sm font-bold text-[#0d1d3a]">No logistics partners published yet</p>
                        <p className="mt-1 text-xs text-slate-500">
                            Be the first transporter or warehouse to register your fleet profile.
                        </p>
                        <Link
                            href="/register/logistics"
                            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1d4ed8] px-5 py-2 text-xs font-bold text-white hover:bg-[#1e40af]"
                        >
                            Register Logistics Partner <ArrowRight size={13} />
                        </Link>
                    </div>
                )}

                {/* Not-found state (filter matched 0 records) */}
                {!loading && !error && partners.length > 0 && filtered.length === 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
                        <Search size={26} className="mx-auto text-slate-400 mb-2" />
                        <p className="text-sm font-bold text-[#0d1d3a]">No matching partners found</p>
                        <p className="mt-1 text-xs text-slate-500">
                            Try clearing your search filter or selecting a different transport mode.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setQuery("");
                                setModeFilter("All");
                            }}
                            className="mt-4 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        >
                            Reset Filters
                        </button>
                    </div>
                )}

                {/* Real partner cards */}
                {!loading && !error && filtered.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filtered.slice(0, 6).map((p, idx) => {
                            const name = p.brandName || p.businessName;
                            const location = [p.city, p.state].filter(Boolean).join(", ");
                            return (
                                <motion.div
                                    key={p.businessId}
                                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: prefersReducedMotion ? 0 : idx * 0.05 }}
                                >
                                    <Link
                                        href={`/business/${p.businessId}`}
                                        className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:border-blue-300 hover:shadow-[0_12px_28px_rgba(37,99,235,0.12)] hover:-translate-y-0.5 transition-all duration-300"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <h3 className="text-sm sm:text-base font-extrabold text-[#0d1d3a] group-hover:text-[#1d4ed8] transition-colors line-clamp-1">
                                                    {name}
                                                </h3>
                                                {p.isVerified && (
                                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                        <ShieldCheck size={11} /> Verified
                                                    </span>
                                                )}
                                            </div>

                                            {location && (
                                                <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
                                                    <MapPin size={12} className="text-blue-600 shrink-0" />
                                                    {location}
                                                </p>
                                            )}

                                            {p.servicesOffered && p.servicesOffered.length > 0 && (
                                                <div className="mt-3 flex flex-wrap gap-1.5">
                                                    {p.servicesOffered.slice(0, 3).map((s) => (
                                                        <span
                                                            key={s}
                                                            className="rounded-full bg-blue-50/80 border border-blue-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-blue-800"
                                                        >
                                                            {s}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-bold text-slate-600">
                                            <span className="inline-flex items-center gap-1">
                                                <Truck size={13} className="text-blue-600" />
                                                {(p.modesSupported || []).join(" · ") || p.operatingModel || "Logistics"}
                                            </span>
                                            {p.warehouseAvailable && (
                                                <span className="inline-flex items-center gap-1 text-violet-700">
                                                    <Warehouse size={13} /> 3PL
                                                </span>
                                            )}
                                        </div>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </div>
                )}

                {!loading && !error && filtered.length > 6 && (
                    <div className="mt-6 text-center">
                        <Link
                            href="/search"
                            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-2.5 text-xs font-extrabold text-[#1d4ed8] shadow-xs hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                        >
                            View all {filtered.length} partners <ArrowRight size={14} />
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}
