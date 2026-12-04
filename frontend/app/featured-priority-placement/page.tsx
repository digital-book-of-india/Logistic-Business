import type { Metadata } from "next";
import FeaturedPriorityPlacementClient from "./FeaturedPriorityPlacementClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Featured-Priority Placement",
    description:
        "Featured & Priority Placement: pin your fleet at the top of category search results and the map, ahead of every competing carrier on the lane.",
    alternates: { canonical: `${SITE_URL}/featured-priority-placement` },
};

export default async function FeaturedPriorityPlacementPage() {
    const detail = await fetchPublicData("/page-details/69b8f9fc77ecc346db60bb2b");
    return <FeaturedPriorityPlacementClient initialDetail={detail} />;
}
