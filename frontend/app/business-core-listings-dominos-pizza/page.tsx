import type { Metadata } from "next";
import BusinessCoreListingsDominosPizzaClient from "./BusinessCoreListingsDominosPizzaClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Business Core Listings",
    description:
        "Learn more about Business Core Listings on Digital Book of India, Bharat's premium verified digital directory.",
    alternates: { canonical: `${SITE_URL}/business-core-listings-dominos-pizza` },
};

export default async function BusinessCoreListingsDominosPizzaPage() {
    const detail = await fetchPublicData("/page-details/69d90ca6158f9dcc9b90b201");
    return <BusinessCoreListingsDominosPizzaClient initialDetail={detail} />;
}
