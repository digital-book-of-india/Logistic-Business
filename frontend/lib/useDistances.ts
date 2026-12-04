"use client";

import { useEffect, useState } from "react";
import { isLocationGranted } from "@/lib/geoPermission";

// Real driving distance / time from the visitor's GPS position to a business, via Mappls.
//  - the visitor's position comes from the browser (asked once, shared by every component)
//  - a business without saved coordinates is looked up by name / address (cached in localStorage);
//    the lookup gives a Mappls place id (eLoc), which the distance matrix accepts directly
//  - distance + time come from the Mappls distance matrix via /api/mappls/distance
//    (straight-line fallback when the business has coordinates)

export type DistanceItem = {
    id: string;
    lat?: number | null;
    lng?: number | null;
    name?: string;
    address?: string;
};
export type DistanceInfo = { km: number; mins: number; approx: boolean };
type LngLat = { lat: number; lng: number; approx?: boolean };
// a located business: coordinates and/or a Mappls place id
type Place = { pos?: LngLat; eLoc?: string; approx?: boolean };
export type DistanceItem2 = DistanceItem;

// ---------- visitor location (shared) ----------
let userPos: LngLat | null = null;
let userPromise: Promise<LngLat | null> | null = null;
const userListeners = new Set<(p: LngLat | null) => void>();

function requestUserPosition(): Promise<LngLat | null> {
    if (userPos) return Promise.resolve(userPos);
    if (userPromise) return userPromise;
    userPromise = new Promise(async (resolve) => {
        // distances are a bonus: read the position only if the visitor already allowed it, never prompt here
        if (!(await isLocationGranted())) {
            userPromise = null;
            return resolve(null);
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                userListeners.forEach((fn) => fn(userPos));
                resolve(userPos);
            },
            () => resolve(null),
            { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
        );
    });
    return userPromise;
}

export function useUserPosition(): LngLat | null {
    const [pos, setPos] = useState<LngLat | null>(userPos);
    useEffect(() => {
        const fn = (p: LngLat | null) => setPos(p);
        userListeners.add(fn);
        requestUserPosition().then((p) => p && setPos(p));
        return () => {
            userListeners.delete(fn);
        };
    }, []);
    return pos;
}

// ---------- geocoding cache ----------
const GEO_KEY = "dbi_geo_cache_mappls_v1";
let geoCache: Record<string, Place | null> | null = null;
const loadGeo = () => {
    if (geoCache) return geoCache;
    try {
        geoCache = JSON.parse(localStorage.getItem(GEO_KEY) || "{}");
    } catch {
        geoCache = {};
    }
    return geoCache!;
};
const saveGeo = () => {
    try {
        localStorage.setItem(GEO_KEY, JSON.stringify(geoCache));
    } catch {
        /* storage full or blocked: cache stays in memory */
    }
};

// words that say nothing about WHICH business it is
const GENERIC = new Set(["the", "hotel", "hotels", "restaurant", "restaurants", "new", "delhi", "india", "and", "of", "a", "by", "at", "in", "pvt", "ltd", "private", "limited"]);
const meaningful = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 1 && !GENERIC.has(w));

// does the place Mappls returned really look like this business?
const sameBusiness = (businessName: string, foundName: string) => {
    const want = meaningful(businessName);
    if (want.length === 0) return false;
    const haveList = meaningful(foundName);
    if (!haveList.length) return false;
    const have = new Set(haveList);
    const hits = want.filter((w) => have.has(w)).length;
    // the name must be covered both ways, so "The Park" does not match "Bikanervala Subroto Park"
    return hits / want.length >= 0.6 && hits / haveList.length >= 0.5;
};

