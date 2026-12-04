"use client";

import { Star } from "lucide-react";
import { useBusinessRatings } from "@/lib/useBusinessRatings";

// Rating + review count next to the business name; jumps to the reviews section when clicked.
export default function BusinessRatingChip({ businessId }: { businessId: string }) {
    const ratings = useBusinessRatings(businessId ? [businessId] : []);
    const info = ratings[businessId];
    const average = info?.average ?? 0;
    const total = info?.total ?? 0;

    return (
        <a
            href="#reviews"
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100 transition-colors"
        >
            <Star size={14} className="fill-amber-400 text-amber-400" />
            <span>{average.toFixed(1)}</span>
            <span className="text-amber-700/70">
                ({total} {total === 1 ? "review" : "reviews"})
            </span>
            <span className="text-amber-700 underline underline-offset-2">Rate &amp; review</span>
        </a>
    );
}
