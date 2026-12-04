"use client";

import { useEffect, useState } from "react";

export type MapplsPlace = {
    name: string;
    alternateName: string;
    address: string;
    type: string;
    eLoc: string;
    distance: number | null;
    lat: number | null;
    lng: number | null;
};

// Live Mappls place suggestions for a text box. Debounced, ignores stale responses, and returns [] for short text
// or when Mappls can't answer, so the caller can simply render whatever comes back.
export function useMapplsSuggest(text: string, near?: { lat: number; lng: number } | null, enabled = true) {
    const [places, setPlaces] = useState<MapplsPlace[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const q = text.trim();
        if (!enabled || q.length < 2) {
            setPlaces([]);
            setLoading(false);
            return;
        }
        let stale = false;
        setLoading(true);
        const timer = setTimeout(async () => {
            try {
                const qs = new URLSearchParams({ q, mode: "suggest", limit: "6" });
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
        }, 250);
        return () => {
            stale = true;
            clearTimeout(timer);
        };
    }, [text, enabled, near?.lat, near?.lng]);

    return { places, loading };
}
