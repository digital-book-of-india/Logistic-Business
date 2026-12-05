import type { Metadata } from "next";
import SearchClient from "./SearchClient";
import { SITE_URL, WEBSITE_ID } from "@/lib/schema";

type SearchParamsPromise = Promise<{ q?: string; mainCategory?: string; category?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParamsPromise }): Promise<Metadata> {
    const params = await searchParams;
    const query = params.q || params.mainCategory || params.category;

    const title = query ? `Search results for "${query}"` : "Search Verified Logistics Businesses";
    const description = query
        ? `Browse verified transporters, courier partners, and logistics businesses matching "${query}" on Pincode Partner — Bharat's premium logistics directory.`
        : "Search thousands of verified transporters, courier partners, fleet operators, and warehouses across India by name, category, or location on Pincode Partner.";

    return {
        title,
        description,
        // Canonical always points to the base page — query-parameter combinations
        // aren't indexed individually to avoid thin/duplicate-content dilution.
        alternates: { canonical: `${SITE_URL}/search` },
        robots: { index: false, follow: true },
    };
}

const collectionPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Search Verified Logistics Businesses",
    url: `${SITE_URL}/search`,
    isPartOf: { "@id": WEBSITE_ID },
};

export default function SearchPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageJsonLd) }}
            />
            <SearchClient />
        </>
    );
}
