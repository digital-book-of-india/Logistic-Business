import type { Metadata } from "next";
import BusinessCoreListingsSagarRatnaClient from "./BusinessCoreListingsSagarRatnaClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Business Core Listings",
    description:
        "Learn more about Business Core Listings on Digital Book of India, Bharat's premium verified digital directory.",
    alternates: { canonical: `${SITE_URL}/business-core-listings-sagar-ratna` },
};

export default async function BusinessCoreListingsSagarRatnaPage() {
    const detail = await fetchPublicData("/page-details/69d90ca6158f9dcc9b90b203");
    return <BusinessCoreListingsSagarRatnaClient initialDetail={detail} />;
}
