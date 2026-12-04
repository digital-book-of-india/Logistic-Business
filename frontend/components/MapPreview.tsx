"use client";

import { useEffect, useRef, useState } from "react";
import { createMapplsPreview, MapCancelled } from "@/lib/mapGL";

// Non-interactive Mappls map with a pin, used inside "location" cards that link to the full map.
// The map only starts loading once it scrolls into view. If Mappls can't load (unregistered domain, offline...)
// `fallbackSrc` (a static image) is shown instead.
export default function MapPreview({
    lat,
    lng,
    zoom = 14,
    fallbackSrc,
    className = "",
    alt = "Location map preview",
}: {
    lat: number;
    lng: number;
    zoom?: number;
    fallbackSrc?: string | null;
    className?: string;
    alt?: string;
}) {
    const ref = useRef<HTMLDivElement | null>(null);
    const [visible, setVisible] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (typeof IntersectionObserver === "undefined") {
            setVisible(true);
            return;
        }
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setVisible(true);
                    io.disconnect();
                }
            },
            { rootMargin: "200px" }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (!visible || failed || !ref.current) return;
        let cancelled = false;
        let map: any = null;
        createMapplsPreview(ref.current, { lat, lng, zoom }, () => cancelled)
            .then((m) => {
                if (cancelled) {
                    try {
                        m.remove();
                    } catch {}
                    return;
                }
                map = m;
            })
            .catch((err) => {
                if (err instanceof MapCancelled) return;
                setFailed(true);
            });
        return () => {
            cancelled = true;
            try {
                map?.remove();
            } catch {}
        };
    }, [visible, failed, lat, lng, zoom]);

    if (failed) {
        // eslint-disable-next-line @next/next/no-img-element
        return fallbackSrc ? <img src={fallbackSrc} alt={alt} className={`object-cover ${className}`} /> : <div className={`bg-[#eef3f9] ${className}`} />;
    }

    // pointer-events-none: the whole card is a link, the map must not swallow the click
    return <div ref={ref} role="img" aria-label={alt} className={`pointer-events-none bg-[#eef3f9] ${className}`} />;
}
