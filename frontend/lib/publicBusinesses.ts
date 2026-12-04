import { slugify, isThinListing } from "@/lib/schema";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

export interface PublicBusiness {
    _id: string;
    businessName?: string;
    brandName?: string;
    businessCategory?: string;
    description?: string;
    city?: string;
    state?: string;
    isVerified?: boolean;
    primaryContactNumber?: string;
    officialWhatsAppNumber?: string;
    mainCategoryName?: string;
    subcategory?: string[];
    area?: string;
    locality?: string;
    registeredOfficeAddress?: string;
    gpsCoordinates?: { lat?: number; lng?: number };
    businessHours?: any;
    openingTime?: string;
    closingTime?: string;
    subscriptionStatus?: string;
    coverImage?: string;
    bannerImage?: string;
    gallery?: string[];
    updatedAt?: string;
}

// A city page is only worth indexing when it has enough real listings to be useful.
export const MIN_CITY_LISTINGS = 5;

// Server-side list of public businesses (same endpoint the sitemap uses; cached for an hour).
export async function getAllBusinesses(): Promise<PublicBusiness[]> {
    try {
        const res = await fetch(`${API_URL}/business/search`, { next: { revalidate: 3600 } });
        if (!res.ok) return [];
        const json = await res.json();
        const list: PublicBusiness[] = Array.isArray(json?.data) ? json.data : [];
        return list.filter((b) => b?._id);
    } catch {
        return [];
    }
}

export interface CityGroup {
    slug: string;
    name: string;
    state?: string;
    items: PublicBusiness[];
}

// Groups businesses by city. Listings that are template-only (no description and no image)
// are left out, the same rule used for noindex on the listing page.
export function groupByCity(list: PublicBusiness[]): Map<string, CityGroup> {
    const groups = new Map<string, CityGroup>();
    for (const b of list) {
        const city = (b.city || "").trim();
        const slug = slugify(city);
        if (!slug || isThinListing(b)) continue;
        let g = groups.get(slug);
        if (!g) {
            g = { slug, name: city, state: (b.state || "").trim() || undefined, items: [] };
            groups.set(slug, g);
        }
        g.items.push(b);
    }
    return groups;
}
