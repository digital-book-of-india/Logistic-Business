import type { Metadata } from "next";
import VerifiedListingsBasicClient from "./VerifiedListingsBasicClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Verified Listings(basic)",
    description:
        "Verified Listings (Basic): your fleet's document-verified Digital ID Card, mapped and discoverable by shippers searching your service zone.",
    alternates: { canonical: `${SITE_URL}/verified-listings-basic` },
};

export default async function VerifiedListingsBasicPage() {
    const detail = await fetchPublicData("/page-details/69b8fd0f77ecc346db60bb6b");
    return <VerifiedListingsBasicClient initialDetail={detail} />;
}
