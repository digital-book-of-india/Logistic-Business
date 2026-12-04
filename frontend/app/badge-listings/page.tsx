import type { Metadata } from "next";
import BadgeListingsClient from "./BadgeListingsClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";
import { CUSTOM_PAGE_IDS } from "@/lib/page-routes";

export const metadata: Metadata = {
    title: "Badge Listings",
    description:
        "Badge Listing is for businesses that want to stand out, perform and lead in their local market — authority badge, top-of-map priority and trust score.",
    alternates: { canonical: `${SITE_URL}/badge-listings` },
};

export default async function BadgeListingsPage() {
    const detail = await fetchPublicData(`/page-details/${CUSTOM_PAGE_IDS.badgeListings}`);
    return <BadgeListingsClient initialDetail={detail} />;
}
