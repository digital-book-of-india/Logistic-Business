"use client";
import { useState, useEffect, useRef } from "react";

export default function ClientOnlyRender({ children }: { children: React.ReactNode }) {
    const [shouldRender, setShouldRender] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShouldRender(true);
                    observer.disconnect();
                }
            },
            { rootMargin: "200px" } // Load slightly before it comes into view
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => observer.disconnect();
    }, []);

    if (!shouldRender) {
        return <div ref={ref} style={{ minHeight: '1px' }} />;
    }

    return <>{children}</>;
}
