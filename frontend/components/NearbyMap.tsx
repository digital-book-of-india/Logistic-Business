



"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef, useState, useCallback } from "react";
import { mapboxgl, createMap, fonts, MapCancelled } from "@/lib/mapGL";
import { geocodeToCoords } from "@/lib/mappls-client";
import {
    Search,
    X,
    MapPin,
    Phone,
    Loader2,
    Navigation as NavigationIcon,
    Globe,
    MessageCircle,
    Share2,
    ExternalLink,
    Octagon,
    Mic,
    MicOff,
    Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

// true: every listing is drawn as a clustered map layer instead of one DOM marker each
const USE_CLUSTER_LAYER = true;
const API = process.env.NEXT_PUBLIC_API_URL || "";

// real road distance/time per origin|destination, so repeated searches don't re-call directions
const roadStatsCache = new Map<string, { distanceKm: number; durationMins: number }>();

function debounce<T extends (...args: any[]) => void>(fn: T, delay: number) {
    let timer: ReturnType<typeof setTimeout>;
    return (...args: Parameters<T>) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}

function decodePolyline(encoded: string): [number, number][] {
    const points: [number, number][] = [];
    let index = 0,
        len = encoded.length;
    let lat = 0,
        lng = 0;

    while (index < len) {
        let b,
            shift = 0,
            result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        const dlat = result & 1 ? ~(result >> 1) : result >> 1;
        lat += dlat;

        shift = 0;
        result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        const dlng = result & 1 ? ~(result >> 1) : result >> 1;
        lng += dlng;

        points.push([lng / 1e5, lat / 1e5]);
    }
    return points;
}

// ── Navigation Geometry & Realistic Drive Utilities ──────────────────────────────

function haversineMeters(a: [number, number], b: [number, number]): number {
    const R = 6371000;
    const dLat = ((b[1] - a[1]) * Math.PI) / 180;
    const dLng = ((b[0] - a[0]) * Math.PI) / 180;
    const aa =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((a[1] * Math.PI) / 180) *
            Math.cos((b[1] * Math.PI) / 180) *
            Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
}

function calcPolylineDistance(polyline: [number, number][]): number {
    let d = 0;
    for (let i = 0; i < polyline.length - 1; i++) {
        d += haversineMeters(polyline[i], polyline[i + 1]);
    }
    return d;
}

function calculateAccurateDriveStats(lat1: number, lng1: number, lat2: number, lng2: number) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const aa =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLng / 2) ** 2;
    const aerialKm = R * 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));

    const roadFactor = aerialKm < 5 ? 1.35 : aerialKm < 20 ? 1.28 : 1.22;
    const drivingDistanceKm = parseFloat((aerialKm * roadFactor).toFixed(1));

    const effectiveSpeedKmH = drivingDistanceKm < 8 ? 24 : drivingDistanceKm < 25 ? 32 : 45;
    const durationMinutes = Math.max(2, Math.round((drivingDistanceKm / effectiveSpeedKmH) * 60));

    return {
        distanceKm: drivingDistanceKm,
        durationMins: durationMinutes,
        formattedDistance: `${drivingDistanceKm} KM`,
        formattedDuration:
            durationMinutes >= 60
                ? `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`
                : `${durationMinutes} MIN`,
    };
}

function snapToPolyline(
    user: [number, number],
    polyline: [number, number][]
): { index: number; distanceM: number; point: [number, number] } {
    let bestIdx = 0;
    let bestDist = Infinity;
    let bestPoint = user;

    for (let i = 0; i < polyline.length - 1; i++) {
        const a = polyline[i];
        const b = polyline[i + 1];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];

        if (dx === 0 && dy === 0) {
            const d = haversineMeters(user, a);
            if (d < bestDist) {
                bestDist = d;
                bestIdx = i;
                bestPoint = a;
            }
            continue;
        }

        let t = ((user[0] - a[0]) * dx + (user[1] - a[1]) * dy) / (dx * dx + dy * dy);
        t = Math.max(0, Math.min(1, t));
        const proj: [number, number] = [a[0] + t * dx, a[1] + t * dy];
        const d = haversineMeters(user, proj);

        if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
            bestPoint = proj;
        }
    }
    return { index: bestIdx, distanceM: bestDist, point: bestPoint };
}

function splitRoute(
    polyline: [number, number][],
    snapIdx: number,
    snappedPoint?: [number, number]
): { covered: [number, number][]; remaining: [number, number][] } {
    if (polyline.length < 2) return { covered: [], remaining: polyline };
    if (!snappedPoint) {
        const splitPt = Math.min(snapIdx + 1, polyline.length - 1);
        return { covered: polyline.slice(0, splitPt + 1), remaining: polyline.slice(splitPt) };
    }
    const covered = polyline.slice(0, snapIdx + 1);
    covered.push(snappedPoint);
    const remaining = [snappedPoint, ...polyline.slice(snapIdx + 1)];
    return { covered, remaining };
}

interface Business {
    _id: string;
    businessName: string;
    brandName?: string;
    businessCategory: string;
    description?: string;
    registeredOfficeAddress?: string;
    gpsCoordinates: { lat: number; lng: number };
    primaryContactNumber?: string;
    officialWhatsAppNumber?: string;
    website?: string;
    openingTime?: string;
    closingTime?: string;
    coverImage?: string;
    aadhaarVerified?: boolean;
    isVerified?: boolean;
    isPhantom?: boolean;
    approvalStatus?: string;
    distanceKm?: number | null;
    durationMins?: number | null;
}

