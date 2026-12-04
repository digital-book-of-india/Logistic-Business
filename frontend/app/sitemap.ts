import type { MetadataRoute } from "next";
import { isThinListing, businessPathSegment } from "@/lib/schema";
import { MIN_CITY_LISTINGS, getAllBusinesses, groupByCity } from "@/lib/publicBusinesses";

const SITE_URL = "https://pincodepartner.com";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
    { path: "/", priority: 1.0, changeFrequency: "daily" },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/accuracy-shield", priority: 0.5, changeFrequency: "monthly" },
    { path: "/business", priority: 0.8, changeFrequency: "daily" },
    { path: "/careers", priority: 0.5, changeFrequency: "monthly" },
    { path: "/erp-logistics", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/booking-awb", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/fleet-trips", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/hub-manifest-drs", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/live-tracking", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/pod-rto", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/billing-gst", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/cod-management", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/eway-bill", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/warehouse-inventory", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/tariff-rates", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/clients-credit", priority: 0.6, changeFrequency: "monthly" },
    { path: "/features/reports-claims", priority: 0.6, changeFrequency: "monthly" },
    { path: "/services/ftl-ptl-truck-booking", priority: 0.6, changeFrequency: "monthly" },
    { path: "/services/warehousing-3pl", priority: 0.6, changeFrequency: "monthly" },
    { path: "/services/courier-express", priority: 0.6, changeFrequency: "monthly" },
    { path: "/services/air-sea-cargo", priority: 0.6, changeFrequency: "monthly" },
    { path: "/services/shipment-tracking", priority: 0.6, changeFrequency: "monthly" },
    { path: "/community", priority: 0.6, changeFrequency: "weekly" },
    { path: "/community-area-head", priority: 0.4, changeFrequency: "monthly" },
    { path: "/community-city-head", priority: 0.4, changeFrequency: "monthly" },
    { path: "/community-india-head", priority: 0.4, changeFrequency: "monthly" },
    { path: "/community-state-head", priority: 0.4, changeFrequency: "monthly" },
    { path: "/community-zone-head", priority: 0.4, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
    { path: "/cookies", priority: 0.3, changeFrequency: "yearly" },
    { path: "/explore-categories", priority: 0.8, changeFrequency: "weekly" },
    { path: "/gdpr", priority: 0.3, changeFrequency: "yearly" },
    { path: "/how-to-register", priority: 0.5, changeFrequency: "monthly" },
    { path: "/join-community", priority: 0.6, changeFrequency: "monthly" },
    { path: "/listing-benefits", priority: 0.6, changeFrequency: "monthly" },
    { path: "/mapping-plans", priority: 0.7, changeFrequency: "monthly" },
    { path: "/nearby-map", priority: 0.7, changeFrequency: "weekly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
    { path: "/review", priority: 0.4, changeFrequency: "monthly" },
    { path: "/safety", priority: 0.5, changeFrequency: "monthly" },
    { path: "/support", priority: 0.5, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
    { path: "/upcoming-board", priority: 0.5, changeFrequency: "weekly" },
    { path: "/why-logistics", priority: 0.6, changeFrequency: "monthly" },
];

// priority / changeFrequency are ignored by Google, and a fake `lastModified` (build time)
// teaches crawlers to ignore the field — so only real per-record dates are emitted.
async function getBusinessRoutes(): Promise<MetadataRoute.Sitemap> {
    try {
        const res = await fetch(`${API_URL}/business/search`, {
            next: { revalidate: 3600 },
        });
        if (!res.ok) return [];
        const json = await res.json();
        const businesses: Array<{
            _id: string;
            businessName?: string;
            brandName?: string;
            updatedAt?: string;
            description?: string;
            coverImage?: string;
            bannerImage?: string;
            gallery?: string[];
        }> = json?.data || [];
        return businesses
            .filter((b) => b?._id)
            // Listings with no description and no image are noindexed on the page itself
            // (see app/business/[id]/page.tsx) — keep them out of the sitemap too.
            .filter((b) => !isThinListing(b))
            .map((b) => ({
                url: `${SITE_URL}/business/${businessPathSegment(b._id, b.brandName || b.businessName)}`,
                ...(b.updatedAt ? { lastModified: new Date(b.updatedAt) } : {}),
            }));
    } catch {
        // Backend unavailable at build time — ship static routes only rather than failing the build.
        return [];
    }
}

// Category hub pages (/main-category/<name>) — the main discovery pages of the directory.
async function getCategoryRoutes(): Promise<MetadataRoute.Sitemap> {
    try {
        const res = await fetch(`${API_URL}/main-categories?sort=createdAt&limit=100`, {
            next: { revalidate: 3600 },
        });
        if (!res.ok) return [];
        const json = await res.json();
        const list: Array<{ name?: string; isActive?: boolean }> =
            json?.success && Array.isArray(json?.data) ? json.data : [];
        return list
            .filter((c) => c?.name && c.isActive !== false)
            .map((c) => ({ url: `${SITE_URL}/main-category/${encodeURIComponent(c.name as string)}` }));
    } catch {
        return [];
    }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
        url: `${SITE_URL}${route.path}`,
    }));

    const businessEntries = await getBusinessRoutes();

    // Services with a standalone page canonicalise there, so only the others are listed.

    const categoryEntries = await getCategoryRoutes();

    // City hub pages — only cities with enough real listings (same rule as the page's noindex).
    const cityEntries: MetadataRoute.Sitemap = Array.from(groupByCity(await getAllBusinesses()).values())
        .filter((g) => g.items.length >= MIN_CITY_LISTINGS)
        .map((g) => ({ url: `${SITE_URL}/city/${g.slug}` }));

    return [...staticEntries, ...categoryEntries, ...cityEntries, ...businessEntries];
}
