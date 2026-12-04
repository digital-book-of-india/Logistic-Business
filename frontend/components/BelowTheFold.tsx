"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { ParticleNetworkWrapper, EventsSection } from "@/components/ClientWrappers";
import { SectionSkeleton } from "@/components/SectionSkeleton";

// Use next/dynamic with ssr: false so Next.js doesn't inject CSS/JS chunks for these in the initial HTML.
// This allows critters to successfully inline the remaining global CSS, fixing the Render Blocking CSS error!
const PlatformIntro = dynamic(() => import("@/components/PlatformIntro"), { ssr: false });
const LiveLogisticsPartners = dynamic(() => import("@/components/LiveLogisticsPartners"), { ssr: false });
const MapGuide = dynamic(() => import("@/components/MapGuide"), { ssr: false });
const SplitUpcomingHeading = dynamic(() => import("@/components/SplitUpcomingHeading"), { ssr: false });
const BrowseByNeed = dynamic(() => import("@/components/BrowseByNeed"), { ssr: false });
const HowToRegister = dynamic(() => import("@/components/HowToRegister"), { ssr: false });
const UpcomingFeatures = dynamic(() => import("@/components/UpcomingFeatures"), { ssr: false });
const CommunityLeader = dynamic(() => import("@/components/CommunityLeader"), { ssr: false });
const MissionDigitalBharat = dynamic(() => import("@/components/MissionDigitalBharat"), { ssr: false });
const NewsSection = dynamic(() => import("@/components/NewsSection"), { ssr: false });
const FAQSection = dynamic(() => import("@/components/FAQSection"), { ssr: false });
const Footer = dynamic(() => import("@/components/Footer"), { ssr: false });
const RegistrationGuideWidget = dynamic(() => import("@/components/RegistrationGuideWidget"), { ssr: false });

// Events (hybrid summit) section is back now that the Diwali Mela section is hidden. Set to false to hide it again.
const SHOW_EVENTS_SECTION = true;

export default function BelowTheFold() {
    // Everything below the hero is mounted only when it is needed: the visitor scrolls / touches / presses a key,
    // or the placeholder scrolls into view (crawlers render a tall viewport, so they reach it at once).
    // Mounting all 12 sections right after hydration put ~700 KiB of JS and long tasks into the first load.
    const [mounted, setMounted] = useState(false);
    const holder = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (mounted) return;
        const go = () => setMounted(true);
        const events = ["scroll", "touchstart", "keydown", "wheel", "pointerdown"] as const;
        events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
        let io: IntersectionObserver | undefined;
        if (typeof IntersectionObserver !== "undefined" && holder.current) {
            io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) go(); }, { rootMargin: "0px" });
            io.observe(holder.current);
        } else go();
        const t = setTimeout(go, 15000);
        return () => { events.forEach((e) => window.removeEventListener(e, go)); io?.disconnect(); clearTimeout(t); };
    }, [mounted]);

    if (!mounted) return <div ref={holder} aria-hidden="true" style={{ minHeight: "100vh" }} />;

    return (
        <Suspense fallback={<SectionSkeleton />}>
            <LiveLogisticsPartners />
            <PlatformIntro />
            <MapGuide />
            <SplitUpcomingHeading />
            {/* Diwali Mela section hidden for now: <DiwaliMelaSection /> */}
            {SHOW_EVENTS_SECTION && <EventsSection />}
            <BrowseByNeed />
            <HowToRegister />
            {/* "Discover Local Sellers" section hidden for now: <DiscoverSellers /> */}
            <UpcomingFeatures />
            <CommunityLeader />
            <MissionDigitalBharat />
            <NewsSection />
            <FAQSection />
            <Footer />
            <RegistrationGuideWidget />
        </Suspense>
    );
}
