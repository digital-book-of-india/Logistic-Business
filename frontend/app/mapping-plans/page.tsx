import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MappingPlans from "@/components/MappingPlans";
import ErpQuoteSection from "@/components/ErpQuoteSection";

import CursorGlow from "@/components/CursorGlow";
import { SITE_URL, organizationRef } from "@/lib/schema";
import { PLAN_FAMILIES } from "@/lib/plans";

export const metadata: Metadata = {
    title: "Mapping Plans",
    description:
        "Pincode Partner mapping plans for transporters, courier partners, fleet operators, warehouses and other logistics businesses — IMEs, Micro, Small, Medium and Utility tiers, monthly or yearly. Pick the plan that fits your annual turnover and get a verified listing.",
    alternates: { canonical: `${SITE_URL}/mapping-plans` },
};

// Describes Pincode Partner's actual listing/verification service and lists the real plans with their prices (excluding GST).
const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Business Listing & Verification",
    name: "Pincode Partner Business Mapping Plans",
    provider: organizationRef,
    areaServed: "IN",
    url: `${SITE_URL}/mapping-plans`,
    hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Mapping Plans",
        itemListElement: PLAN_FAMILIES.flatMap((p) =>
            (["monthly", "yearly"] as const).map((cycle) => ({
                "@type": "Offer",
                url: `${SITE_URL}/mapping-plans`,
                name: `${p.title} (${cycle === "yearly" ? "Yearly" : "Monthly"})`,
                price: p[cycle],
                priceCurrency: "INR",
            }))
        ),
    },
};

export default function MappingPlansPage() {
    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
            />
            <CursorGlow />
            <Navbar />

            <main className="pt-16">
                <MappingPlans />
                <ErpQuoteSection />
            </main>

            <Footer />
        </div>
    );
}
