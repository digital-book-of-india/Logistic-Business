import type { Metadata } from "next";
import VerifiedListingsBasicClient from "./VerifiedListingsBasicClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Verified Listings(basic)",
    description:
        "Verified Listings (Basic): The Foundation of Digital Trust In a crowded market, visibility is good, but Verified Visibility is better. As part of our Digital...",
    alternates: { canonical: `${SITE_URL}/verified-listings-basic` },
};

export default async function VerifiedListingsBasicPage() {
    const detail = await fetchPublicData("/page-details/69b8fd0f77ecc346db60bb6b");
    return <VerifiedListingsBasicClient initialDetail={detail} />;
}