async function geocode(item: DistanceItem, near: LngLat): Promise<Place | null> {
    const cache = loadGeo();
    if (item.id in cache) return cache[item.id];

    let found: Place | null = null;

    // 1) exact place (POI) search by business name, accepted only when the name really matches
    if (item.name) {
        try {
            const city = (item.address || "").split(",").slice(-1)[0]?.trim() || "";
            const q = `${item.name} ${city}`.trim();
            const data = await (
                await fetch(`/api/mappls/search?q=${encodeURIComponent(q)}&lat=${near.lat}&lng=${near.lng}`)
            ).json();
            const hit = (data?.results || []).find(
                (r: any) =>
                    r.eLoc &&
                    r.type === "POI" &&
                    (sameBusiness(item.name!, r.name || "") || sameBusiness(item.name!, r.alternateName || ""))
            );
            if (hit) found = { eLoc: hit.eLoc, approx: false };
        } catch {
            /* try the area fallback */
        }
    }

    // 2) area / street of the address or landmark (position is approximate)
    if (!found && item.address) {
        try {
            const data = await (await fetch(`/api/mappls/geocode?address=${encodeURIComponent(item.address)}`)).json();
            if (data?.found && data.eLoc && data.confidence >= 0.6) found = { eLoc: data.eLoc, approx: true };
        } catch {
            /* no location for this business */
        }
    }

    cache[item.id] = found;
    saveGeo();
    return found;
}

const haversineKm = (a: LngLat, b: LngLat) => {
    const R = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

// ---------- distances ----------
const distCache = new Map<string, DistanceInfo>();

async function computeDistances(user: LngLat, items: DistanceItem[]): Promise<Record<string, DistanceInfo>> {
    const out: Record<string, DistanceInfo> = {};
    const userKey = `${user.lat.toFixed(3)},${user.lng.toFixed(3)}`;

    // 1) coordinates for each business
    const located: { id: string; place: Place }[] = [];
    const queue = items.filter((it) => {
        const hit = distCache.get(`${userKey}|${it.id}`);
        if (hit) {
            out[it.id] = hit;
            return false;
        }
        return true;
    });
    let idx = 0;
    const worker = async () => {
        while (idx < queue.length) {
            const it = queue[idx++];
            const place: Place | null =
                it.lat != null && it.lng != null && Number.isFinite(it.lat) && Number.isFinite(it.lng)
                    ? { pos: { lat: it.lat, lng: it.lng } }
                    : await geocode(it, user);
            if (place) located.push({ id: it.id, place });
        }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);

    // 2) driving distance + time from Mappls (24 destinations per request)
    for (let i = 0; i < located.length; i += 24) {
        const chunk = located.slice(i, i + 24);
        let matrix: { distances?: number[]; durations?: number[] } | null = null;
        try {
            const res = await fetch("/api/mappls/distance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    origin: { lat: user.lat, lng: user.lng },
                    destinations: chunk.map((c) =>
                        c.place.pos ? { lat: c.place.pos.lat, lng: c.place.pos.lng } : { eLoc: c.place.eLoc }
                    ),
                }),
            });
            const json = await res.json();
            if (json.ok) matrix = json;
        } catch {
            /* use the straight-line fallback below */
        }
        chunk.forEach((c, k) => {
            const meters = matrix?.distances?.[k];
            const secs = matrix?.durations?.[k];
            const approx = !!c.place.approx;
            let info: DistanceInfo | null = null;
            if (typeof meters === "number" && typeof secs === "number") {
                info = { km: meters / 1000, mins: Math.max(1, Math.round(secs / 60)), approx };
            } else if (c.place.pos) {
                const km = haversineKm(user, c.place.pos);
                info = { km, mins: Math.max(1, Math.round((km / 25) * 60)), approx: true };
            }
            if (info) {
                distCache.set(`${userKey}|${c.id}`, info);
                out[c.id] = info;
            }
        });
    }
    return out;
}

export function useDistances(items: DistanceItem[]): Record<string, DistanceInfo> {
    const user = useUserPosition();
    const [map, setMap] = useState<Record<string, DistanceInfo>>({});
    const key = items.map((i) => i.id).join(",");

    useEffect(() => {
        if (!user || items.length === 0) return;
        let cancelled = false;
        // work through the list 24 at a time and publish each batch as soon as it is ready,
        // so cards fill in (and the list re-orders) progressively
        (async () => {
            for (let i = 0; i < items.length && !cancelled; i += 24) {
                const res = await computeDistances(user, items.slice(i, i + 24));
                if (!cancelled) setMap((prev) => ({ ...prev, ...res }));
            }
        })();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.lat, user?.lng, key]);

    return map;
}

export const formatDistance = (d: DistanceInfo) =>
    `${d.approx ? "~" : ""}${d.km < 10 ? d.km.toFixed(1) : Math.round(d.km)} km · ${d.mins < 60 ? `${d.mins} min` : `${Math.floor(d.mins / 60)} h ${d.mins % 60} min`}`;
