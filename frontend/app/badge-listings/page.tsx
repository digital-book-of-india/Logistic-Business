import type { Metadata } from "next";
import BadgeListingsClient from "./BadgeListingsClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";
import { CUSTOM_PAGE_IDS } from "@/lib/page-routes";

export const metadata: Metadata = {
    title: "Badge Listings",
    description:
        "Badge Listings: a premium authority badge and top-of-search priority for carriers with a proven on-time delivery track record.",
    alternates: { canonical: `${SITE_URL}/badge-listings` },
};

export default async function BadgeListingsPage() {
    const detail = await fetchPublicData(`/page-details/${CUSTOM_PAGE_IDS.badgeListings}`);
    return <BadgeListingsClient initialDetail={detail} />;
}
