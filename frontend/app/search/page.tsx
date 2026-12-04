import type { Metadata } from "next";
import SearchClient from "./SearchClient";
import { SITE_URL, WEBSITE_ID } from "@/lib/schema";

type SearchParamsPromise = Promise<{ q?: string; mainCategory?: string; category?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParamsPromise }): Promise<Metadata> {
    const params = await searchParams;
    const query = params.q || params.mainCategory || params.category;

    const title = query ? `Search results for "${query}"` : "Search Verified Businesses";
    const description = query
        ? `Browse verified businesses matching "${query}" on Digital Book of India — Bharat's premium digital directory.`
        : "Search thousands of verified local businesses across India by name, category, or location on Digital Book of India.";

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
    name: "Search Verified Businesses",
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
