import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AboutContent from "./AboutContent";
import { SITE_URL, ORG_ID, WEBSITE_ID } from "@/lib/schema";

const DESCRIPTION =
    "Pincode Partner Logistics is a unified directory where shippers, transporters, packers & movers, warehouses, and fleet operators come together on one trusted platform.";

export const metadata: Metadata = {
    title: "What is Pincode Partner Logistics?",
    description: DESCRIPTION,
    alternates: { canonical: `${SITE_URL}/about` },
    robots: { index: true, follow: true },
    openGraph: {
        title: "What is Pincode Partner Logistics?",
        description: DESCRIPTION,
        url: `${SITE_URL}/about`,
        siteName: "Pincode Partner Logistics",
        images: [{ url: `${SITE_URL}/about-assets/ai-hero-map.webp` }],
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "What is Pincode Partner Logistics?",
        description: DESCRIPTION,
        images: [`${SITE_URL}/about-assets/ai-hero-map.webp`],
    },
};

const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${SITE_URL}/about#webpage`,
    url: `${SITE_URL}/about`,
    name: "What is Pincode Partner Logistics?",
    description: DESCRIPTION,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
};

export default function AboutPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }} />
            <Navbar />
            <AboutContent />
            <Footer />
        </>
    );
}