export default function NearbyMap({ onClose }: { onClose: () => void }) {
    const mapContainer = useRef<HTMLDivElement>(null);
    const mapRef = useRef<mapboxgl.Map | null>(null);
    const markersRef = useRef<mapboxgl.Marker[]>([]);
    const animationFrameRef = useRef<number | null>(null);
    const routeBadgeMarkerRef = useRef<mapboxgl.Marker | null>(null);

    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        setIsMounted(true);
    }, []);

    const [mapInitialCenter, setMapInitialCenter] = useState<{ lat: number; lng: number } | null>(null);
    const [businesses, setBusinesses] = useState<Business[]>([]);
    const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
    const [businessUser, setBusinessUser] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [locating, setLocating] = useState(true);
    const [category] = useState("All");
    const [radius] = useState(5000000);
    const [mapLoaded, setMapLoaded] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    // Recent searches (this browser only): shown when the box is focused and empty
    const HISTORY_KEY = "dbi_map_search_history";
    const [searchHistory, setSearchHistory] = useState<string[]>([]);
    const [searchFocused, setSearchFocused] = useState(false);
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
            if (Array.isArray(saved)) setSearchHistory(saved.filter((s) => typeof s === "string").slice(0, 8));
        } catch {}
    }, []);
    const saveHistory = (list: string[]) => {
        setSearchHistory(list);
        try {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
        } catch {}
    };
    const rememberSearch = (term: string) => {
        const t = term.trim();
        if (t.length < 2) return;
        saveHistory([t, ...searchHistory.filter((h) => h.toLowerCase() !== t.toLowerCase())].slice(0, 8));
    };
    const [searchResults, setSearchResults] = useState<Business[]>([]);
    // a place (country / state / city / area) matching the search text — picking it moves the map there
    const [placeResult, setPlaceResult] = useState<{
        name: string;
        center: [number, number];
        bbox?: [number, number, number, number];
        type: string;
    } | null>(null);
    // true from the moment the visitor types until the results come back (so "No results" is not shown too early)
    const [searching, setSearching] = useState(false);
    const [routeInfo, setRouteInfo] = useState<{
        distance: number;
        duration: number;
        businessName: string;
        trafficCondition: string;
    } | null>(null);

    const [isNavigating, setIsNavigating] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);
    const watchIdRef = useRef<number | null>(null);
    const userMarkerRef = useRef<mapboxgl.Marker | null>(null);
    const startMarkerRef = useRef<mapboxgl.Marker | null>(null);
    const [isAutoCentering, setIsAutoCentering] = useState(true);
    const autoCenteringRef = useRef(true);

    useEffect(() => {
        autoCenteringRef.current = isAutoCentering;
    }, [isAutoCentering]);

    useEffect(() => {
        if (typeof window !== "undefined" && window.speechSynthesis) {
            window.speechSynthesis.getVoices();
            window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
        }
    }, []);

    const isProgrammaticMove = useRef(false);
    const rerouteTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const lastLocationRef = useRef<{ lat: number; lng: number } | null>(null);
    const activeDestRef = useRef<{ lat: number; lng: number } | null>(null);
    // stops the user asked to make on the way (in order); re-routing keeps the ones not yet reached
    const activeViaRef = useRef<{ lat: number; lng: number; name: string }[]>([]);
    // name of the final destination, so a re-built multi-stop route keeps labelling it correctly
    const finalDestNameRef = useRef("");
    const [isMuted, setIsMuted] = useState(false);
    const isMutedRef = useRef(false);

    useEffect(() => {
        const fetchUser = async () => {
            const bToken = localStorage.getItem("businessToken");
            if (bToken) {
                try {
                    const res = await fetch(`${API}/business/me`, {
                        headers: { Authorization: `Bearer ${bToken}` },
                    });
                    const data = await res.json();
                    if (data.success) {
                        setBusinessUser(data.data);
                    }
                } catch (err) {}
            }
        };
        fetchUser();
    }, []);

    const canonicalLocRef = useRef<{ lat: number; lng: number } | null>(null);
    const routeOriginRef = useRef<{ lat: number; lng: number } | null>(null);
    const gpsReadyRef = useRef<boolean>(false);

    const navigationStepsRef = useRef<any[]>([]);
    const lastInstructionSpokenRef = useRef<string>("");
    const routePolylineRef = useRef<[number, number][]>([]);
    const lastRerouteTimeRef = useRef<number>(0);
    const isReroutingRef = useRef<boolean>(false);
    const routeTrafficRef = useRef<string[]>([]);
    const routeBeforeLayerRef = useRef<string | undefined>(undefined);

    const hasMoved = (
        a: { lat: number; lng: number },
        b: { lat: number; lng: number },
        thresholdM = 15
    ): boolean => {
        const R = 6371000;
        const dLat = ((b.lat - a.lat) * Math.PI) / 180;
        const dLng = ((b.lng - a.lng) * Math.PI) / 180;
        const aa =
            Math.sin(dLat / 2) ** 2 +
            Math.cos((a.lat * Math.PI) / 180) *
                Math.cos((b.lat * Math.PI) / 180) *
                Math.sin(dLng / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa)) > thresholdM;
    };

    const getFreshLocation = (): Promise<{ lat: number; lng: number }> => {
        return new Promise((resolve) => {
            if (canonicalLocRef.current && gpsReadyRef.current) {
                resolve(canonicalLocRef.current);
                return;
            }

            if (navigator.geolocation) {
                const timeout = setTimeout(() => {
                    const fallback = canonicalLocRef.current || lastLocationRef.current;
                    resolve(fallback || { lat: 28.6139, lng: 77.209 });
                }, 8000);

                navigator.geolocation.getCurrentPosition(
                    (pos) => {
                        clearTimeout(timeout);
                        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                        canonicalLocRef.current = loc;
                        gpsReadyRef.current = true;
                        lastLocationRef.current = loc;
                        setUserLocation(loc);
                        resolve(loc);
                    },
                    () => {
                        clearTimeout(timeout);
                        const fallback = canonicalLocRef.current || lastLocationRef.current;
                        resolve(fallback || { lat: 28.6139, lng: 77.209 });
                    },
                    { enableHighAccuracy: true, timeout: 7000, maximumAge: 0 }
                );
            } else {
                resolve(canonicalLocRef.current || { lat: 28.6139, lng: 77.209 });
            }
        });
    };

    const fetchNearbyBusinesses = useCallback(
        async (lat: number, lng: number, cat: string, rad: number) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    lat: lat.toString(),
                    lng: lng.toString(),
                    radius: (rad || 5000000).toString(),
                });
                if (cat && cat !== "All") params.set("category", cat);

                const res = await fetch(`${API}/business/nearby?${params.toString()}`);
                const data = await res.json();
                if (data.success && Array.isArray(data.data)) {
                    setBusinesses(data.data);
                }
            } catch (e) {
                console.error("Failed to load nearby businesses:", e);
            } finally {
                setLoading(false);
            }
        },
        []
    );

    const debouncedFetch = useCallback(
        debounce((lat: number, lng: number, cat: string, rad: number) => {
            fetchNearbyBusinesses(lat, lng, cat, rad);
        }, 600),
        [fetchNearbyBusinesses]
    );

    const searchParams = useSearchParams();
    const paramLat = searchParams.get("lat");
    const paramLng = searchParams.get("lng");
    const paramId = searchParams.get("id");
    const paramQ = searchParams.get("q");

    // Prefill the in-map search when arriving from "Search on Map"
    useEffect(() => {
        if (paramQ) setSearchQuery(paramQ);
    }, [paramQ]);

    useEffect(() => {
        // A business deep-link ("?id=...") has its own fly-to (below, once the business is
        // fetched) — getting the visitor's GPS fix here must not re-center the camera on top
        // of it, or whichever resolves second wins the race and the business view gets undone.
        const hasParams = !!((paramLat && paramLng) || paramId);
        if (paramLat && paramLng) {
            const lat = parseFloat(paramLat!);
            const lng = parseFloat(paramLng!);
            setMapInitialCenter({ lat, lng });
        } else {
            // Don't block map load on GPS: start from last known location (or Delhi) right away
            let start = { lat: 28.6139, lng: 77.209 };
            try {
                const cached = JSON.parse(localStorage.getItem("dbi_map_last_loc") || "null");
                if (cached && typeof cached.lat === "number" && typeof cached.lng === "number") start = cached;
            } catch {}
            setMapInitialCenter(start);
        }

        if (navigator.geolocation) {
            setLocating(true);
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    canonicalLocRef.current = loc;
                    lastLocationRef.current = loc;
                    gpsReadyRef.current = true;
                    setUserLocation(loc);
                    setLocating(false);
                    try {
                        localStorage.setItem("dbi_map_last_loc", JSON.stringify(loc));
                    } catch {}

                    if (!hasParams) {
                        if (mapRef.current) {
                            mapRef.current.flyTo({ center: [loc.lng, loc.lat], zoom: 14.2, pitch: 52, duration: 1500, essential: true });
                        } else {
                            setMapInitialCenter(loc);
                        }
                    }
                },
                () => {
                    if (!hasParams) {
                        const delhi = { lat: 28.6139, lng: 77.209 };
                        setUserLocation((prev) => prev || delhi);
                    }
                    setLocating(false);
                },
                { enableHighAccuracy: false, timeout: 5000, maximumAge: 10000 }
            );

            const watchId = navigator.geolocation.watchPosition(
                (p) => {
                    const loc = { lat: p.coords.latitude, lng: p.coords.longitude };
                    if (lastLocationRef.current && !hasMoved(lastLocationRef.current, loc, 5)) return;

                    canonicalLocRef.current = loc;
                    lastLocationRef.current = loc;
                    gpsReadyRef.current = true;

                    if (userMarkerRef.current) {
                        userMarkerRef.current.setLngLat([loc.lng, loc.lat]);
                    }
                },
                () => {},
                { enableHighAccuracy: true, maximumAge: 5000 }
            );
            watchIdRef.current = watchId;
        } else {
            if (!paramLat || !paramLng) {
                const delhi = { lat: 28.6139, lng: 77.209 };
                setMapInitialCenter(delhi);
                setUserLocation(delhi);
            }
            setLocating(false);
        }

        if (paramId) {
            const fetchTarget = async () => {
                try {
                    const res = await fetch(`${API}/business/public/${paramId}`);
                    const data = await res.json();
                    if (data.success && data.data?.gpsCoordinates?.lat && data.data?.gpsCoordinates?.lng) {
                        setBusinesses((prev) =>
                            prev.some((b) => b._id === data.data._id) ? prev : [...prev, data.data]
                        );
                    } else if (data.success && data.data) {
                        // No saved GPS pin: find the place from its address with Mappls (same
                        // provider as the rest of the map) so the listing still opens here.
                        const b = data.data;
                        const address = [
                            b.brandName || b.businessName,
                            b.registeredOfficeAddress || b.fullAddress,
                            b.area || b.locality,
                            b.city,
                            b.state,
                            b.pincode,
                        ]
                            .filter(Boolean)
                            .join(", ");
                        const g = await (
                            await fetch(`/api/mappls/geocode?coords=1&address=${encodeURIComponent(address)}`)
                        ).json();
                        if (g?.found && typeof g.lat === "number" && typeof g.lng === "number") {
                            const placed = { ...b, gpsCoordinates: { lat: g.lat, lng: g.lng } };
                            setBusinesses((prev) =>
                                prev.some((x) => x._id === placed._id) ? prev : [...prev, placed]
                            );
                        }
                    }
                } catch (e) {}
            };
            fetchTarget();
        }

        return () => {
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
                watchIdRef.current = null;
            }
        };
    }, [paramLat, paramLng, paramId]);

    // ── PRO MAPBOX STREETS-V12 VIBRANT RENDER ──────────────────────────────────
    useEffect(() => {
        const initial = mapInitialCenter || userLocation;
        if (!initial || !mapContainer.current || mapRef.current) return;

        // The map is created asynchronously (Mappls SDK loads first, Mapbox is the fallback), so everything that
        // used to run right after `new Map()` lives in setupMap(), which runs once the map object exists.
        let cancelled = false;
        let map: any = null;
        let wheelHandler: (() => void) | null = null;
        const container = mapContainer.current;

        const setupMap = (createdMap: any) => {
        map = createdMap;
        mapRef.current = map;

        map.on("load", () => {
            setMapLoaded(true);

            // Mappls' map has no fog (and no "composite" building source, so the 3D buildings below are skipped there too)
            if (typeof map.setFog === "function") {
                map.setFog({
                    color: "rgba(224, 242, 254, 0.7)",
                    "high-color": "rgba(186, 230, 253, 0.9)",
                    "horizon-blend": 0.08,
                    "space-color": "rgb(15, 23, 42)",
                    "star-intensity": 0.15,
                });
            }

            try {
                if (!map.getLayer("3d-buildings") && map.getSource("composite")) {
                    map.addLayer({
                        id: "3d-buildings",
                        source: "composite",
                        "source-layer": "building",
                        filter: ["==", "extrude", "true"],
                        type: "fill-extrusion",
                        minzoom: 14,
                        paint: {
                            "fill-extrusion-color": [
                                "interpolate",
                                ["linear"],
                                ["get", "height"],
                                0,
                                "#e2e8f0",
                                20,
                                "#cbd5e1",
                                50,
                                "#94a3b8",
                                100,
                                "#64748b",
                            ],
                            "fill-extrusion-height": [
                                "interpolate",
                                ["linear"],
                                ["zoom"],
                                14,
                                0,
                                14.05,
                                ["get", "height"],
                            ],
                            "fill-extrusion-base": [
                                "interpolate",
                                ["linear"],
                                ["zoom"],
                                14,
                                0,
                                14.05,
                                ["get", "min_height"],
                            ],
                            "fill-extrusion-opacity": 0.85,
                            "fill-extrusion-vertical-gradient": true,
                        },
                    });
                }
            } catch (layerErr) {}

            routeBeforeLayerRef.current = map.getLayer("3d-buildings") ? "3d-buildings" : undefined;

            const markerLoc = canonicalLocRef.current || initial;
            const userEl = document.createElement("div");
            userEl.innerHTML = `
                <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
                    <div style="position: absolute; inset: 0; border-radius: 50%; background: #2563eb; opacity: 0.28; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
                    <div style="position: absolute; inset: 4px; border-radius: 50%; background: #3b82f6; opacity: 0.35;"></div>
                    <div style="position: absolute; inset: 8px; border-radius: 50%; background: white; border: 3px solid #2563eb; box-shadow: 0 4px 14px rgba(37,99,235,0.6);"></div>
                </div>
            `;
            userMarkerRef.current = new mapboxgl.Marker(userEl)
                .setLngLat([markerLoc.lng, markerLoc.lat])
                .addTo(map);

            // A business deep-link flies to that business once it loads (below) — don't also
            // fly here to the visitor's own position, or this (running on every map mount)
            // can fire after it and silently pull the camera back to "my location".
            if (!paramId) {
                map.flyTo({
                    center: [initial.lng, initial.lat],
                    zoom: 14.2,
                    pitch: 52,
                    duration: 2000,
                    essential: true,
                });
            }
        });

        fetchNearbyBusinesses(initial.lat, initial.lng, category, radius);
        let lastFetchCenter = { lat: initial.lat, lng: initial.lng };

        map.on("moveend", () => {
            const center = map.getCenter();
            if (hasMoved(lastFetchCenter, { lat: center.lat, lng: center.lng }, 25000)) {
                lastFetchCenter = { lat: center.lat, lng: center.lng };
                debouncedFetch(center.lat, center.lng, category, radius);
            }
            if (!canonicalLocRef.current) {
                canonicalLocRef.current = { lat: center.lat, lng: center.lng };
            }
        });

        const handleInteraction = () => {
            if (isProgrammaticMove.current) return;
            if (autoCenteringRef.current) {
                setIsAutoCentering(false);
                autoCenteringRef.current = false;
            }
        };

        map.on("dragstart", handleInteraction);
        map.on("zoomstart", handleInteraction);
        map.on("pitchstart", handleInteraction);
        map.on("rotate", handleInteraction);

        wheelHandler = handleInteraction;
        if (container) {
            container.addEventListener("wheel", handleInteraction, { capture: true, passive: true });
        }
        }; // end setupMap

        createMap(container, { lat: initial.lat, lng: initial.lng, zoom: 13.8, pitch: 52, bearing: -10 }, () => cancelled)
            .then((created) => {
                if (cancelled) {
                    try {
                        created.remove();
                    } catch {}
                    return;
                }
                setupMap(created);
            })
            .catch((err) => {
                if (err instanceof MapCancelled) return;
                console.error("[map] could not start the map:", err);
            });

        return () => {
            cancelled = true;
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            if (routeBadgeMarkerRef.current) {
                routeBadgeMarkerRef.current.remove();
                routeBadgeMarkerRef.current = null;
            }
            if (map) {
                map.remove();
            }
            mapRef.current = null;
            if (container && wheelHandler) {
                container.removeEventListener("wheel", wheelHandler, { capture: true });
            }
        };
    }, [mapInitialCenter !== null || userLocation !== null]);

    useEffect(() => {
        if (!mapRef.current || !userLocation) return;

        if (!userMarkerRef.current && mapLoaded) {
            const userEl = document.createElement("div");
            userEl.innerHTML = `
                <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
                    <div style="position: absolute; inset: 0; border-radius: 50%; background: #2563eb; opacity: 0.28; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
                    <div style="position: absolute; inset: 4px; border-radius: 50%; background: #3b82f6; opacity: 0.35;"></div>
                    <div style="position: absolute; inset: 8px; border-radius: 50%; background: white; border: 3px solid #2563eb; box-shadow: 0 4px 14px rgba(37,99,235,0.6);"></div>
                </div>
            `;
            userMarkerRef.current = new mapboxgl.Marker(userEl)
                .setLngLat([userLocation.lng, userLocation.lat])
                .addTo(mapRef.current);
        } else if (userMarkerRef.current) {
            userMarkerRef.current.setLngLat([userLocation.lng, userLocation.lat]);
            userMarkerRef.current.getElement().style.display = isNavigating ? "none" : "block";
        }
    }, [userLocation, mapLoaded, isNavigating]);

    // Tracks which business id the deep-link ("?id=...") fly-to has already run for.
    // Keyed by id (not a plain boolean) so navigating from one business's "Direction"
    // link to another's within the same mounted map still re-centers the camera instead
    // of leaving it on whichever business was selected first.
    const initialSelectPerformedForId = useRef<string | null>(null);

    // ── ALL BUSINESSES ON THE MAP (clustered layer: fast, nothing is dropped) ─────
    const businessesRef = useRef<Business[]>([]);
    useEffect(() => {
        businessesRef.current = businesses;
    }, [businesses]);

    useEffect(() => {
        const map = mapRef.current;
        if (!map || !mapLoaded) return;

        // one icon + colour per category; the icon is drawn once into a map image
        const CATEGORY_ICONS: { match: string[]; key: string; emoji: string; color: string }[] = [
            { match: ["restaurant", "food", "cafe"], key: "food", emoji: "🍽️", color: "#ea580c" },
            { match: ["nightlife"], key: "night", emoji: "🍸", color: "#7c3aed" },
            { match: ["hotel", "travel", "reservation"], key: "hotel", emoji: "🏨", color: "#0891b2" },
            { match: ["religious"], key: "religion", emoji: "🛕", color: "#d97706" },
            { match: ["shopping", "retail", "shop"], key: "shop", emoji: "🛍️", color: "#db2777" },
            { match: ["real estate"], key: "estate", emoji: "🏢", color: "#475569" },
            { match: ["professional"], key: "pro", emoji: "💼", color: "#1d4ed8" },
            { match: ["event"], key: "event", emoji: "🎉", color: "#c026d3" },
            { match: ["auto"], key: "auto", emoji: "🚗", color: "#dc2626" },
            { match: ["health", "beauty", "hospi"], key: "health", emoji: "💆", color: "#e11d48" },
            { match: ["education", "school", "college"], key: "edu", emoji: "🎓", color: "#ca8a04" },
            { match: ["government", "public"], key: "gov", emoji: "🏛️", color: "#0f766e" },
            { match: ["home", "garden"], key: "home", emoji: "🏡", color: "#16a34a" },
            { match: ["arts", "entertainment", "activities"], key: "arts", emoji: "🎭", color: "#9333ea" },
            { match: ["financial", "bank"], key: "fin", emoji: "🏦", color: "#059669" },
            { match: ["pet"], key: "pet", emoji: "🐾", color: "#b45309" },
            { match: ["media"], key: "media", emoji: "📰", color: "#0369a1" },
            { match: ["software", "tech"], key: "tech", emoji: "💻", color: "#6d28d9" },
            { match: ["local services"], key: "local", emoji: "🛠️", color: "#2563eb" },
        ];
        const DEFAULT_ICON = { key: "default", emoji: "📍", color: "#2563eb" };
        const iconOf = (biz: Business) => {
            if (biz.isPhantom) return { key: "phantom", emoji: "📍", color: "#4f46e5" };
            const c = (biz.businessCategory || "").toLowerCase();
            return CATEGORY_ICONS.find((i) => i.match.some((m) => c.includes(m))) || DEFAULT_ICON;
        };
        // lighten a hex color toward white, used for the pin's gradient highlight
        const lighten = (hex: string, amt = 0.4) => {
            const h = hex.replace("#", "");
            const r = parseInt(h.substring(0, 2), 16);
            const g = parseInt(h.substring(2, 4), 16);
            const b = parseInt(h.substring(4, 6), 16);
            return `rgb(${Math.round(r + (255 - r) * amt)}, ${Math.round(g + (255 - g) * amt)}, ${Math.round(b + (255 - b) * amt)})`;
        };
        const ensureIcon = (i: { key: string; emoji: string; color: string }) => {
            const id = `dbi-ic-${i.key}`;
            if (map.hasImage(id)) return;
            const size = 84;
            const cv = document.createElement("canvas");
            cv.width = cv.height = size;
            const ctx = cv.getContext("2d");
            if (!ctx) return;

            const cx = size / 2;
            const cy = size / 2;
            const radius = size / 2 - 5;

            // soft drop shadow beneath the badge for a bit of elevation
            ctx.save();
            ctx.shadowColor = "rgba(15, 23, 42, 0.4)";
            ctx.shadowBlur = 5;
            ctx.shadowOffsetY = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            const grad = ctx.createLinearGradient(cx, cy - radius, cx, cy + radius);
            grad.addColorStop(0, lighten(i.color, 0.22));
            grad.addColorStop(1, i.color);
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.restore();

            // crisp white ring around the badge for contrast against any basemap
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.lineWidth = 5;
            ctx.strokeStyle = "#ffffff";
            ctx.stroke();

            // the category emoji, centered in the badge
            ctx.font = "32px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(i.emoji, cx, cy + 2);

            map.addImage(id, ctx.getImageData(0, 0, size, size), { pixelRatio: 2 });
        };
        [...CATEGORY_ICONS, DEFAULT_ICON, { key: "phantom", emoji: "📍", color: "#4f46e5" }].forEach(ensureIcon);

        const features = businesses
            .filter((b) => {
                if (!b.gpsCoordinates?.lat || !b.gpsCoordinates?.lng) return false;
                if (paramId && b._id === paramId) return true;
                const matchesSearch =
                    !searchQuery.trim() ||
                    (b.brandName || b.businessName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (b.businessCategory || "").toLowerCase().includes(searchQuery.toLowerCase());
                const isApproved = b.approvalStatus === "approved" || b.isVerified;
                return matchesSearch && (isApproved || b.isPhantom || !b.approvalStatus);
            })
            .map((b) => ({
                type: "Feature" as const,
                geometry: { type: "Point" as const, coordinates: [b.gpsCoordinates!.lng, b.gpsCoordinates!.lat] },
                properties: { id: b._id, name: b.brandName || b.businessName || "", icon: `dbi-ic-${iconOf(b).key}` },
            }));
        const data = { type: "FeatureCollection" as const, features };

        const existing = map.getSource("dbi-businesses") as mapboxgl.GeoJSONSource | undefined;
        if (existing) {
            existing.setData(data as any);
            return;
        }

        // cluster: true is what makes the "dbi-clusters" layer below work; without it every pin is
        // drawn on top of the next one and zoomed-out views turn into an unreadable blob
        map.addSource("dbi-businesses", {
            type: "geojson",
            data: data as any,
            cluster: true,
            clusterRadius: 55,
            clusterMaxZoom: 15,
        });

        map.addLayer({
            id: "dbi-clusters",
            type: "circle",
            source: "dbi-businesses",
            filter: ["has", "point_count"],
            paint: {
                "circle-color": ["step", ["get", "point_count"], "#3b82f6", 10, "#2563eb", 30, "#1d4ed8", 100, "#1e3a8a"],
                "circle-radius": ["step", ["get", "point_count"], 18, 10, 23, 30, 28, 100, 34],
                "circle-stroke-width": 4,
                "circle-stroke-color": "rgba(255,255,255,0.85)",
            },
        });
        map.addLayer({
            id: "dbi-cluster-count",
            type: "symbol",
            source: "dbi-businesses",
            filter: ["has", "point_count"],
            layout: { "text-field": ["get", "point_count_abbreviated"], "text-size": 13, "text-font": fonts().bold },
            paint: { "text-color": "#ffffff" },
        });
        map.addLayer({
            id: "dbi-point",
            type: "symbol",
            source: "dbi-businesses",
            filter: ["!", ["has", "point_count"]],
            layout: {
                "icon-image": ["get", "icon"],
                "icon-size": ["interpolate", ["linear"], ["zoom"], 4, 0.45, 9, 0.65, 12, 0.85, 15, 1.05],
                "icon-allow-overlap": true,
                "icon-ignore-placement": true,
            },
        });
        map.addLayer({
            id: "dbi-point-label",
            type: "symbol",
            source: "dbi-businesses",
            minzoom: 14.5,
            filter: ["!", ["has", "point_count"]],
            layout: {
                "text-field": ["get", "name"],
                "text-size": 12,
                "text-offset": [0, 1.4],
                "text-anchor": "top",
                "text-font": fonts().medium,
                "text-optional": true,
            },
            paint: { "text-color": "#0f172a", "text-halo-color": "#ffffff", "text-halo-width": 1.6 },
        });

        // click a cluster: zoom in; click a pin: open the business
        map.on("click", "dbi-clusters", (e: any) => {
            const f = map.queryRenderedFeatures(e.point, { layers: ["dbi-clusters"] })[0];
            const clusterId = f?.properties?.cluster_id;
            const src = map.getSource("dbi-businesses") as mapboxgl.GeoJSONSource;
            if (clusterId == null || !src) return;
            src.getClusterExpansionZoom(clusterId, (err: any, zoom: any) => {
                if (err || zoom == null) return;
                map.easeTo({ center: (f.geometry as any).coordinates, zoom: zoom + 0.5, duration: 600 });
            });
        });
        map.on("click", "dbi-point", (e: any) => {
            const id = e.features?.[0]?.properties?.id;
            const biz = businessesRef.current.find((b) => b._id === id);
            if (!biz || !biz.gpsCoordinates) return;
            setSelectedBusiness(biz);
            map.flyTo({
                center: [biz.gpsCoordinates.lng, biz.gpsCoordinates.lat],
                zoom: 17.5,
                pitch: 58,
                duration: 1200,
                essential: true,
            });
        });
        ["dbi-clusters", "dbi-point"].forEach((layer) => {
            map.on("mouseenter", layer, () => {
                map.getCanvas().style.cursor = "pointer";
            });
            map.on("mouseleave", layer, () => {
                map.getCanvas().style.cursor = "";
            });
        });
    }, [businesses, mapLoaded, searchQuery, paramId]);

    // ── VIBRANT COLORFUL BUSINESS MARKERS (old per-business DOM markers, disabled) ──
    useEffect(() => {
        if (!mapLoaded) return;

        markersRef.current.forEach((m) => m.remove());
        markersRef.current = [];
        // All listings are drawn by the clustered map layer below (fast with hundreds of pins)
        if (USE_CLUSTER_LAYER) return;

        const filtered = businesses.filter((b) => {
            if (paramId && b._id === paramId) return true;

            const matchesSearch =
                !searchQuery.trim() ||
                (b.brandName || b.businessName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                (b.businessCategory || "").toLowerCase().includes(searchQuery.toLowerCase());

            const isApproved = b.approvalStatus === "approved" || b.isVerified;
            return matchesSearch && (isApproved || b.isPhantom || !b.approvalStatus);
        });

        filtered.forEach((biz) => {
            if (!biz.gpsCoordinates?.lat || !biz.gpsCoordinates?.lng) return;

            const c = (biz.businessCategory || "").toLowerCase();
            let color = "#2563eb";
            let symbol = "📍";

            if (c.includes("food") || c.includes("rest") || c.includes("cafe")) {
                color = "#ea580c";
                symbol = "🍔";
            } else if (c.includes("health") || c.includes("hospi")) {
                color = "#dc2626";
                symbol = "🏥";
            } else if (c.includes("shop") || c.includes("retail")) {
                color = "#db2777";
                symbol = "🛒";
            } else if (c.includes("tech") || c.includes("it") || c.includes("software")) {
                color = "#7c3aed";
                symbol = "💻";
            } else if (c.includes("edu") || c.includes("school") || c.includes("college")) {
                color = "#d97706";
                symbol = "🎓";
            }

            if (biz.isPhantom) {
                color = "#4f46e5";
                symbol = "🏗️";
            }

            const el = document.createElement("div");
            el.style.cssText =
                "width: 70px; height: 70px; display: flex; align-items: center; justify-content: center; cursor: pointer; position: relative;";

            el.innerHTML = `
                <div class="dbi-glass-pin" style="
                    position: relative; z-index: 2;
                    width: ${biz.isPhantom ? "58px" : "50px"}; 
                    height: ${biz.isPhantom ? "58px" : "50px"}; 
                    border-radius: 50%;
                    background: white; 
                    border: 3px solid ${color};
                    display: flex; align-items: center; justify-content: center;
                    font-size: ${biz.isPhantom ? "28px" : "24px"}; 
                    box-shadow: 0 10px 22px rgba(0,0,0,0.18), 0 0 0 4px rgba(255,255,255,0.7);
                    transition: transform 0.22s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                ">
                    <span>${symbol}</span>
                    ${
                        biz.isPhantom
                            ? '<div style="position:absolute;bottom:-9px;background:#4f46e5;color:white;font-size:8px;font-weight:900;padding:2px 5px;border-radius:5px;letter-spacing:0.5px;">COMING SOON</div>'
                            : ""
                    }
                </div>
            `;

            const pinCard = el.querySelector(".dbi-glass-pin") as HTMLElement;
            let labelPopup: mapboxgl.Popup | null = null;

            el.addEventListener("mouseenter", () => {
                if (pinCard) pinCard.style.transform = "scale(1.22) translateY(-6px)";
                labelPopup = new mapboxgl.Popup({
                    closeButton: false,
                    closeOnClick: false,
                    offset: [0, -28],
                    className: "business-label-popup",
                })
                    .setLngLat([biz.gpsCoordinates.lng, biz.gpsCoordinates.lat])
                    .setHTML(
                        `<div style="background: white; color: #0f172a; padding: 6px 12px; border-radius: 10px; border: 1.5px solid ${color}; box-shadow: 0 8px 24px rgba(0,0,0,0.14); font-size: 13px; font-weight: 800; white-space: nowrap;">${
                            biz.brandName || biz.businessName
                        }</div>`
                    )
                    .addTo(mapRef.current!);
            });

            el.addEventListener("mouseleave", () => {
                if (pinCard) pinCard.style.transform = "scale(1) translateY(0)";
                if (labelPopup) {
                    labelPopup.remove();
                    labelPopup = null;
                }
            });

            el.addEventListener("click", () => {
                setSelectedBusiness(biz);
                mapRef.current?.flyTo({
                    center: [biz.gpsCoordinates.lng, biz.gpsCoordinates.lat],
                    zoom: 17.5,
                    pitch: 58,
                    duration: 1200,
                    essential: true,
                });
            });

            const marker = new mapboxgl.Marker({ element: el, anchor: "center" })
                .setLngLat([biz.gpsCoordinates.lng, biz.gpsCoordinates.lat])
                .addTo(mapRef.current!);
            markersRef.current.push(marker);
        });
    }, [businesses, mapLoaded, searchQuery, paramId]);

    // ── SEARCH ENRICHMENT WITH ACCURATE STATS ─────────────────────────────────
    useEffect(() => {
        if (searchQuery.trim().length === 0) {
            setSearchResults([]);
            setSearching(false);
            return;
        }

        setSearching(true);
        let cancelled = false;

        // businesses within 3 km of the place the visitor typed (empty when the text is not a place)
        const findBusinessesAroundPlace = async (
            term: string,
            near: { lat: number; lng: number } | null
        ): Promise<any[]> => {
            if (term.trim().length < 3) return [];
            try {
                const hit = await geocodeToCoords(term.trim(), 0.6);
                if (!hit) return [];
                const { lat, lng } = hit;
                const r = await (
                    await fetch(`${API}/business/nearby?lat=${lat}&lng=${lng}&radius=3000`)
                ).json();
                return r?.success && Array.isArray(r.data) ? r.data : [];
            } catch {
                return [];
            }
        };
        const fetchSearchResults = async () => {
            setLoading(true);
            try {
                // same origin the "Show route" button uses: the user's own location
                const mapCenter = mapRef.current?.getCenter();
                const searchLoc =
                    canonicalLocRef.current ||
                    lastLocationRef.current ||
                    (mapCenter ? { lat: mapCenter.lat, lng: mapCenter.lng } : null);

                // limit: the dropdown only shows a short list, so don't download every match
                let url = `${API}/business/search?q=${encodeURIComponent(searchQuery)}&limit=25`;
                // radius is in km: the API default (50 km) returned nothing for anyone searching from
                // outside the city the listings are in, so ask for everything, nearest first
                if (searchLoc) url += `&lat=${searchLoc.lat}&lng=${searchLoc.lng}&radius=20000`;

                const res = await fetch(url);
                const data = await res.json();

                if (data.success && data.data) {
                    let results = data.data;

                    // A place name ("Nehru Place", "Saket") is a location, not part of a business name
                    // or address. Find the place on the map and add the businesses standing around it.
                    const aroundPlace = await findBusinessesAroundPlace(searchQuery, searchLoc);
                    if (aroundPlace.length) {
                        const have = new Set(results.map((b: any) => b._id));
                        results = [...results, ...aroundPlace.filter((b: any) => !have.has(b._id))];
                    }

                    if (searchLoc) {
                        results = results.map((b: any) => {
                            if (!b.gpsCoordinates?.lat || !b.gpsCoordinates?.lng) return b;
                            const stats = calculateAccurateDriveStats(
                                searchLoc.lat,
                                searchLoc.lng,
                                b.gpsCoordinates.lat,
                                b.gpsCoordinates.lng
                            );
                            return {
                                ...b,
                                distanceKm: stats.distanceKm,
                                durationMins: stats.durationMins,
                            };
                        });
                        results.sort((a: any, b: any) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
                    }

                    const filteredResults = results.filter((b: any) => {
                        return b.approvalStatus === "approved" || b.isVerified || b.isPhantom;
                    });
                    const shown = filteredResults.slice(0, 25);
                    setSearchResults(shown);

                    // swap the estimate for the real road distance/time (same source as the route card)
                    if (searchLoc) {
                        const origin = `${searchLoc.lat.toFixed(4)},${searchLoc.lng.toFixed(4)}`;
                        const exact = new Map<string, { distanceKm: number; durationMins: number }>();
                        // Same source (Mappls distance matrix) as the "km · min from you" chip on the listing
                        // pages, so the time outside the map and inside it match.
                        const withPos = shown
                            .slice(0, 10)
                            .filter((b: any) => b.gpsCoordinates?.lat && b.gpsCoordinates?.lng);
                        const need: any[] = [];
                        withPos.forEach((b: any) => {
                            const key = `${origin}|${b.gpsCoordinates.lat},${b.gpsCoordinates.lng}`;
                            const hit = roadStatsCache.get(key);
                            if (hit) exact.set(b._id, hit);
                            else need.push({ b, key });
                        });
                        if (need.length) {
                            try {
                                const j = await fetch("/api/mappls/distance", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                        origin: { lat: searchLoc.lat, lng: searchLoc.lng },
                                        destinations: need.map(({ b }) => ({
                                            lat: b.gpsCoordinates.lat,
                                            lng: b.gpsCoordinates.lng,
                                        })),
                                    }),
                                }).then((r) => r.json());
                                if (j?.ok) {
                                    need.forEach(({ b, key }, k) => {
                                        const meters = j.distances?.[k];
                                        const secs = j.durations?.[k];
                                        if (typeof meters !== "number" || typeof secs !== "number") return;
                                        const hit = {
                                            distanceKm: meters / 1000,
                                            durationMins: Math.max(1, Math.round(secs / 60)),
                                        };
                                        roadStatsCache.set(key, hit);
                                        exact.set(b._id, hit);
                                    });
                                }
                            } catch {
                                /* keep the estimate */
                            }
                        }
                        if (!cancelled && exact.size) {
                            setSearchResults((prev: any[]) =>
                                prev.map((b) => (exact.has(b._id) ? { ...b, ...exact.get(b._id) } : b))
                            );
                        }
                    }
                }
            } catch (e) {
            } finally {
                setLoading(false);
                if (!cancelled) setSearching(false);
            }
        };

        const timer = setTimeout(fetchSearchResults, 300);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [searchQuery]);

    // ── PLACE SEARCH: country / state / city / area names take the map there ─────
    useEffect(() => {
        const term = searchQuery.trim();
        if (term.length < 3) {
            setPlaceResult(null);
            return;
        }
        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                const g = await (
                    await fetch(`/api/mappls/geocode?coords=1&address=${encodeURIComponent(term)}`)
                ).json();
                if (cancelled) return;
                if (!g?.found || g.lat == null || g.lng == null || g.confidence < 0.6) {
                    setPlaceResult(null);
                    return;
                }
                // geocodeLevel -> the place kinds the rest of this file already understands
                const lvl = String(g.level || "").toLowerCase();
                const type = /state/.test(lvl) ? "region" : /district/.test(lvl) ? "district" : /city|town/.test(lvl) ? "place" : "neighborhood";
                setPlaceResult({
                    name: g.formatted || term,
                    center: [g.lng, g.lat],
                    type,
                });
            } catch {
                if (!cancelled) setPlaceResult(null);
            }
        }, 350);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [searchQuery]);

    const flyToPlace = async () => {
        const map = mapRef.current;
        if (!map || !placeResult) return;
        const place = placeResult;
        rememberSearch(searchQuery);
        setSearchQuery("");
        setSelectedBusiness(null);
        setPlaceResult(null);
        // start the route from the user's live GPS position; only when that is impossible
        // (location off, sea in between, too far) fall back to just showing the place
        const started = await routeToDestination(
            { lat: place.center[1], lng: place.center[0], name: place.name.split(",")[0] },
            [],
            { quiet: true, requireGps: true }
        );
        if (started) return;
        if (!gpsReadyRef.current) {
            alert("Location is OFF. Turn on Location/GPS (and allow it for this site) to start the route from where you are.");
        }
        if (place.bbox) {
            map.fitBounds(place.bbox, { padding: 60, duration: 2000, maxZoom: 15, pitch: 40, essential: true });
        } else {
            map.flyTo({ center: place.center, zoom: 13, pitch: 45, duration: 1800, essential: true });
        }
    };

    useEffect(() => {
        if (paramId && businesses.length > 0 && initialSelectPerformedForId.current !== paramId) {
            const biz = businesses.find((b) => b._id === paramId);
            if (biz) {
                initialSelectPerformedForId.current = paramId;
                setSelectedBusiness(biz);
                mapRef.current?.flyTo({
                    center: [biz.gpsCoordinates.lng, biz.gpsCoordinates.lat],
                    zoom: 17.5,
                    pitch: 58,
                    duration: 1200,
                    essential: true,
                });
            }
        }
    }, [businesses, mapLoaded, paramId]);

    const handleShare = async (biz: Business) => {
        const shareData = {
            title: biz.brandName || biz.businessName,
            text: `Check out ${biz.brandName || biz.businessName} on Pincode Partner!`,
            url: `${window.location.origin}/business/${biz._id}`,
        };
        try {
            if (navigator.share) await navigator.share(shareData);
            else {
                await navigator.clipboard.writeText(shareData.url);
                alert("Link copied!");
            }
        } catch (e) {}
    };

    // Tells the floating AI assistant how high to sit so it stays just above the bottom card
    // (route "total distance / time" card, or the selected business card) instead of covering it.
    const routeCardRef = useRef<HTMLDivElement>(null);
    const bizCardRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const root = document.documentElement;
        const place = () => {
            const el = routeCardRef.current || bizCardRef.current;
            if (!el) {
                root.style.removeProperty("--dbi-bot-lift");
                return;
            }
            const top = el.getBoundingClientRect().top;
            root.style.setProperty("--dbi-bot-lift", `${Math.max(16, window.innerHeight - top + 12)}px`);
        };
        place();
        const settle = setTimeout(place, 600); // after the card's slide-in animation
        window.addEventListener("resize", place);
        const el = routeCardRef.current || bizCardRef.current;
        const ro = el && typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
        if (el && ro) ro.observe(el);
        return () => {
            clearTimeout(settle);
            window.removeEventListener("resize", place);
            ro?.disconnect();
        };
    }, [routeInfo, selectedBusiness, isNavigating]);
    useEffect(() => {
        return () => {
            document.documentElement.style.removeProperty("--dbi-bot-lift");
        };
    }, []);

    const zoomIn = () => {
        mapRef.current?.zoomIn();
    };
    const zoomOut = () => {
        mapRef.current?.zoomOut();
    };

    const toggleVoiceInput = () => {
        if (isListening) {
            if (recognitionRef.current) recognitionRef.current.stop();
            setIsListening(false);
            return;
        }
        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Voice not supported. Try Chrome.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);
        recognition.onresult = async (event: any) => {
            const transcript = event.results[0][0].transcript;
            setSearchQuery(transcript);
            setIsListening(false);
            if (recognitionRef.current) recognitionRef.current.stop();

            try {
                const voiceLoc = canonicalLocRef.current;
                let url = `${API}/business/search?q=${encodeURIComponent(transcript)}`;
                if (voiceLoc) url += `&lat=${voiceLoc.lat}&lng=${voiceLoc.lng}`;
                const res = await fetch(url);
                const data = await res.json();
                if (data.success && data.data && data.data.length > 0) {
                    const topBiz = data.data[0];
                    setSelectedBusiness(topBiz);
                    setBusinesses((prev) =>
                        prev.some((b) => b._id === topBiz._id) ? prev : [...prev, topBiz]
                    );
                    mapRef.current?.flyTo({
                        center: [topBiz.gpsCoordinates.lng, topBiz.gpsCoordinates.lat],
                        zoom: 18,
                        pitch: 58,
                        bearing: -10,
                        duration: 2200,
                        essential: true,
                    });
                }
            } catch (err) {}
        };
        recognitionRef.current = recognition;
        recognition.start();
    };

    // ── VIBRANT GOOGLE-STYLE ROUTE VISUALIZATION ─────────────────────────────────
    const updateRouteVisualization = (
        map: mapboxgl.Map,
        covered: [number, number][],
        remaining: [number, number][],
        trafficArr: string[],
        startIdx: number,
        walkingPaths?: { start?: [number, number][]; end?: [number, number][] }
    ) => {
        const remainingFeatures: any[] = [];
        for (let i = 0; i < remaining.length - 1; i++) {
            const tIdx = startIdx + i;
            const congestion = trafficArr[tIdx] || "low";
            remainingFeatures.push({
                type: "Feature",
                geometry: { type: "LineString", coordinates: [remaining[i], remaining[i + 1]] },
                properties: { congestion },
            });
        }

        const coveredFeatures: any[] =
            covered.length >= 2
                ? [
                      {
                          type: "Feature",
                          geometry: { type: "LineString", coordinates: covered },
                          properties: { congestion: "covered" },
                      },
                  ]
                : [];

        const allFeatures = [...coveredFeatures, ...remainingFeatures];

        const walkingFeatures: any[] = [];
        if (walkingPaths?.start?.length) {
            walkingFeatures.push({
                type: "Feature",
                geometry: { type: "LineString", coordinates: walkingPaths.start },
            });
        }
        if (walkingPaths?.end?.length) {
            walkingFeatures.push({
                type: "Feature",
                geometry: { type: "LineString", coordinates: walkingPaths.end },
            });
        }

        if (map.getSource("route-remaining")) {
            (map.getSource("route-remaining") as mapboxgl.GeoJSONSource).setData({
                type: "FeatureCollection",
                features: remainingFeatures,
            });
        }
        if (map.getSource("route-covered")) {
            (map.getSource("route-covered") as mapboxgl.GeoJSONSource).setData({
                type: "FeatureCollection",
                features: coveredFeatures,
            });
        }
        if (map.getSource("route")) {
            (map.getSource("route") as mapboxgl.GeoJSONSource).setData({
                type: "FeatureCollection",
                features: allFeatures as any,
            });
        }
        if (map.getSource("route-walking")) {
            (map.getSource("route-walking") as mapboxgl.GeoJSONSource).setData({
                type: "FeatureCollection",
                features: walkingFeatures as any,
            });
            return;
        }
        if (map.getSource("route")) return;

        [
            "route-glow",
            "route-line-outer",
            "route-remaining-line",
            "route-particles",
            "route-covered-line",
            "route-walking-line",
        ].forEach((id) => {
            if (map.getLayer(id)) map.removeLayer(id);
        });
        ["route", "route-covered", "route-remaining", "route-walking"].forEach((id) => {
            if (map.getSource(id)) map.removeSource(id);
        });

        map.addSource("route-covered", {
            type: "geojson",
            lineMetrics: true,
            data: { type: "FeatureCollection", features: coveredFeatures as any },
        });
        map.addSource("route-remaining", {
            type: "geojson",
            lineMetrics: true,
            data: { type: "FeatureCollection", features: remainingFeatures as any },
        });
        map.addSource("route", {
            type: "geojson",
            lineMetrics: true,
            data: { type: "FeatureCollection", features: remainingFeatures as any },
        });
        map.addSource("route-walking", {
            type: "geojson",
            data: { type: "FeatureCollection", features: walkingFeatures as any },
        });

        map.addLayer(
            {
                id: "route-walking-line",
                type: "line",
                source: "route-walking",
                layout: { "line-join": "round", "line-cap": "round" },
                paint: {
                    "line-color": "#475569",
                    "line-width": 4,
                    "line-dasharray": [0.5, 2],
                    "line-opacity": 0.85,
                },
            },
            routeBeforeLayerRef.current
        );

        map.addLayer(
            {
                id: "route-covered-line",
                type: "line",
                source: "route-covered",
                layout: { "line-join": "round", "line-cap": "round" },
                paint: {
                    "line-color": "#94a3b8",
                    "line-width": 6,
                    "line-opacity": 0.7,
                },
            },
            routeBeforeLayerRef.current
        );

        map.addLayer(
            {
                id: "route-line-outer",
                type: "line",
                source: "route-remaining",
                layout: { "line-join": "round", "line-cap": "round" },
                paint: {
                    "line-color": [
                        "match",
                        ["get", "congestion"],
                        "severe",
                        "#7f1d1d",
                        "heavy",
                        "#991b1b",
                        "moderate",
                        "#b45309",
                        "#1d4ed8",
                    ],
                    "line-width": 10,
                    "line-opacity": 0.45,
                },
            },
            routeBeforeLayerRef.current
        );

        map.addLayer(
            {
                id: "route-remaining-line",
                type: "line",
                source: "route-remaining",
                layout: { "line-join": "round", "line-cap": "round" },
                paint: {
                    "line-color": [
                        "match",
                        ["get", "congestion"],
                        "severe",
                        "#dc2626",
                        "heavy",
                        "#ef4444",
                        "moderate",
                        "#facc15",
                        "#2563eb",
                    ],
                    "line-width": 7,
                    "line-opacity": 1,
                },
            },
            routeBeforeLayerRef.current
        );

        map.addLayer(
            {
                id: "route-particles",
                type: "line",
                source: "route",
                layout: { "line-join": "round", "line-cap": "round" },
                paint: {
                    "line-color": "#ffffff",
                    "line-width": 2.5,
                    "line-dasharray": [0, 4, 1, 4],
                    "line-opacity": 0.65,
                },
            },
            routeBeforeLayerRef.current
        );
    };

    // ── SHOW ROUTE TRIGGER & FLOATING BADGE ──────────────────────────────────────
    const handleShowRoute = () => {
        if (!selectedBusiness) return;
        return routeToDestination({
            lat: selectedBusiness.gpsCoordinates.lat,
            lng: selectedBusiness.gpsCoordinates.lng,
            name: selectedBusiness.brandName || selectedBusiness.businessName,
        });
    };

    // Draws the route from the user's live GPS position to any destination (a business or a
    // place the visitor named, e.g. coming from the Pincode Partner Bot "I want to go to Mahipalpur").
    const routeToDestination = async (
        dest: { lat: number; lng: number; name: string },
        via: { lat: number; lng: number; name: string }[] = [],
        // quiet: no alerts (caller handles the failure); requireGps: never route from the Delhi fallback
        opts: { quiet?: boolean; requireGps?: boolean } = {}
    ): Promise<boolean> => {
        if (!mapRef.current) return false;
        const say = (msg: string) => {
            if (!opts.quiet) alert(msg);
        };
        const stops = via.slice(0, 5);
        const freshUserLoc = await getFreshLocation();
        if (opts.requireGps && !gpsReadyRef.current) return false;
        activeViaRef.current = stops;
        const distCheck =
            Math.abs(freshUserLoc.lat - dest.lat) + Math.abs(freshUserLoc.lng - dest.lng);

        if (distCheck < 0.0001) {
            say(
                !gpsReadyRef.current
                    ? "Please enable GPS/Location access to get turn-by-turn directions."
                    : "You appear to be at this location already!"
            );
            return false;
        }

        activeDestRef.current = { lat: dest.lat, lng: dest.lng };
        finalDestNameRef.current = dest.name;

        try {
            const originStr = `${freshUserLoc.lat},${freshUserLoc.lng}`;
            const destStr = `${dest.lat},${dest.lng}`;
            const viaStr = stops.length ? `&via=${encodeURIComponent(stops.map((v) => `${v.lat},${v.lng}`).join(';'))}` : "";
            const json = await fetch(`/api/directions?origin=${originStr}&destination=${destStr}${viaStr}`).then(
                (r) => r.json()
            );

            if (!json.routes?.length) {
                if (json.error) say(`Directions Error: ${json.error.message || json.error}`);
                else say("No driving route found for this destination.");
                return false;
            }

            const data = json.routes[0];
            const route: [number, number][] =
                data.polyline?.geoJsonLinestring?.coordinates ||
                decodePolyline(data.polyline?.encodedPolyline || "");

            if (!route || route.length === 0) {
                say("No valid route coordinates received.");
                return false;
            }

            routePolylineRef.current = route;
            lastRerouteTimeRef.current = Date.now();

            const intervals = data.travelAdvisory?.speedReadingIntervals || [];
            const trafficArr = new Array(route.length).fill("low");
            let severeCount = 0,
                moderateCount = 0;

            intervals.forEach((iv: any) => {
                const s = iv.startPolylinePointIndex || 0;
                const e = iv.endPolylinePointIndex || route.length - 1;
                let lvl = "low";
                if (iv.speed === "TRAFFIC_JAM") {
                    lvl = "severe";
                    severeCount += e - s;
                } else if (iv.speed === "SLOW") {
                    lvl = "moderate";
                    moderateCount += e - s;
                }
                for (let j = s; j < e && j < route.length; j++) trafficArr[j] = lvl;
            });

            routeTrafficRef.current = trafficArr;
            const totalPts = Math.max(1, route.length);
            let overallCongestion = "LOW";
            if (severeCount / totalPts > 0.25) overallCongestion = "HEAVY";
            else if (severeCount > 0 || moderateCount / totalPts > 0.3) overallCongestion = "MODERATE";

            const processedSteps = (data.legs?.[0]?.steps || [])
                .map((s: any) => {
                    let inst = s.navigationInstruction?.instructions?.replace(/<[^>]*>?/gm, "") || "";
                    if (
                        inst &&
                        !inst.toLowerCase().includes("destination") &&
                        !inst.toLowerCase().startsWith("head ")
                    )
                        inst = `In 200 meters, ${inst}`;
                    return {
                        lat: s.startLocation?.latLng?.latitude,
                        lng: s.startLocation?.latLng?.longitude,
                        instruction: inst,
                    };
                })
                .filter((s: any) => s.instruction);

            navigationStepsRef.current = processedSteps;
            lastInstructionSpokenRef.current = "";
            routeOriginRef.current = freshUserLoc;
            canonicalLocRef.current = freshUserLoc;
            lastLocationRef.current = freshUserLoc;
            setIsNavigating(false);

            const rawSecs = parseInt(data.duration || "0");
            const durationInMins = Math.max(1, Math.round(rawSecs / 60));
            const distKm = (data.distanceMeters || 0) / 1000;

            setRouteInfo({
                distance: distKm,
                duration: durationInMins,
                businessName: stops.length ? `${dest.name} (via ${stops.map((v) => v.name).join(", ")})` : dest.name,
                trafficCondition: overallCongestion,
            });

            const map = mapRef.current;
            if (!map) return false;

            if (startMarkerRef.current) {
                startMarkerRef.current.remove();
                startMarkerRef.current = null;
            }

            const startCoord = route[0];
            const nextCoord = route[1] || route[0];
            const bearing =
                (Math.atan2(nextCoord[0] - startCoord[0], nextCoord[1] - startCoord[1]) * 180) / Math.PI;

            // Navigation arrow: points the way you travel (rotated with the map heading), with a
            // soft pulse ring under it. A plain dot has no direction, so it was replaced.
            const startEl = document.createElement("div");
            startEl.style.zIndex = "1000";
            startEl.innerHTML = `
                <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; filter: drop-shadow(0 6px 10px rgba(15,23,42,0.35));">
                    <div style="position: absolute; inset: 4px; border-radius: 50%; background: rgba(37,99,235,0.18); border: 1.5px solid rgba(37,99,235,0.35);"></div>
                    <svg width="34" height="34" viewBox="0 0 24 24" style="position: relative;">
                        <path d="M12 2 L20.5 21 L12 16.6 L3.5 21 Z" fill="#2563eb" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
                    </svg>
                </div>
            `;

            startMarkerRef.current = new mapboxgl.Marker({
                element: startEl,
                rotationAlignment: "map",
                pitchAlignment: "map",
                rotation: bearing,
            })
                .setLngLat(startCoord)
                .addTo(map);

            if (routeBadgeMarkerRef.current) {
                routeBadgeMarkerRef.current.remove();
            }
            const midIndex = Math.floor(route.length / 2);
            const midCoord = route[midIndex] || route[0];
            const formattedTimeStr =
                durationInMins >= 60
                    ? `${Math.floor(durationInMins / 60)} hr ${durationInMins % 60} min`
                    : `${durationInMins} min`;

            const badgeEl = document.createElement("div");
            badgeEl.innerHTML = `
                <div style="background: white; border-radius: 20px; padding: 6px 12px; font-weight: 800; font-size: 12px; color: #1e293b; box-shadow: 0 8px 24px rgba(0,0,0,0.18); border: 1.5px solid #e2e8f0; display: flex; align-items: center; gap: 6px; cursor: pointer;">
                    <span style="color: ${overallCongestion === "HEAVY" ? "#dc2626" : overallCongestion === "MODERATE" ? "#eab308" : "#16a34a"}; font-size: 14px;">●</span>
                    <span>${formattedTimeStr}</span>
                    <span style="color: #64748b; font-weight: 600;">(${distKm.toFixed(1)} km)</span>
                </div>
            `;
            routeBadgeMarkerRef.current = new mapboxgl.Marker({ element: badgeEl })
                .setLngLat(midCoord)
                .addTo(map);

            const walkingPaths = {
                start: [[freshUserLoc.lng, freshUserLoc.lat] as [number, number], route[0]],
                end: [
                    route[route.length - 1],
                    [dest.lng, dest.lat] as [number, number],
                ],
            };

            updateRouteVisualization(map, [], route, trafficArr, 0, walkingPaths);

            let step = 0;
            const animate = () => {
                step = (step + 0.2) % 10;
                if (map.getLayer("route-particles")) {
                    map.setPaintProperty("route-particles", "line-dasharray", [0, step, 1, 10 - step]);
                    animationFrameRef.current = requestAnimationFrame(animate);
                }
            };
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            animate();

            const bounds = route.reduce(
                (b: mapboxgl.LngLatBounds, c) => b.extend(c),
                new mapboxgl.LngLatBounds(route[0], route[0])
            );
            map.fitBounds(bounds, {
                padding: { top: 140, bottom: 320, left: 60, right: 60 },
                duration: 2200,
                pitch: 50,
                bearing,
                essential: true,
            });

            setSelectedBusiness(null);
            return true;
        } catch (err) {
            say("Could not fetch route. Please try again.");
            return false;
        }
    };

    // ?dest=<place name> (from the Pincode Partner Bot): find the place, then route to it from the live GPS fix
    const paramDest = searchParams.get("dest");
    const destRoutedRef = useRef<string | null>(null);
    useEffect(() => {
        if (!paramDest || !mapLoaded || destRoutedRef.current === paramDest) return;
        destRoutedRef.current = paramDest;
        (async () => {
            const loc = await getFreshLocation();
            if (!gpsReadyRef.current) {
                alert(
                    "Location is OFF. Please turn on Location/GPS on your device and allow it for this site, then open the route again."
                );
                return;
            }
            try {
                const hit = await geocodeToCoords(paramDest, 0.4);
                if (!hit) {
                    alert(`Couldn't find "${paramDest}" on the map. Try a more specific place name.`);
                    return;
                }
                await routeToDestination({ lat: hit.lat, lng: hit.lng, name: paramDest });
            } catch {
                alert("Could not find that place. Please try again.");
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paramDest, mapLoaded]);

    // ── KEYWORD SEARCH ALONG THE ACTIVE ROUTE ────────────────────────────────────
    // The Pincode Partner Bot asks (window event) "is there a Chinese restaurant on my route?". We sweep the
    // corridor around the drawn route, keep businesses within ROUTE_CORRIDOR_KM that match the
    // keyword, highlight them on the map and hand the list back to the bot.
    const routeHighlightMarkersRef = useRef<mapboxgl.Marker[]>([]);
    const clearRouteHighlights = () => {
        routeHighlightMarkersRef.current.forEach((m) => m.remove());
        routeHighlightMarkersRef.current = [];
    };
    // highlights belong to the route they were found on
    useEffect(() => {
        if (!routeInfo) clearRouteHighlights();
    }, [routeInfo]);

    // The user picked one of the highlighted places (marker card, or "Go here" in the bot):
    // route from their live position to it. Kept in refs so the listener never goes stale.
    const routeResultsRef = useRef<Map<string, any>>(new Map());
    const routeToDestinationRef = useRef(routeToDestination);
    routeToDestinationRef.current = routeToDestination;
    useEffect(() => {
        const onRouteTo = (ev: Event) => {
            const b = routeResultsRef.current.get(String((ev as CustomEvent).detail?.id));
            const g = b?.gpsCoordinates;
            if (!g?.lat || !g?.lng) return;
            clearRouteHighlights();
            setSelectedBusiness(null);
            const stop = { lat: g.lat, lng: g.lng, name: b.brandName || b.businessName };
            const finalDest = activeDestRef.current;
            if (finalDest) {
                // keep the original destination; the picked place becomes a stop before it
                const already = activeViaRef.current;
                routeToDestinationRef.current(
                    { lat: finalDest.lat, lng: finalDest.lng, name: finalDestNameRef.current || "your destination" },
                    [...already, stop]
                );
            } else {
                routeToDestinationRef.current(stop);
            }
        };
        window.addEventListener("dbi-route-to", onRouteTo);
        return () => window.removeEventListener("dbi-route-to", onRouteTo);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const ROUTE_CORRIDOR_KM = 5;
        const SAMPLE_EVERY_KM = 4;
        const MAX_SAMPLES = 14;
        const MAX_HIGHLIGHTS = 40;
        const TYPOS: Record<string, string> = {
            chineese: "chinese", chinease: "chinese", chienese: "chinese", chinies: "chinese",
            resturant: "restaurant", restuarant: "restaurant", restaurent: "restaurant", resturent: "restaurant",
            restaurants: "restaurant", hotels: "hotel", cafes: "cafe", shops: "shop",
        };
        const FILLER = new Set([
            "is", "are", "there", "any", "a", "an", "the", "in", "on", "at", "along", "my", "route", "way",
            "path", "like", "that", "want", "to", "go", "me", "mein", "raste", "rasta", "raaste", "koi",
            "hai", "ho", "kya", "please", "near", "nearby", "show", "find", "dikhao", "batao", "i", "u",
        ]);
        const toRad = (d: number) => (d * Math.PI) / 180;
        // distance (km) from point p to segment a-b
        const distToSegmentKm = (p: [number, number], a: [number, number], b: [number, number]) => {
            const kx = 111.32 * Math.cos(toRad(p[1]));
            const ky = 110.57;
            const ax = (a[0] - p[0]) * kx, ay = (a[1] - p[1]) * ky;
            const bx = (b[0] - p[0]) * kx, by = (b[1] - p[1]) * ky;
            const dx = bx - ax, dy = by - ay;
            const len2 = dx * dx + dy * dy;
            const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
            return Math.hypot(ax + t * dx, ay + t * dy);
        };

        const handler = async (ev: Event) => {
            const detail = (ev as CustomEvent).detail || {};
            detail.handled = true; // set synchronously so the bot knows a map is listening
            const respond: (r: any) => void = detail.respond || (() => {});
            const route = routePolylineRef.current;
            if (!routeInfo || !route || route.length < 2) {
                respond({ status: "no-route" });
                return;
            }
            const tokens = String(detail.query || "")
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g, " ")
                .split(/\s+/)
                .filter((w) => w.length > 1 && !FILLER.has(w))
                .map((w) => TYPOS[w] || (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w));
            if (!tokens.length) {
                respond({ status: "no-keyword" });
                return;
            }

            try {
                // sample points along the route (every ~2.5 km) and fetch businesses around each
                const samples: [number, number][] = [route[0]];
                let acc = 0;
                for (let i = 1; i < route.length; i++) {
                    const [lng1, lat1] = route[i - 1];
                    const [lng2, lat2] = route[i];
                    acc += Math.hypot((lng2 - lng1) * 111.32 * Math.cos(toRad(lat1)), (lat2 - lat1) * 110.57);
                    if (acc >= SAMPLE_EVERY_KM) {
                        samples.push(route[i]);
                        acc = 0;
                    }
                }
                samples.push(route[route.length - 1]);
                const step = Math.max(1, Math.ceil(samples.length / MAX_SAMPLES));
                const picked = samples.filter((_, i) => i % step === 0 || i === samples.length - 1);
                const radiusM = Math.round((SAMPLE_EVERY_KM * step + ROUTE_CORRIDOR_KM) * 1000);

                const seen = new Map<string, any>();
                await Promise.all(
                    picked.map(async ([lng, lat]) => {
                        try {
                            const r = await fetch(`${API}/business/nearby?lat=${lat}&lng=${lng}&radius=${radiusM}`).then((x) =>
                                x.json()
                            );
                            if (r?.success && Array.isArray(r.data)) {
                                r.data.forEach((b: any) => seen.set(String(b._id), b));
                            }
                        } catch {}
                    })
                );

                // keep businesses inside the corridor and remember where along the route they are
                const onRoute: { b: any; offKm: number; idx: number }[] = [];
                seen.forEach((b) => {
                    const g = b.gpsCoordinates;
                    if (!g?.lat || !g?.lng) return;
                    const p: [number, number] = [g.lng, g.lat];
                    let best = Infinity;
                    let bestIdx = 0;
                    for (let i = 1; i < route.length; i++) {
                        const km = distToSegmentKm(p, route[i - 1], route[i]);
                        if (km < best) {
                            best = km;
                            bestIdx = i;
                        }
                    }
                    if (best <= ROUTE_CORRIDOR_KM) onRoute.push({ b, offKm: best, idx: bestIdx });
                });

                const score = (b: any) => {
                    const hay = [b.businessName, b.brandName, b.businessCategory, b.subcategory, b.natureOfBusiness, b.description]
                        .filter(Boolean)
                        .join(" ")
                        .toLowerCase();
                    return tokens.filter((t) => hay.includes(t)).length;
                };
                const scored = onRoute.map((x) => ({ ...x, s: score(x.b) })).filter((x) => x.s > 0);
                const exact = scored.filter((x) => x.s === tokens.length);
                // "chinese restaurant" with no Chinese place: fall back to anything matching part of it
                const chosen = (exact.length ? exact : scored).sort((a, b) => a.idx - b.idx).slice(0, MAX_HIGHLIGHTS);

                clearRouteHighlights();
                routeResultsRef.current = new Map(chosen.map((x) => [String(x.b._id), x.b]));
                const map = mapRef.current;
                if (map) {
                    chosen.forEach((x, i) => {
                        const el = document.createElement("div");
                        el.title = x.b.brandName || x.b.businessName || "";
                        el.style.cssText =
                            "width:34px;height:34px;border-radius:50%;background:#f97316;border:3px solid #fff;" +
                            "box-shadow:0 0 0 6px rgba(249,115,22,.35),0 6px 14px rgba(0,0,0,.35);display:flex;" +
                            "align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:13px;cursor:pointer;";
                        el.textContent = String(i + 1);
                        el.addEventListener("click", () => setSelectedBusiness(x.b));
                        routeHighlightMarkersRef.current.push(
                            new mapboxgl.Marker({ element: el })
                                .setLngLat([x.b.gpsCoordinates.lng, x.b.gpsCoordinates.lat])
                                .addTo(map)
                        );
                    });
                }

                respond({
                    status: "ok",
                    exact: exact.length > 0,
                    scanned: seen.size,
                    results: chosen.map((x) => ({
                        id: String(x.b._id),
                        name: x.b.brandName || x.b.businessName,
                        category: x.b.businessCategory || "",
                        city: x.b.city || "",
                        state: x.b.state || "",
                        address: x.b.fullAddress || x.b.registeredOfficeAddress || "",
                        phone: x.b.primaryContactNumber || "",
                        coverImage: x.b.coverImage || "",
                        verified: !!x.b.aadhaarVerified,
                        routeOffKm: Math.round(x.offKm * 10) / 10,
                    })),
                });
            } catch {
                respond({ status: "error" });
            }
        };

        window.addEventListener("dbi-route-search", handler);
        return () => window.removeEventListener("dbi-route-search", handler);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [routeInfo]);

    return (
        <div className="relative w-full h-[100dvh] bg-[#f8fafc] overflow-hidden font-display">
            <div ref={mapContainer} className="absolute inset-0 w-full h-full" />

            {/* GPS Loading Indicator */}
            <AnimatePresence>
                {locating && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute top-20 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-4 py-2 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-full text-blue-600 text-xs font-bold shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                    >
                        <Loader2 size={14} className="animate-spin" /> Getting your location...
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Active Turn-by-Turn Navigation Header */}
            <AnimatePresence>
                {isNavigating && (
                    <motion.div
                        initial={{ y: -100 }}
                        animate={{ y: 0 }}
                        exit={{ y: -100 }}
                        className="absolute top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-3xl p-3 sm:p-4 rounded-b-3xl flex items-center justify-between shadow-[0_10px_30px_rgba(0,0,0,0.1)] border-b border-slate-200 w-full px-6"
                    >
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className="relative w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                                <NavigationIcon size={18} className="text-blue-600 animate-bounce" />
                            </div>
                            <div>
                                <h2 className="text-slate-900 font-black text-lg sm:text-xl tracking-tight">
                                    NAVIGATING
                                </h2>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                setIsNavigating(false);
                                setIsAutoCentering(true);
                                if (watchIdRef.current !== null) {
                                    navigator.geolocation.clearWatch(watchIdRef.current);
                                    watchIdRef.current = null;
                                }
                                if (startMarkerRef.current) {
                                    startMarkerRef.current.remove();
                                    startMarkerRef.current = null;
                                }
                                if (routeBadgeMarkerRef.current) {
                                    routeBadgeMarkerRef.current.remove();
                                    routeBadgeMarkerRef.current = null;
                                }
                                mapRef.current?.easeTo({ pitch: 45, zoom: 14.5, duration: 1500 });
                            }}
                            className="bg-red-500 text-white font-black py-2 px-4 rounded-full shadow-[0_8px_20px_rgba(239,68,68,0.35)] hover:bg-red-600 active:scale-95 transition-all flex items-center gap-2"
                        >
                            <Octagon size={12} className="fill-white/20" />
                            <span className="text-[10px] sm:text-xs tracking-widest uppercase">EXIT</span>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Top Search Bar & Controls */}
            <AnimatePresence>
                {!routeInfo && !isNavigating && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute top-0 left-0 right-0 z-20 p-3 md:p-6 flex flex-col md:flex-row items-stretch md:items-start gap-3 max-w-7xl mx-auto pointer-events-none"
                    >
                        <div className="flex-1 flex flex-col gap-2 relative pointer-events-auto order-2 md:order-1">
                            <div className="h-12 md:h-14 flex items-center gap-3 bg-white/95 backdrop-blur-3xl border border-slate-200/90 rounded-full pl-4 md:pl-6 pr-2 shadow-[0_10px_28px_rgba(0,0,0,0.1)] transition-all focus-within:bg-white focus-within:border-blue-400">
                                <Search size={18} className="text-blue-600 shrink-0" />
                                <input
                                    type="text"
                                    placeholder={isListening ? "Listening..." : "Search for businesses, shops..."}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onFocus={() => setSearchFocused(true)}
                                    onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            // a state / city / country name (or no listing match) → go to that place
                                            const broad = ["country", "region", "district", "place"].includes(placeResult?.type || "");
                                            if (placeResult && (broad || searchResults.length === 0)) flyToPlace();
                                            else rememberSearch(searchQuery);
                                        }
                                    }}
                                    suppressHydrationWarning
                                    className="bg-transparent border-none outline-none text-slate-800 text-sm md:text-base font-semibold flex-1 min-w-0 placeholder:text-slate-400"
                                />
                                {loading && <Loader2 size={18} className="text-blue-600 animate-spin shrink-0" />}
                                <button
                                    onClick={toggleVoiceInput}
                                    suppressHydrationWarning
                                    aria-label={isListening ? "Stop voice search" : "Start voice search"}
                                    className={`w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-300 pointer-events-auto shrink-0 relative ${
                                        isListening
                                            ? "bg-blue-600 text-white shadow-lg animate-pulse"
                                            : "bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                                    }`}
                                >
                                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                                </button>
                            </div>

                            <AnimatePresence>
                                {searchQuery.trim().length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="absolute top-[60px] md:top-[64px] left-0 right-0 bg-white/95 backdrop-blur-3xl border border-slate-200 rounded-3xl shadow-[0_20px_45px_rgba(0,0,0,0.12)] overflow-hidden max-h-[60vh] overflow-y-auto"
                                    >
                                        <div className="p-3 flex flex-col gap-1.5">
                                            {placeResult && (
                                                <button
                                                    onClick={flyToPlace}
                                                    className="flex items-center gap-3 w-full p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 transition-colors text-left border border-blue-100"
                                                >
                                                    <div className="w-10 h-10 rounded-xl bg-[#2563eb] flex items-center justify-center shrink-0">
                                                        <NavigationIcon size={18} className="text-white" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="text-slate-900 font-bold text-sm truncate">
                                                            Route to {placeResult.name}
                                                        </h4>
                                                        <p className="text-blue-700 text-xs font-semibold capitalize">
                                                            {placeResult.type === "place" ? "city / town" : placeResult.type} · start route from your location
                                                        </p>
                                                    </div>
                                                </button>
                                            )}
                                            {searchResults.length > 0 ? (
                                                searchResults.slice(0, 10).map((biz) => (
                                                    <button
                                                        key={biz._id}
                                                        onClick={() => {
                                                            rememberSearch(biz.brandName || biz.businessName);
                                                            setSelectedBusiness(biz);
                                                            setSearchQuery("");
                                                            if (!businesses.find((b) => b._id === biz._id)) {
                                                                setBusinesses((prev) => [...prev, biz]);
                                                            }
                                                            mapRef.current?.flyTo({
                                                                center: [biz.gpsCoordinates.lng, biz.gpsCoordinates.lat],
                                                                zoom: 17.5,
                                                                pitch: 58,
                                                                duration: 1200,
                                                                essential: true,
                                                            });
                                                        }}
                                                        className="flex items-center gap-3 w-full p-3 rounded-2xl hover:bg-blue-50/90 transition-colors text-left border border-transparent hover:border-blue-100"
                                                    >
                                                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/60 flex items-center justify-center shrink-0">
                                                            <MapPin size={18} className="text-blue-600" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h4 className="text-slate-900 font-bold text-sm truncate">
                                                                {biz.brandName || biz.businessName}
                                                            </h4>
                                                            <p className="text-slate-500 text-xs truncate">
                                                                {biz.registeredOfficeAddress || biz.businessCategory}
                                                            </p>
                                                        </div>
                                                        {(biz.distanceKm != null || biz.durationMins != null) && (
                                                            <span className="flex items-center gap-1.5 text-blue-600 font-black whitespace-nowrap bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-200/60 text-[11px]">
                                                                {biz.distanceKm != null && `${biz.distanceKm.toFixed(1)} KM`}
                                                                {biz.distanceKm != null && biz.durationMins != null && (
                                                                    <span className="opacity-40">•</span>
                                                                )}
                                                                {biz.durationMins != null && (
                                                                    <span>{biz.durationMins} MIN</span>
                                                                )}
                                                            </span>
                                                        )}
                                                    </button>
                                                ))
                                            ) : searching ? (
                                                <div className="p-6 flex items-center justify-center gap-3">
                                                    <Loader2 size={18} className="text-blue-600 animate-spin" />
                                                    <p className="text-slate-600 font-bold text-sm">
                                                        Searching for &ldquo;{searchQuery}&rdquo;…
                                                    </p>
                                                </div>
                                            ) : placeResult ? null : (
                                                <div className="p-6 flex flex-col items-center gap-2">
                                                    <p className="text-slate-700 font-bold text-sm">
                                                        No results for &ldquo;{searchQuery}&rdquo;
                                                    </p>
                                                    <Link
                                                        href="/community/register"
                                                        className="text-blue-600 hover:underline text-xs font-bold"
                                                    >
                                                        Register your business on Pincode Partner →
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Recent searches */}
                            <AnimatePresence>
                                {searchFocused && searchQuery.trim().length === 0 && searchHistory.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        onMouseDown={(e) => e.preventDefault()}
                                        className="absolute top-[60px] md:top-[64px] left-0 right-0 bg-white/95 backdrop-blur-3xl border border-slate-200 rounded-3xl shadow-[0_20px_45px_rgba(0,0,0,0.12)] overflow-hidden max-h-[60vh] overflow-y-auto"
                                    >
                                        <div className="p-3 flex flex-col gap-1">
                                            <div className="flex items-center justify-between px-2 pb-1">
                                                <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">
                                                    Recent searches
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => saveHistory([])}
                                                    className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                                                >
                                                    Clear all
                                                </button>
                                            </div>
                                            {searchHistory.map((term) => (
                                                <div
                                                    key={term}
                                                    className="flex items-center gap-1 rounded-2xl hover:bg-blue-50/90 transition-colors"
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => setSearchQuery(term)}
                                                        className="flex flex-1 min-w-0 items-center gap-3 p-2.5 text-left cursor-pointer"
                                                    >
                                                        <span className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                                                            <Clock size={15} className="text-slate-500" />
                                                        </span>
                                                        <span className="text-slate-800 font-semibold text-sm truncate">
                                                            {term}
                                                        </span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        aria-label={`Remove ${term} from recent searches`}
                                                        onClick={() =>
                                                            saveHistory(searchHistory.filter((h) => h !== term))
                                                        }
                                                        className="w-8 h-8 mr-1 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-white cursor-pointer shrink-0"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="flex items-center justify-between gap-2 pointer-events-auto order-1 md:order-2">
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={zoomIn}
                                    aria-label="Zoom in"
                                    className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/95 backdrop-blur-3xl border border-slate-200 shadow-sm flex items-center justify-center text-slate-800 hover:text-white hover:bg-blue-600 active:scale-95 transition-all font-bold text-xl"
                                >
                                    +
                                </button>
                                <button
                                    onClick={zoomOut}
                                    aria-label="Zoom out"
                                    className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/95 backdrop-blur-3xl border border-slate-200 shadow-sm flex items-center justify-center text-slate-800 hover:text-white hover:bg-blue-600 active:scale-95 transition-all font-bold text-xl"
                                >
                                    −
                                </button>
                            </div>
                            <button
                                onClick={onClose}
                                aria-label="Close map"
                                className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/95 backdrop-blur-3xl border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-white hover:bg-red-500 active:scale-95 transition-all"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style>{`
                .business-label-popup .mapboxgl-popup-content,
                .business-label-popup .mapplsgl-popup-content {
                    background: none !important;
                    box-shadow: none !important;
                    padding: 0 !important;
                    border: none !important;
                }
                .business-label-popup .mapboxgl-popup-tip,
                .business-label-popup .mapplsgl-popup-tip {
                    display: none !important;
                }
            `}</style>

            {/* Business Selected Card */}
            <AnimatePresence>
                {selectedBusiness && (
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 40 }}
                        className="absolute bottom-6 md:bottom-8 left-0 right-0 z-20 px-4 flex justify-center pointer-events-none"
                    >
                        <div ref={bizCardRef} className="relative bg-white/95 backdrop-blur-3xl border border-slate-200 rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.16)] w-full max-w-sm pointer-events-auto overflow-hidden">
                            <button
                                onClick={() => setSelectedBusiness(null)}
                                aria-label="Close"
                                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-white hover:bg-red-500 transition-all"
                            >
                                <X size={14} />
                            </button>

                            <div className="relative flex items-start gap-3.5 mb-4 pr-8">
                                <div className="shrink-0 w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shadow-sm">
                                    <MapPin size={20} strokeWidth={2.2} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-slate-900 font-black text-lg sm:text-xl leading-tight truncate">
                                        {selectedBusiness.brandName || selectedBusiness.businessName}
                                    </h3>
                                    <span className="inline-block mt-1.5 rounded-full px-2.5 py-0.5 bg-blue-50 text-blue-600 text-[9px] md:text-[10px] font-black uppercase tracking-wider">
                                        {selectedBusiness.businessCategory}
                                    </span>
                                </div>
                            </div>

                            {selectedBusiness?.registeredOfficeAddress && (
                                <p className="relative text-slate-600 text-[11px] md:text-xs mb-5 leading-relaxed flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <MapPin size={14} className="text-blue-600 shrink-0 mt-0.5" />
                                    {selectedBusiness.registeredOfficeAddress}
                                </p>
                            )}

                            <div className="relative grid grid-cols-2 gap-2 mb-2">
                                <Link
                                    href={`/business/${selectedBusiness._id}`}
                                    className="flex items-center justify-center gap-2 bg-blue-600 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-[0_10px_20px_rgba(37,99,235,0.25)] hover:bg-blue-700 active:scale-95 transition-all"
                                >
                                    <ExternalLink size={16} /> Details
                                </Link>
                                <button
                                    onClick={() => handleShare(selectedBusiness)}
                                    className="flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-800 font-extrabold text-sm py-3.5 rounded-2xl hover:border-blue-300 hover:text-blue-600 active:scale-95 transition-all"
                                >
                                    <Share2 size={16} /> Share
                                </button>
                            </div>

                            <div className="relative grid grid-cols-2 gap-2">
                                {selectedBusiness?.primaryContactNumber && (
                                    <a
                                        href={`tel:${selectedBusiness.primaryContactNumber}`}
                                        className="flex items-center justify-center gap-2 bg-blue-50 border border-blue-100 text-blue-600 font-bold text-xs py-3 rounded-2xl hover:bg-blue-600 hover:text-white transition-all"
                                    >
                                        <Phone size={14} /> Call
                                    </a>
                                )}
                                <a
                                    href={`https://wa.me/${
                                        selectedBusiness?.officialWhatsAppNumber ||
                                        selectedBusiness?.primaryContactNumber
                                    }`}
                                    target="_blank"
                                    className="flex items-center justify-center gap-2 bg-[#25D366]/10 border border-[#25D366]/25 text-[#128C4B] font-bold text-xs py-3 rounded-2xl hover:bg-[#25D366] hover:text-white transition-all"
                                >
                                    <MessageCircle size={14} /> WhatsApp
                                </a>
                            </div>

                            <button
                                onClick={handleShowRoute}
                                className="relative flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-slate-900 text-white text-[11px] sm:text-xs uppercase font-black tracking-widest mt-4 shadow-lg hover:bg-black active:scale-95 transition-all cursor-pointer"
                            >
                                <NavigationIcon size={14} /> SHOW ROUTE
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── RESPONSIVE NO-OVERLAP PRO ROUTE NAVIGATION CARD ────────────────── */}
            <AnimatePresence>
                {routeInfo && !selectedBusiness && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className="absolute z-30 px-3 sm:px-4 flex justify-center pointer-events-auto w-full left-0 right-0 bottom-4 sm:bottom-8"
                    >
                        <div
                            ref={routeCardRef}
                            className={`relative bg-white/95 backdrop-blur-2xl border ${
                                isNavigating ? "border-blue-400 shadow-[0_20px_50px_rgba(37,99,235,0.22)]" : "border-slate-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.16)]"
                            } rounded-3xl p-4 sm:p-5 w-full max-w-md sm:max-w-xl transition-all duration-300`}
                        >
                            {!isNavigating && (
                                <button
                                    onClick={() => {
                                        setRouteInfo(null);
                                        if (routeBadgeMarkerRef.current) {
                                            routeBadgeMarkerRef.current.remove();
                                            routeBadgeMarkerRef.current = null;
                                        }
                                        if (mapRef.current) {
                                            const map = mapRef.current;
                                            [
                                                "route-line-outer",
                                                "route-remaining-line",
                                                "route-particles",
                                                "route-covered-line",
                                                "route-walking-line",
                                            ].forEach((id) => {
                                                if (map.getLayer(id)) map.removeLayer(id);
                                            });
                                            ["route-covered", "route-remaining", "route", "route-walking"].forEach(
                                                (id) => {
                                                    if (map.getSource(id)) map.removeSource(id);
                                                }
                                            );
                                            if (startMarkerRef.current) {
                                                startMarkerRef.current.remove();
                                                startMarkerRef.current = null;
                                            }
                                            if (animationFrameRef.current)
                                                cancelAnimationFrame(animationFrameRef.current);
                                        }
                                        if (userLocation)
                                            mapRef.current?.flyTo({
                                                center: [userLocation.lng, userLocation.lat],
                                                zoom: 14.5,
                                                pitch: 45,
                                                duration: 1800,
                                            });
                                    }}
                                    className="absolute top-3 right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center z-20 hover:bg-red-500 hover:text-white transition-colors"
                                >
                                    <X size={14} />
                                </button>
                            )}

                            {/* Flexible Adaptive Grid: Stats & Controls Never Clashing */}
                            <div className="flex flex-col gap-3 sm:gap-4 w-full">
                                <div className="flex items-center justify-between gap-2 sm:gap-4 w-full pr-7 sm:pr-8">
                                    {/* Column 1: Time Left */}
                                    <div className="flex flex-col min-w-0">
                                        <div className="flex items-center gap-1.5 mb-0.5">
                                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                            <span className="text-green-600 font-extrabold text-[10px] sm:text-xs tracking-wider uppercase">
                                                {isNavigating ? "LIVE" : "FASTEST"}
                                            </span>
                                        </div>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-slate-900 font-black text-2xl sm:text-3xl md:text-4xl tracking-tight leading-none">
                                                {routeInfo.duration >= 60
                                                    ? `${Math.floor(routeInfo.duration / 60)}h ${Math.round(
                                                          routeInfo.duration % 60
                                                      )}m`
                                                    : `${Math.round(routeInfo.duration)}`}
                                            </span>
                                            {routeInfo.duration < 60 && (
                                                <span className="text-slate-500 text-[10px] sm:text-xs font-bold uppercase">
                                                    MIN
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Column 2: Total Distance */}
                                    <div className="flex flex-col border-l border-slate-200 pl-3 sm:pl-4 min-w-0">
                                        <span className="text-slate-400 font-bold text-[9px] sm:text-[10px] uppercase tracking-wider leading-none mb-1">
                                            TOTAL DISTANCE
                                        </span>
                                        <span className="text-slate-900 font-black text-base sm:text-lg md:text-xl leading-none">
                                            {routeInfo.distance.toFixed(1)}
                                            <span className="text-xs ml-0.5 font-bold text-slate-500">KM</span>
                                        </span>
                                    </div>

                                    {/* Column 3: Estimated Arrival */}
                                    {isNavigating && (
                                        <div className="flex flex-col border-l border-slate-200 pl-3 sm:pl-4 min-w-0">
                                            <span className="text-blue-600/80 font-bold text-[9px] sm:text-[10px] uppercase tracking-wider leading-none mb-1">
                                                ESTIMATED ARRIVAL
                                            </span>
                                            <span className="text-blue-600 font-black text-base sm:text-lg md:text-xl leading-none whitespace-nowrap">
                                                {isMounted &&
                                                    routeInfo &&
                                                    (() => {
                                                        const d = new Date();
                                                        d.setMinutes(d.getMinutes() + routeInfo.duration);
                                                        return d.toLocaleTimeString([], {
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            hour12: true,
                                                        });
                                                    })()}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Controls Row: Start Navigation vs Voice & Recenter */}
                                <div className="w-full pt-2 border-t border-slate-100 flex items-center justify-between gap-2.5">
                                    {!isNavigating ? (
                                        <div className="flex flex-col w-full gap-2">
                                            <button
                                                onClick={() => {
                                                    setIsNavigating(true);
                                                    setIsAutoCentering(true);
                                                    const map = mapRef.current!;
                                                    const navLoc =
                                                        routeOriginRef.current || canonicalLocRef.current;
                                                    if (navLoc) {
                                                        map.flyTo({
                                                            center: [navLoc.lng, navLoc.lat],
                                                            zoom: 18,
                                                            pitch: 52,
                                                            duration: 2000,
                                                        });
                                                    }

                                                    if (navigationStepsRef.current.length > 0) {
                                                        const firstStep = navigationStepsRef.current[0];
                                                        const utterance = new SpeechSynthesisUtterance(
                                                            "Starting navigation. " + firstStep.instruction
                                                        );
                                                        utterance.lang = "en-IN";
                                                        if (!isMutedRef.current)
                                                            window.speechSynthesis.speak(utterance);
                                                        lastInstructionSpokenRef.current = firstStep.instruction;
                                                    }

                                                    if (rerouteTimerRef.current)
                                                        clearInterval(rerouteTimerRef.current);

                                                    const doReroute = async (loc: {
                                                        lat: number;
                                                        lng: number;
                                                    }) => {
                                                        const dest = activeDestRef.current;
                                                        if (!dest || !mapRef.current || isReroutingRef.current)
                                                            return;
                                                        isReroutingRef.current = true;
                                                        lastRerouteTimeRef.current = Date.now();
                                                        try {
                                                            const bName = routeInfo?.businessName || "";
                                                            // a stop within ~150 m counts as reached
                                                            activeViaRef.current = activeViaRef.current.filter(
                                                                (v) =>
                                                                    Math.hypot(
                                                                        (v.lat - loc.lat) * 110.57,
                                                                        (v.lng - loc.lng) * 111.32 * Math.cos((loc.lat * Math.PI) / 180)
                                                                    ) > 0.15
                                                            );
                                                            const viaQ = activeViaRef.current.length
                                                                ? `&via=${encodeURIComponent(
                                                                      activeViaRef.current.map((v) => `${v.lat},${v.lng}`).join(";")
                                                                  )}`
                                                                : "";
                                                            const js = await fetch(
                                                                `/api/directions?origin=${loc.lat},${loc.lng}&destination=${dest.lat},${dest.lng}${viaQ}`
                                                            ).then((r) => r.json());
                                                            if (!js.routes?.length) return;
                                                            const d = js.routes[0];
                                                            const newRoute: [number, number][] =
                                                                d.polyline?.geoJsonLinestring?.coordinates ||
                                                                decodePolyline(d.polyline?.encodedPolyline || "");
                                                            routePolylineRef.current = newRoute;

                                                            const ivs =
                                                                d.travelAdvisory?.speedReadingIntervals || [];
                                                            const ta = new Array(newRoute.length).fill("low");
                                                            ivs.forEach((iv: any) => {
                                                                const s = iv.startPolylinePointIndex || 0;
                                                                const e =
                                                                    iv.endPolylinePointIndex || newRoute.length - 1;
                                                                const lvl =
                                                                    iv.speed === "TRAFFIC_JAM"
                                                                        ? "severe"
                                                                        : iv.speed === "SLOW"
                                                                        ? "moderate"
                                                                        : "low";
                                                                for (
                                                                    let j = s;
                                                                    j < e && j < newRoute.length;
                                                                    j++
                                                                )
                                                                    ta[j] = lvl;
                                                            });
                                                            routeTrafficRef.current = ta;

                                                            const rawSecs = parseInt(d.duration || "0");
                                                            const rerouteDurMins = Math.max(
                                                                1,
                                                                Math.round(rawSecs / 60)
                                                            );

                                                            setRouteInfo({
                                                                distance: (d.distanceMeters || 0) / 1000,
                                                                duration: rerouteDurMins,
                                                                businessName: bName,
                                                                trafficCondition: "NORMAL",
                                                            });

                                                            updateRouteVisualization(
                                                                mapRef.current!,
                                                                [],
                                                                newRoute,
                                                                ta,
                                                                0
                                                            );
                                                        } catch (e) {
                                                        } finally {
                                                            isReroutingRef.current = false;
                                                        }
                                                    };

                                                    if (navigator.geolocation) {
                                                        if (watchIdRef.current !== null)
                                                            navigator.geolocation.clearWatch(watchIdRef.current);
                                                        watchIdRef.current = navigator.geolocation.watchPosition(
                                                            (pos) => {
                                                                const lat = pos.coords.latitude;
                                                                const lng = pos.coords.longitude;
                                                                const heading = pos.coords.heading;
                                                                const newLoc = { lat, lng };

                                                                if (
                                                                    lastLocationRef.current &&
                                                                    !hasMoved(lastLocationRef.current, newLoc, 2)
                                                                )
                                                                    return;

                                                                lastLocationRef.current = newLoc;
                                                                canonicalLocRef.current = newLoc;
                                                                setUserLocation(newLoc);

                                                                const userLngLat: [number, number] = [lng, lat];
                                                                let displayLoc: [number, number] = [lng, lat];
                                                                const poly = routePolylineRef.current;

                                                                if (poly.length >= 2 && mapRef.current) {
                                                                    const {
                                                                        index: snapIdx,
                                                                        distanceM,
                                                                        point,
                                                                    } = snapToPolyline(userLngLat, poly);
                                                                    if (distanceM < 45) {
                                                                        displayLoc = point;
                                                                    }
                                                                    const { covered, remaining } = splitRoute(
                                                                        poly,
                                                                        snapIdx,
                                                                        point
                                                                    );

                                                                    if (routeInfo) {
                                                                        const remainingM = calcPolylineDistance(remaining);
                                                                        const totalM = calcPolylineDistance(poly) || 1;
                                                                        const progressRatio = remainingM / totalM;
                                                                        const newDuration = Math.max(
                                                                            1,
                                                                            Math.round(progressRatio * routeInfo.duration)
                                                                        );
                                                                        setRouteInfo((prev) =>
                                                                            prev
                                                                                ? {
                                                                                      ...prev,
                                                                                      distance: remainingM / 1000,
                                                                                      duration: newDuration,
                                                                                  }
                                                                                : prev
                                                                        );
                                                                    }

                                                                    updateRouteVisualization(
                                                                        mapRef.current,
                                                                        covered,
                                                                        remaining,
                                                                        routeTrafficRef.current,
                                                                        snapIdx
                                                                    );

                                                                    if (
                                                                        distanceM > 45 &&
                                                                        Date.now() - lastRerouteTimeRef.current > 10000 &&
                                                                        !isReroutingRef.current
                                                                    ) {
                                                                        doReroute(newLoc);
                                                                    }
                                                                }

                                                                let mapBearing =
                                                                    mapRef.current?.getBearing() ?? 0;
                                                                if (
                                                                    heading !== null &&
                                                                    heading !== undefined &&
                                                                    !isNaN(heading)
                                                                ) {
                                                                    mapBearing = heading;
                                                                } else if (lastLocationRef.current) {
                                                                    const dLng2 =
                                                                        newLoc.lng - lastLocationRef.current.lng;
                                                                    const dLat2 =
                                                                        newLoc.lat - lastLocationRef.current.lat;
                                                                    if (
                                                                        Math.abs(dLng2) > 0.00001 ||
                                                                        Math.abs(dLat2) > 0.00001
                                                                    ) {
                                                                        mapBearing =
                                                                            (Math.atan2(dLng2, dLat2) * 180) /
                                                                            Math.PI;
                                                                    }
                                                                }

                                                                if (autoCenteringRef.current) {
                                                                    isProgrammaticMove.current = true;
                                                                    mapRef.current?.easeTo({
                                                                        center: displayLoc,
                                                                        bearing: mapBearing,
                                                                        pitch: 52,
                                                                        zoom: 18,
                                                                        padding: { top: 0, bottom: 240, left: 0, right: 0 },
                                                                        duration: 1200,
                                                                        easing: (t: number) => t,
                                                                    });
                                                                    setTimeout(() => {
                                                                        isProgrammaticMove.current = false;
                                                                    }, 1100);
                                                                }

                                                                if (startMarkerRef.current) {
                                                                    startMarkerRef.current.setLngLat(displayLoc);
                                                                    // keep the arrow pointing the way you are heading
                                                                    startMarkerRef.current.setRotation(mapBearing);
                                                                }
                                                            },
                                                            (err) => console.log("Watch error", err),
                                                            {
                                                                enableHighAccuracy: true,
                                                                maximumAge: 0,
                                                                timeout: 15000,
                                                            }
                                                        );
                                                    }
                                                }}
                                                className="bg-blue-600 text-white font-extrabold py-3.5 px-6 rounded-full hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(37,99,235,0.35)] w-full text-xs uppercase tracking-wider cursor-pointer"
                                            >
                                                <NavigationIcon size={14} fill="currentColor" /> START NAVIGATION
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-end gap-2.5 w-full">
                                            {/* Voice Mute / Unmute */}
                                            <button
                                                onClick={() => {
                                                    const nextMuted = !isMuted;
                                                    setIsMuted(nextMuted);
                                                    isMutedRef.current = nextMuted;
                                                    if (nextMuted) {
                                                        window.speechSynthesis.cancel();
                                                    }
                                                }}
                                                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border transition-all flex items-center justify-center shrink-0 ${
                                                    isMuted
                                                        ? "bg-red-50 border-red-200 text-red-500"
                                                        : "bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-600 hover:text-white"
                                                }`}
                                            >
                                                {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
                                            </button>

                                            {/* Re-Center Button */}
                                            <AnimatePresence>
                                                {!isAutoCentering && (
                                                    <motion.button
                                                        initial={{ opacity: 0, scale: 0.95 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.95 }}
                                                        onClick={() => {
                                                            setIsAutoCentering(true);
                                                            const loc = canonicalLocRef.current;
                                                            if (loc && mapRef.current) {
                                                                isProgrammaticMove.current = true;
                                                                mapRef.current.flyTo({
                                                                    center: [loc.lng, loc.lat],
                                                                    zoom: 18,
                                                                    pitch: 52,
                                                                    duration: 1800,
                                                                    essential: true,
                                                                });
                                                                setTimeout(() => {
                                                                    isProgrammaticMove.current = false;
                                                                }, 1400);
                                                            }
                                                        }}
                                                        className="h-10 sm:h-11 px-4 sm:px-6 bg-blue-600 text-white font-extrabold rounded-full hover:bg-blue-700 transition-all flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider shadow-md active:scale-95 whitespace-nowrap"
                                                    >
                                                        <NavigationIcon size={13} fill="currentColor" className="rotate-45" /> RE-CENTER
                                                    </motion.button>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}