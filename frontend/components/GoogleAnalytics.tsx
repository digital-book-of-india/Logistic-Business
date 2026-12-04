"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
        dataLayer?: unknown[];
    }
}

// Sends a GA4 page_view on every App Router navigation (initial config call
// has send_page_view disabled so this is the single source of truth — see layout.tsx).
export default function GoogleAnalyticsPageviews() {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    useEffect(() => {
        if (!pathname || typeof window === "undefined" || typeof window.gtag !== "function") return;

        const query = searchParams?.toString();
        const url = query ? `${pathname}?${query}` : pathname;

        window.gtag("event", "page_view", {
            page_path: url,
            page_location: window.location.href,
            page_title: document.title,
        });
    }, [pathname, searchParams]);

    return null;
}
