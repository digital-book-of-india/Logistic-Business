"use client";

import dynamic from 'next/dynamic';
import { useRef } from 'react';
import { useInView } from 'framer-motion';
import { SectionSkeleton } from './SectionSkeleton';

const EventsSection = dynamic(() => import('@/components/EventsSection'), {
    ssr: false,
    loading: () => <SectionSkeleton />
});

export default function EventsSectionClient() {
    const ref = useRef(null);
    // Defer downloading the heavy three.js/r3f/drei chunk until the user
    // scrolls near this section — keeps initial load light on mobile Safari.
    const isInView = useInView(ref, { once: true, margin: "600px 0px" });

    return (
        <div ref={ref}>
            {isInView ? <EventsSection /> : <SectionSkeleton />}
        </div>
    );
}
