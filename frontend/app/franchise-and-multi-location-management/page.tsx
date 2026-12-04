import type { Metadata } from "next";
import FranchiseAndMultiLocationManagementClient from "./FranchiseAndMultiLocationManagementClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Franchise & Multi-Location Management",
    description:
        "Fleet & Multi-Branch Management: centralized brand control, regional capacity campaigns and a live network status map for multi-depot logistics operators.",
    alternates: { canonical: `${SITE_URL}/franchise-and-multi-location-management` },
};

export default async function FranchiseAndMultiLocationManagementPage() {
    const detail = await fetchPublicData("/page-details/69b8f4a177ecc346db60babb");
    return <FranchiseAndMultiLocationManagementClient initialDetail={detail} />;
}
