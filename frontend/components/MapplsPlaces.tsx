"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Navigation, Loader2 } from "lucide-react";
import type { MapplsPlace } from "@/lib/useMapplsSuggest";

const fmtDistance = (m: number | null) => (m == null ? "" : m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`);

// "More places on Mappls": text-search results from Mappls' own place database, shown under the Digital Book of India
// listings so a place that isn't a registered business (a landmark, a shop, a hospital...) can still be found.
export default function MapplsPlaces({
    query,
    near,
    className = "",
}: {
    query: string;
    near?: { lat: number; lng: number } | null;
    className?: string;
}) {
    const [places, setPlaces] = useState<MapplsPlace[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const q = query.trim();
        if (q.length < 2) {
            setPlaces([]);
            return;
        }
        let stale = false;
        setLoading(true);
        (async () => {
            try {
                const qs = new URLSearchParams({ q, mode: "text", limit: "6", coords: "1" });
                if (near) {
                    qs.set("lat", String(near.lat));
                    qs.set("lng", String(near.lng));
                }
                const res = await fetch(`/api/mappls/search?${qs.toString()}`);
                const data = await res.json();
                if (!stale) setPlaces(Array.isArray(data?.results) ? data.results : []);
            } catch {
                if (!stale) setPlaces([]);
            } finally {
                if (!stale) setLoading(false);
            }
        })();
        return () => {
            stale = true;
        };
    }, [query, near?.lat, near?.lng]);

    if (!loading && places.length === 0) return null;

    return (
        <section className={className} aria-label="More places on Mappls">
            <div className="flex items-center gap-2 mb-3">
                <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#0d1d3a]">More places on Mappls</h2>
                {loading && <Loader2 size={16} className="animate-spin text-slate-400" />}
            </div>
            <p className="text-sm text-slate-500 mb-4">
                Places matching &ldquo;{query.trim()}&rdquo; from the Mappls map database. These are not Digital Book of Logistics listings.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {places.map((p) => {
                    const hasPoint = p.lat != null && p.lng != null;
                    return (
                        <div
                            key={`${p.eLoc}-${p.name}`}
                            className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_8px_28px_-18px_rgba(15,23,42,0.25)] p-4 flex flex-col gap-2 min-w-0"
                        >
                            <div className="flex items-start gap-3 min-w-0">
                                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563eb]">
                                    <MapPin size={18} />
                                </span>
                                <div className="min-w-0">
                                    <p className="font-bold text-[#0d1d3a] leading-snug break-words">{p.name}</p>
                                    {p.address && <p className="text-sm text-slate-500 leading-snug break-words">{p.address}</p>}
                                </div>
                            </div>
                            <div className="flex items-center justify-between gap-2 mt-auto pt-1">
                                <span className="text-xs font-semibold text-slate-500 truncate">
                                    {[p.type, fmtDistance(p.distance)].filter(Boolean).join(" · ")}
                                </span>
                                {hasPoint && (
                                    <Link
                                        href={`/nearby-map?lat=${p.lat}&lng=${p.lng}&q=${encodeURIComponent(p.name)}`}
                                        className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#2563eb] text-white text-xs font-bold hover:bg-[#1d4ed8]"
                                    >
                                        <Navigation size={14} /> View on map
                                    </Link>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
