import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryClient from "./CategoryClient";
import { SITE_URL, WEBSITE_ID, breadcrumbJsonLd as buildBreadcrumb } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

type Params = Promise<{ name: string }>;

// Server-side guard so `/main-category/<anything>` no longer renders a 200 page
// for a category that doesn't exist (that was a Soft-404 / doorway risk).
// Returns true only when we have a confirmed category list AND the name is not
// in it — a failed/empty list (backend down during a crawl) is treated as
// "unknown", not "missing", so valid pages are never deindexed on a blip.
async function isMissingCategory(categoryName: string): Promise<boolean> {
    try {
        const res = await fetch(
            `${API_URL}/main-categories?sort=createdAt&limit=100`,
            { next: { revalidate: 300 } }
        );
        if (!res.ok) return false;
        const json = await res.json();
        const list: Array<{ name?: string; isActive?: boolean }> =
            json?.success && Array.isArray(json?.data) ? json.data : [];
        if (list.length === 0) return false;
        const target = categoryName.trim().toLowerCase();
        return !list.some(
            (c) => c?.isActive !== false && c?.name?.trim().toLowerCase() === target
        );
    } catch {
        return false;
    }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { name } = await params;
    const categoryName = decodeURIComponent(name);
    if (await isMissingCategory(categoryName)) notFound();

    return {
        title: `${categoryName} Logistics Partners`,
        description: `Explore verified ${categoryName} logistics partners and subcategories on Pincode Partner — India's verified logistics network.`,
        alternates: { canonical: `${SITE_URL}/main-category/${encodeURIComponent(categoryName)}` },
    };
}

export default async function CategoryPage({ params }: { params: Params }) {
    const { name } = await params;
    const categoryName = decodeURIComponent(name);
    if (await isMissingCategory(categoryName)) notFound();
    const subcategories = await fetchPublicData<any[]>(
        `/main-subcategories?mainCategoryName=${encodeURIComponent(categoryName)}&limit=100`
    );
    const url = `${SITE_URL}/main-category/${encodeURIComponent(categoryName)}`;

    const breadcrumbJsonLd = buildBreadcrumb([
        { name: "Home", url: SITE_URL },
        { name: "Categories", url: `${SITE_URL}/explore-categories` },
        { name: categoryName, url },
    ]);

    // This page lists subcategories/businesses within a category — a genuine
    // collection page, so CollectionPage is the accurate schema.org type here
    // (not fabricated content, just correctly describing the page's own structure).
    const collectionPageJsonLd = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `${categoryName} Logistics Partners`,
        url,
        isPartOf: { "@id": WEBSITE_ID },
        about: categoryName,
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageJsonLd) }}
            />
            <CategoryClient initialSubcategories={subcategories} />
        </>
    );
}
