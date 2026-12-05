import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import BusinessDetailClient from "./BusinessDetailClient";
import {
    SITE_URL,
    WEBSITE_ID,
    breadcrumbJsonLd as buildBreadcrumb,
    businessPathSegment,
    extractBusinessId,
    stripUnbackedVerified,
    dropUnbackedVerifiedPoints,
    isThinListing,
    localBusinessType,
    openingHoursSpec,
} from "@/lib/schema";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

interface BusinessData {
    _id: string;
    businessName?: string;
    brandName?: string;
    description?: string;
    businessCategory?: string;
    coverImage?: string;
    bannerImage?: string;
    gallery?: string[];
    registeredOfficeAddress?: string;
    fullAddress?: string;
    city?: string;
    state?: string;
    pincode?: string;
    primaryContactNumber?: string;
    officialEmailAddress?: string;
    website?: string;
    gpsCoordinates?: { lat?: number; lng?: number };
    updatedAt?: string;
    isVerified?: boolean;
    businessHours?: Record<string, { isOpen?: boolean; slots?: { open?: string; close?: string }[] }>;
}

// Distinguishes "business genuinely doesn't exist" (404 from the API) from a
// transient failure (network error, timeout, 5xx). Only the former should ever
// noindex the page — treating a momentary backend hiccup the same way was
// causing live, valid business listings to render as "Business Not Found" with
// robots: noindex whenever the API was briefly unreachable during a Googlebot
// crawl or ISR revalidation, silently deindexing real content.
async function getBusiness(id: string): Promise<{ business: BusinessData | null; notFound: boolean }> {
    try {
        const res = await fetch(`${API_URL}/business/public/${id}`, {
            next: { revalidate: 300 },
        });
        if (res.status === 404) return { business: null, notFound: true };
        if (!res.ok) return { business: null, notFound: false };
        const json = await res.json();
        return { business: json?.data || null, notFound: !json?.data };
    } catch {
        // Network error / timeout — unknown state, not a confirmed 404.
        return { business: null, notFound: false };
    }
}

function keywordsOf(business: BusinessData): string[] {
    const raw = (business as unknown as { keywords?: unknown }).keywords;
    const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
    return Array.from(new Set(list.map((k) => String(k).trim()).filter((k) => k && !/seed/i.test(k)))).slice(0, 20);
}

function resolveImageUrl(business: BusinessData): string {
    const path = business.bannerImage || business.coverImage;
    if (!path) return `${SITE_URL}/assets/icon-square-512.png`;
    if (path.startsWith("http")) return path;
    return `${API_URL.replace("/api", "")}/${path}`;
}

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { id: rawParam } = await params;
    const id = extractBusinessId(rawParam);
    const { business, notFound: businessMissing } = await getBusiness(id);

    // Confirmed deleted/invalid listing — return a real HTTP 404 so Google drops
    // it, instead of a 200 "Business Not Found" shell that gets flagged Soft 404.
    if (businessMissing) notFound();

    if (!business) {
        const url = `${SITE_URL}/business/${id}`;
        // API was just unreachable for this request — keep the page indexable
        // (matches the fallback used by /details and /upcoming) so a transient
        // backend blip during a crawl never deindexes a real listing.
        return {
            title: "Business Listing",
            description:
                "Verified logistics business listing on Pincode Partner — Bharat's premium logistics directory.",
            alternates: { canonical: url },
        };
    }

    const name = business.brandName || business.businessName || "Business Listing";
    const rawDescription =
        (business.description && stripUnbackedVerified(business.description, business.isVerified)) ||
        `${name} on Pincode Partner — logistics business listing with contact details, location and services${business.city ? ` in ${business.city}` : ""}.`;
    const description = rawDescription.length > 160 ? `${rawDescription.slice(0, 157)}...` : rawDescription;
    const image = resolveImageUrl(business);
    const url = `${SITE_URL}/business/${businessPathSegment(id, name)}`;

    return {
        title: name,
        description,
        keywords: keywordsOf(business),
        alternates: { canonical: url },
        // Template-only listings (no description, no image) are noindexed until the owner adds real content.
        robots: isThinListing(business) ? { index: false, follow: true } : { index: true, follow: true },
        openGraph: {
            title: name,
            description,
            url,
            siteName: "Pincode Partner",
            images: [{ url: image, width: 1200, height: 630, alt: name }],
            type: "website",
        },
        twitter: {
            card: "summary_large_image",
            title: name,
            description,
            images: [image],
        },
    };
}

