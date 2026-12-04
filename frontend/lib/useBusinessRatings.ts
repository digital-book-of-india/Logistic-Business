"use client";

import { useEffect, useState } from "react";

export type RatingInfo = { average: number; total: number };

// Fetches real review ratings for a list of business ids (0 / 0 when nobody has reviewed yet).
export function useBusinessRatings(ids: string[]): Record<string, RatingInfo> {
    const [map, setMap] = useState<Record<string, RatingInfo>>({});
    const key = ids.join(",");

    useEffect(() => {
        if (!key) return;
        const API = process.env.NEXT_PUBLIC_API_URL || "/api";
        let cancelled = false;
        fetch(`${API}/business/public/ratings`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids: key.split(",") }),
        })
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && d.data) setMap((prev) => ({ ...prev, ...d.data }));
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [key]);

    return map;
}
