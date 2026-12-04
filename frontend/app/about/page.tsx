import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AboutLanding from "./AboutLanding";
import { SITE_URL, ORG_ID, WEBSITE_ID } from "@/lib/schema";

const DESCRIPTION =
    "Digital Book of India Logistics is a unified directory where shippers, transporters, packers & movers, warehouses, and fleet operators come together on one trusted platform.";

export const metadata: Metadata = {
    title: "What is Digital Book of India Logistics?",
    description: DESCRIPTION,
    alternates: { canonical: `${SITE_URL}/about` },
    robots: { index: true, follow: true },
    openGraph: {
        title: "What is Digital Book of India Logistics?",
        description: DESCRIPTION,
        url: `${SITE_URL}/about`,
        siteName: "Digital Book of India Logistics",
        images: [{ url: `${SITE_URL}/about-assets/ai-hero-map.webp` }],
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "What is Digital Book of India Logistics?",
        description: DESCRIPTION,
        images: [`${SITE_URL}/about-assets/ai-hero-map.webp`],
    },
};

const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${SITE_URL}/about#webpage`,
    url: `${SITE_URL}/about`,
    name: "What is Digital Book of India Logistics?",
    description: DESCRIPTION,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
};

export default function AboutPage() {
    return (
        <>
            {/* Manrope is the font the About design uses */}
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link
                rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap"
                precedence="default"
            />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }} />
            <Navbar />
            <AboutLanding />
            <Footer />
        </>
    );
}
