import type { Metadata } from "next";
import FranchiseAndMultiLocationManagementClient from "./FranchiseAndMultiLocationManagementClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Franchise & Multi-Location Management",
    description:
        "Franchise & Multi-Location Management For brands that have expanded across multiple neighborhoods or cities, maintaining a consistent identity is the biggest...",
    alternates: { canonical: `${SITE_URL}/franchise-and-multi-location-management` },
};

export default async function FranchiseAndMultiLocationManagementPage() {
    const detail = await fetchPublicData("/page-details/69b8f4a177ecc346db60babb");
    return <FranchiseAndMultiLocationManagementClient initialDetail={detail} />;
}
