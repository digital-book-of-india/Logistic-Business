"use client";

import Link from "next/link";
import { Navigation } from "lucide-react";
import { useDistances, formatDistance } from "@/lib/useDistances";

// "4.2 km - 12 min" from the visitor's GPS to this business (Mappls).
export default function BusinessDistance({
    id,
    lat,
    lng,
    name,
    address,
}: {
    id: string;
    lat?: number | null;
    lng?: number | null;
    name?: string;
    address?: string;
}) {
    const info = useDistances([{ id, lat, lng, name, address }])[id];
    if (!info) return null;
    return (
        <Link
            href={`/nearby-map?id=${id}`}
            className="mt-2 ml-2 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-[#1d4ed8] hover:bg-blue-100 transition-colors"
            title="Distance by road from your location"
        >
            <Navigation size={13} />
            {formatDistance(info)} from you
        </Link>
    );
}