function buildJsonLd(business: BusinessData, id: string) {
    const name = business.brandName || business.businessName || "Business Listing";
    const url = `${SITE_URL}/business/${businessPathSegment(id, name)}`;
    const image = resolveImageUrl(business);

    const hours = openingHoursSpec(business.businessHours);

    const jsonLd: Record<string, unknown> = {
        "@context": "https://schema.org",
        "@type": localBusinessType(business.businessCategory),
        "@id": `${url}#business`,
        name,
        url,
        image,
        // The listing is part of the Pincode Partner website. (Do NOT set `brand` to the Pincode Partner
        // Organization: that would say the business itself is branded "Pincode Partner".)
        isPartOf: { "@id": WEBSITE_ID },
        ...(hours.length ? { openingHoursSpecification: hours } : {}),
        ...(business.description
            ? { description: stripUnbackedVerified(business.description, business.isVerified) }
            : {}),
        ...(keywordsOf(business).length ? { keywords: keywordsOf(business).join(", ") } : {}),
        ...(business.primaryContactNumber ? { telephone: business.primaryContactNumber } : {}),
        ...(business.website ? { sameAs: [business.website] } : {}),
    };

    const address = business.registeredOfficeAddress || business.fullAddress;
    if (address || business.city || business.state || business.pincode) {
        jsonLd.address = {
            "@type": "PostalAddress",
            ...(address ? { streetAddress: address } : {}),
            ...(business.city ? { addressLocality: business.city } : {}),
            ...(business.state ? { addressRegion: business.state } : {}),
            ...(business.pincode ? { postalCode: business.pincode } : {}),
            addressCountry: "IN",
        };
    }

    if (business.gpsCoordinates?.lat && business.gpsCoordinates?.lng) {
        jsonLd.geo = {
            "@type": "GeoCoordinates",
            latitude: business.gpsCoordinates.lat,
            longitude: business.gpsCoordinates.lng,
        };
    }

    return jsonLd;
}

export default async function BusinessDetailPage({ params }: { params: Params }) {
    const { id: rawParam } = await params;
    const id = extractBusinessId(rawParam);
    const { business, notFound: businessMissing } = await getBusiness(id);
    if (businessMissing) notFound();
    const jsonLd = business ? buildJsonLd(business, id) : null;
    const name = business ? (business.brandName || business.businessName || "Business Listing") : "";
    // What is sent to the client component is cleaned of unbacked "verified" template text too
    // (the data is serialised into the HTML, so it must not carry the claim either).
    const clientBusiness = business
        ? {
              ...business,
              ...(business.description
                  ? { description: stripUnbackedVerified(business.description, business.isVerified) }
                  : {}),
              ...((business as { whyChooseUs?: string }).whyChooseUs
                  ? {
                        whyChooseUs: dropUnbackedVerifiedPoints(
                            ((business as { whyChooseUs?: string }).whyChooseUs as string)
                                .split("\n")
                                .map((l) => l.replace(/^\s*[✓✔•*-]+\s*/, "").trim())
                                .filter(Boolean),
                            business.isVerified
                        ).join("\n"),
                    }
                  : {}),
          }
        : null;
    // Old /business/<id> links (and stale slugs) 301 to the one canonical slug URL.
    // Only when the business was really loaded, so an API blip never causes a redirect.
    if (business) {
        const canonicalSegment = businessPathSegment(id, name);
        if (rawParam !== canonicalSegment) permanentRedirect(`/business/${canonicalSegment}`);
    }
    const breadcrumbJsonLd = business
        ? buildBreadcrumb([
              { name: "Home", url: SITE_URL },
              { name: "Business", url: `${SITE_URL}/business` },
              { name, url: `${SITE_URL}/business/${businessPathSegment(id, name)}` },
          ])
        : null;

    return (
        <>
            {jsonLd && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
            )}
            {breadcrumbJsonLd && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
                />
            )}
            <BusinessDetailClient initialBusiness={clientBusiness} />
        </>
    );
}
