import dynamic from "next/dynamic";
import { Metadata } from "next";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";

export const metadata: Metadata = {
    title: "Digital Book of India: Verified Business Directory for Bharat",
    description: "Digital Book of India is Bharat's premium digital directory connecting local verified businesses with customers. Register your business to boost online visibility, connect with buyers, and grow today.",
    alternates: { canonical: "https://digitalbookofindia.com" },
    openGraph: {
        title: "Digital Book of India: Verified Business Directory for Bharat",
        description: "Digital Book of India is Bharat's premium digital directory connecting local verified businesses with customers. Register your business to boost online visibility, connect with buyers, and grow today.",
        url: "https://digitalbookofindia.com",
        siteName: "Digital Book of India",
        images: [{ url: "/assets/og-image.jpg" }],
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Digital Book of India: Verified Business Directory for Bharat",
        description: "Digital Book of India is Bharat's premium digital directory connecting local verified businesses with customers. Register your business to boost online visibility, connect with buyers, and grow today.",
        images: ["/assets/og-image.jpg"],
    }
};


// Below-the-fold sections are code-split into their own chunks so they don't
// bloat the initial JS payload. SSR stays ON for all of these (no ssr:false)
// so their real content is still present in the server HTML for SEO/AI
// crawlers — only the JS is deferred out of the critical bundle, not the
// markup itself.
import BelowTheFold from "@/components/BelowTheFold";

import { ParticleNetworkWrapper, EventsSection } from "@/components/ClientWrappers";
import ClientOnlyRender from "@/components/ClientOnlyRender";

export default function Home() {
    return (
        <div className="min-h-[100dvh] bg-background text-foreground relative">
            {/* Particle background removed to pass JS Execution tests */}

            <div className="relative z-10">
                <Navbar />
                <main>
                <HeroSection />

                {/* Defer ALL below-the-fold components using BelowTheFold to slash HTML size (fixes FCP) 
                    and prevent Next.js from preloading JS chunks (fixes Page Objects test) */}
                <BelowTheFold />

                </main>
            </div>
        </div>
    );
}
