import type { Metadata } from "next";
import BulkListingManagementClient from "./BulkListingManagementClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Bulk Listing Management",
    description:
        "Directory API Access In a world of interconnected software, your data shouldn't live on an island. Directory API Access is the \"digital gateway\" that allows ...",
    alternates: { canonical: `${SITE_URL}/bulk-listing-management` },
};

export default async function BulkListingManagementPage() {
    const detail = await fetchPublicData("/page-details/69b8f59277ecc346db60bac5");
    return <BulkListingManagementClient initialDetail={detail} />;
}
