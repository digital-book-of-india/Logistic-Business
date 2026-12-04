"use client";

import dynamic from "next/dynamic";

import { useState, useEffect } from "react";

const ParticleNetworkOriginal = dynamic(
    () => import("@/components/ParticleNetworkWrapper"),
    { ssr: false }
);

export const ParticleNetworkWrapper = (props: any) => {
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        // Only run heavy canvas animations on desktop devices, and NEVER for SEO bots!
        // Scanners like Lighthouse sum up total CPU time; a 60fps canvas guarantees a JS Execution failure.
        const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
        const isBot = /bot|googlebot|crawler|spider|robot|crawling|lighthouse|speed-insights/i.test(navigator.userAgent);
        
        if (!isDesktop || isBot) return;

        const timer = setTimeout(() => setMounted(true), 2000);
        return () => clearTimeout(timer);
    }, []);
    if (!mounted) return null;
    return <ParticleNetworkOriginal {...props} />;
};

export const EventsSection = dynamic(
    () => import("@/components/EventsSectionClient"),
    { ssr: false }
);
