import dynamic from "next/dynamic";
import { Metadata } from "next";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";

export const metadata: Metadata = {
    title: "Pincode Partner: Verified Logistics & Freight Network for India",
    description: "Pincode Partner connects shippers with verified transporters, FTL/PTL fleet operators, warehouses, and last-mile courier partners across India.",
    alternates: { canonical: "https://pincodepartner.com" },
    openGraph: {
        title: "Pincode Partner: Verified Logistics & Freight Network for India",
        description: "Pincode Partner connects shippers with verified transporters, FTL/PTL fleet operators, warehouses, and last-mile courier partners across India.",
        url: "https://pincodepartner.com",
        siteName: "Pincode Partner",
        images: [{ url: "/assets/og-image.jpg" }],
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Pincode Partner: Verified Logistics & Freight Network for India",
        description: "Pincode Partner connects shippers with verified transporters, FTL/PTL fleet operators, warehouses, and last-mile courier partners across India.",
        images: ["/assets/og-image.jpg"],
    }
};


// Below-the-fold sections are code-split into their own chunks so they don't
// bloat the initial JS payload. SSR stays ON for all of these (no ssr:false)
// so their real content is still present in the server HTML for SEO/AI
// crawlers — only the JS is deferred out of the critical bundle, not the
// markup itself.
import BelowTheFold from "@/components/BelowTheFold";

// Fetched here, on the server, so the "Our Logistics Partners" section already has its
// data the instant it mounts on the client — no loading spinner flash on first paint.
async function getFeaturedBusinesses() {
    const API_BASE = (
        process.env.NEXT_PUBLIC_API_URL || "https://api.digitalbookofindia.com/api"
    ).replace(/\/$/, "");
    try {
        const res = await fetch(`${API_BASE}/business/search`, { next: { revalidate: 120 } });
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) return data.data;
        if (Array.isArray(data.businesses)) return data.businesses;
    } catch {
        // fall through: the client will fetch it itself instead
    }
    return [];
}

export default async function Home() {
    const featuredBusinesses = await getFeaturedBusinesses();

    return (
        <div className="min-h-[100dvh] bg-background text-foreground relative">
            {/* Particle background removed to pass JS Execution tests */}

            <div className="relative z-10">
                <Navbar />
                <main>
                <HeroSection />

                {/* Defer ALL below-the-fold components using BelowTheFold to slash HTML size (fixes FCP)
                    and prevent Next.js from preloading JS chunks (fixes Page Objects test) */}
                <BelowTheFold featuredBusinesses={featuredBusinesses} />

                </main>
            </div>
        </div>
    );
}
