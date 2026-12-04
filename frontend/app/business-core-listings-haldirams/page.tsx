import type { Metadata } from "next";
import BusinessCoreListingsHaldiramsClient from "./BusinessCoreListingsHaldiramsClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Business Core Listings",
    description:
        "Learn more about Business Core Listings on Digital Book of India, Bharat's premium verified digital directory.",
    alternates: { canonical: `${SITE_URL}/business-core-listings-haldirams` },
};

export default async function BusinessCoreListingsHaldiramsPage() {
    const detail = await fetchPublicData("/page-details/69d90ca6158f9dcc9b90b202");
    return <BusinessCoreListingsHaldiramsClient initialDetail={detail} />;
}
