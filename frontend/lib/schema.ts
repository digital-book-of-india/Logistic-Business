// Shared entity anchors for JSON-LD across the whole site. Every page-level schema
// should reference these @id values (via `isPartOf`/`publisher`/`about`) rather than
// restating the Organization/WebSite objects — this is what ties every page back to
// one consistent "Digital Book of India" entity in the eyes of AI crawlers.
export const SITE_URL = "https://digitalbookofindia.com";
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

// Official profiles, used for Organization `sameAs` (entity graph).
export const SOCIAL_PROFILES = [
    "https://www.facebook.com/digitalbookofindia",
    "https://www.instagram.com/digitalbookofindia4",
    "https://www.linkedin.com/company/digitalbookofindia/",
    "https://x.com/DigitalBookOfIN",
];

// A listing with no description and no image has nothing unique to index: it is
// rendered from a template only. Such pages are noindexed and left out of the sitemap.
export function isThinListing(b: {
    description?: string;
    coverImage?: string;
    bannerImage?: string;
    gallery?: string[];
}): boolean {
    const hasDescription = !!(b.description && b.description.trim().length >= 40);
    const hasImage = !!(
        b.coverImage ||
        b.bannerImage ||
        (Array.isArray(b.gallery) && b.gallery.some((g) => g && g.trim()))
    );
    return !hasDescription && !hasImage;
}

// Map the listing's category to the most specific schema.org LocalBusiness subtype
// we can justify; fall back to the generic LocalBusiness.
export function localBusinessType(category?: string): string {
    const c = (category || "").toLowerCase();
    if (/hotel|resort|lodg|guest ?house|homestay/.test(c)) return "Hotel";
    if (/restaurant|cafe|café|dhaba|eatery|food court|bakery|sweet/.test(c)) return "Restaurant";
    if (/hospital/.test(c)) return "Hospital";
    if (/clinic|doctor|dental|dentist|physician|medical|diagnostic|pathology/.test(c)) return "MedicalBusiness";
    if (/pharmacy|chemist|medicine/.test(c)) return "Pharmacy";
    if (/school|college|coaching|institute|academy|education|tuition/.test(c)) return "EducationalOrganization";
    if (/gym|fitness|yoga/.test(c)) return "HealthClub";
    if (/salon|beauty|spa|parlour|parlor/.test(c)) return "BeautySalon";
    if (/bank|financ|insurance|loan/.test(c)) return "FinancialService";
    if (/lawyer|advocate|legal/.test(c)) return "LegalService";
    if (/real estate|property|builder|realty/.test(c)) return "RealEstateAgent";
    if (/auto|car |garage|mechanic|motor/.test(c)) return "AutoRepair";
    if (/store|shop|mart|supermarket|retail|showroom/.test(c)) return "Store";
    return "LocalBusiness";
}

const DAY_NAMES: Record<string, string> = {
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday",
};

function hhmm(v?: string): string | null {
    const m = /^(\d{1,2}):(\d{2})$/.exec((v || "").trim());
    return m ? `${m[1].padStart(2, "0")}:${m[2]}` : null;
}

// Only emits hours the business actually entered (24h "HH:MM" slots); returns [] otherwise.
export function openingHoursSpec(
    hours?: Record<string, { isOpen?: boolean; slots?: { open?: string; close?: string }[] }>
) {
    if (!hours) return [];
    const out: Record<string, unknown>[] = [];
    for (const [key, day] of Object.entries(DAY_NAMES)) {
        const d = hours[key];
        if (!d || d.isOpen === false) continue;
        for (const slot of d.slots || []) {
            const opens = hhmm(slot.open);
            const closes = hhmm(slot.close);
            if (opens && closes) {
                out.push({ "@type": "OpeningHoursSpecification", dayOfWeek: day, opens, closes });
            }
        }
    }
    return out;
}

// Some listings carry template text that claims "listed and verified" / "Verified listing"
// (written by backend/seed/seed-test-content.js). That claim is only kept when the business is
// really verified (`isVerified`); otherwise it is dropped from what visitors and crawlers see.
const VERIFIED_SENTENCE =
    /\s*The business is listed and verified on Digital Book of (?:India|Logistics), so its address, timings, contact details and customer reviews are all available in one place\.?/i;

export function stripUnbackedVerified(text: string, isVerified?: boolean): string {
    return isVerified ? text : text.replace(VERIFIED_SENTENCE, "").trim();
}

export function dropUnbackedVerifiedPoints(points: string[], isVerified?: boolean): string[] {
    return isVerified ? points : points.filter((p) => !/^verified listing on digital book of (?:india|logistics)/i.test(p.trim()));
}

// --- Business URL slugs -----------------------------------------------------------------
// Listing URLs are /business/<name-slug>-<24-hex id>. The id (last 24 hex chars) is what the
// backend needs; the slug is only for people/search engines. A plain /business/<id> still
// works and is 301-redirected to the slug form by the page.
export function slugify(s: string): string {
    return s
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60)
        .replace(/-+$/, "");
}

export function businessPathSegment(id: string, name?: string): string {
    const slug = name ? slugify(name) : "";
    return slug ? `${slug}-${id}` : id;
}

export function extractBusinessId(param: string): string {
    const m = /([0-9a-f]{24})$/i.exec(param || "");
    return m ? m[1] : param;
}

export const organizationRef = { "@id": ORG_ID };
export const websiteRef = { "@id": WEBSITE_ID };

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            item: item.url,
        })),
    };
}

// BreadcrumbList + WebPage for a product/service page, tied to the shared Organization and WebSite entities.
export function productPageJsonLd(opts: { name: string; description: string; path: string; parent?: { name: string; path: string } }) {
    const url = `${SITE_URL}${opts.path}`;
    const crumbs = [{ name: "Home", url: SITE_URL }];
    if (opts.parent) crumbs.push({ name: opts.parent.name, url: `${SITE_URL}${opts.parent.path}` });
    crumbs.push({ name: opts.name, url });
    return [
        {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: opts.name,
            description: opts.description,
            isPartOf: websiteRef,
            publisher: organizationRef,
            inLanguage: "en-IN",
        },
        breadcrumbJsonLd(crumbs),
    ];
}
