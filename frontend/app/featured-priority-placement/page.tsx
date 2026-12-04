import type { Metadata } from "next";
import FeaturedPriorityPlacementClient from "./FeaturedPriorityPlacementClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Featured-Priority Placement",
    description:
        "Search Optimization In the fast-paced world of 2026, nobody Voice wants to stop and type a long query while carrying shopping bags through Sarojini Nagar . T...",
    alternates: { canonical: `${SITE_URL}/featured-priority-placement` },
};

export default async function FeaturedPriorityPlacementPage() {
    const detail = await fetchPublicData("/page-details/69b8f9fc77ecc346db60bb2b");
    return <FeaturedPriorityPlacementClient initialDetail={detail} />;
}
