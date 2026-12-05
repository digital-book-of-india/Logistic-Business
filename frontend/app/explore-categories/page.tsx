import type { Metadata } from "next";
import ExploreCategoriesClient from "./ExploreCategoriesClient";
import { curateCategories } from "@/lib/categoryCuration";
import { SITE_URL, WEBSITE_ID, breadcrumbJsonLd as buildBreadcrumb } from "@/lib/schema";

// Re-generate at most once an hour so new categories reach crawlers without a redeploy.
export const revalidate = 3600;

async function getAllCategoryNames(): Promise<string[]> {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/google-categories?limit=10000`, {
            next: { revalidate: 3600 },
        });
        if (!res.ok) return [];
        const json = await res.json();
        const names: string[] = Array.isArray(json?.data)
            ? json.data
                  .filter((c: any) => c && c.isActive !== false && typeof c.name === "string" && c.name.trim())
                  .map((c: any) => c.name.trim())
            : [];
        return curateCategories(names);
    } catch {
        return [];
    }
}

export async function generateMetadata(): Promise<Metadata> {
    const names = await getAllCategoryNames();
    const count = names.length;
    const label = count >= 1000 ? `${Math.floor(count / 1000)},000+` : count > 0 ? `${count}` : "4,000+";
    const sample = names.slice(0, 12).join(", ");
    return {
        title: `Explore ${label} Logistics Categories in India`,
        description:
            // Not a raw A-Z list of category names: that read as auto-generated in search snippets.
            `Browse ${label} logistics categories on Pincode Partner: transporters, courier partners, fleet operators, warehouses, 3PL and more. ` +
            `Find verified logistics partners across India by category, city or pin code.`,
        keywords: [
            "logistics categories India",
            "logistics business directory categories",
            "Pincode Partner categories",
            ...names.slice(0, 60),
        ],
        alternates: { canonical: `${SITE_URL}/explore-categories` },
    };
}

const breadcrumbJsonLd = buildBreadcrumb([
    { name: "Home", url: SITE_URL },
    { name: "Explore Categories", url: `${SITE_URL}/explore-categories` },
]);

export default async function ExploreCategoriesPage() {
    const names = await getAllCategoryNames();

    const collectionPageJsonLd = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Explore Business Categories",
        url: `${SITE_URL}/explore-categories`,
        isPartOf: { "@id": WEBSITE_ID },
        numberOfItems: names.length,
        // Every category name, so the full vocabulary is machine-readable.
        keywords: names.join(", "),
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageJsonLd) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
            />
            {/* Categories are passed in server-side so all links are in the initial HTML for crawlers. */}
            <ExploreCategoriesClient initialCategories={names} />
        </>
    );
}
