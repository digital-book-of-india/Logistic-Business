"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, MapPin, Navigation, Phone, Star } from "lucide-react";
import { useDistances, formatDistance } from "@/lib/useDistances";
import { useBusinessRatings } from "@/lib/useBusinessRatings";

const API = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");
const IMAGE_BASE = API.replace("/api", "");

interface Item {
    _id: string;
    brandName?: string;
    businessName: string;
    businessCategory?: string;
    city?: string;
    state?: string;
    landmark?: string;
    fullAddress?: string;
    coverImage?: string;
    primaryContactNumber?: string;
    gpsCoordinates?: { lat?: number | null; lng?: number | null };
}

// Other businesses of the same category (same city first, nearest first), shown under the reviews.
export default function SimilarBusinesses({
    currentId,
    category,
    city,
}: {
    currentId: string;
    category?: string;
    city?: string;
}) {
    const [items, setItems] = useState<Item[]>([]);

    useEffect(() => {
        if (!category) return;
        let cancelled = false;
        fetch(`${API}/business/search?category=${encodeURIComponent(category)}`)
            .then((r) => r.json())
            .then((d) => {
                if (cancelled || !d.success || !Array.isArray(d.data)) return;
                const norm = (s?: string) => String(s || "").toLowerCase().trim();
                const others: Item[] = d.data.filter((b: Item) => b._id !== currentId);
                // same city first, then the rest; 12 candidates are measured, the nearest 6 are shown
                others.sort((a, b) => Number(norm(b.city) === norm(city)) - Number(norm(a.city) === norm(city)));
                setItems(others.slice(0, 12));
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [category, city, currentId]);

    const distances = useDistances(
        items.map((b) => ({
            id: b._id,
            lat: b.gpsCoordinates?.lat ?? null,
            lng: b.gpsCoordinates?.lng ?? null,
            name: b.brandName || b.businessName,
            address: [b.landmark || b.fullAddress, b.city].filter(Boolean).join(", "),
        }))
    );
    const ratings = useBusinessRatings(items.map((b) => b._id));

    const shown = useMemo(() => {
        return [...items]
            .sort((a, b) => (distances[a._id]?.km ?? Infinity) - (distances[b._id]?.km ?? Infinity))
            .slice(0, 6);
    }, [items, distances]);

    if (shown.length === 0) return null;

    return (
        <section className="min-w-0 bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
                <div className="h-6 w-1.5 rounded-full bg-[#2563eb]" />
                <h3 className="text-lg md:text-xl font-black uppercase tracking-wider text-[#0d1d3a]">
                    Similar {category}
                </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                {shown.map((b) => {
                    const name = b.brandName || b.businessName;
                    const img = b.coverImage ? (b.coverImage.startsWith("http") ? b.coverImage : `${IMAGE_BASE}/${b.coverImage}`) : "/assets/default-cover.webp";
                    const r = ratings[b._id];
                    const d = distances[b._id];
                    return (
                        <article
                            key={b._id}
                            className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-[0_12px_28px_-10px_rgba(37,99,235,0.25)] transition-all"
                        >
                            <Link href={`/business/${b._id}`} className="relative block aspect-[16/9] bg-slate-100 overflow-hidden">
                                <Image
                                    src={img}
                                    alt={name}
                                    fill
                                    sizes="(max-width: 640px) 100vw, 40vw"
                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = "/assets/default-cover.webp";
                                    }}
                                />
                            </Link>
                            <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
                                <div className="flex items-center gap-1.5">
                                    <h4 className="min-w-0 truncate text-sm font-black text-[#0d1d3a]" title={name}>
                                        {name}
                                    </h4>
                                </div>
                                <p className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
                                    <MapPin size={12} className="shrink-0 text-slate-400" />
                                    {b.city || "India"}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="inline-flex items-center gap-1 font-bold text-[#0d1d3a]">
                                        <Star size={13} className="fill-amber-400 text-amber-400" />
                                        {(r?.average ?? 0).toFixed(1)}
                                        <span className="font-medium text-slate-400">({r?.total ?? 0})</span>
                                    </span>
                                    {d && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-100 px-2 py-0.5 font-bold text-[#2563eb]">
                                            <Navigation size={11} /> {formatDistance(d)}
                                        </span>
                                    )}
                                </div>
                                <div className="mt-auto flex items-center gap-2 pt-2">
                                    <Link
                                        href={`/business/${b._id}`}
                                        className="flex-1 rounded-lg bg-blue-50 py-1.5 text-center text-xs font-bold text-[#2563eb] hover:bg-[#2563eb] hover:text-white transition-colors"
                                    >
                                        View Details
                                    </Link>
                                    <a
                                        href={b.primaryContactNumber ? `tel:${b.primaryContactNumber}` : `/business/${b._id}#enquiry`}
                                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#2563eb] py-1.5 text-xs font-bold text-white hover:bg-[#1d4ed8] transition-colors"
                                    >
                                        <Phone size={13} /> {b.primaryContactNumber ? "Call" : "Enquire"}
                                    </a>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
