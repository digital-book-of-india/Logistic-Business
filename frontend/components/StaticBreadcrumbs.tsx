"use client";

import { usePathname } from "next/navigation";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/schema";

// BreadcrumbList JSON-LD (Home > Page) for the static pages that have none of their own.
// Pages that already emit a BreadcrumbList (explore-categories, services, product pages,
// /business/<id>, /main-category/<name>) are deliberately NOT listed here, to avoid duplicates.
// Exact path match only. It is rendered on the server too (client components are SSR'd).
const PAGES: Record<string, string> = {
    "/business": "Find Businesses",
    "/contact": "Contact",
    "/support": "Support",
    "/why-logistics": "Why Logistics",
    "/how-to-register": "How to Register",
    "/listing-benefits": "Listing Benefits",
    "/mapping-plans": "Plans",
    "/safety": "Safety",
    "/community": "Community",
    "/nearby-map": "Nearby Map",
    "/accuracy-shield": "Accuracy Shield",
    "/careers": "Careers",
    "/join-community": "Join Community",
    "/privacy": "Privacy Policy",
    "/terms": "Terms",
    "/cookies": "Cookies",
    "/gdpr": "GDPR",
};

export default function StaticBreadcrumbs() {
    const pathname = usePathname()?.replace(/\/+$/, "") || "";
    const name = PAGES[pathname];
    if (!name) return null;
    const data = breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name, url: `${SITE_URL}${pathname}` },
    ]);
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
    );
}
