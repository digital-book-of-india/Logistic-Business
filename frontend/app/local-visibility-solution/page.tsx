import type { Metadata } from "next";
import LocalVisibilitySolutionClient from "./LocalVisibilitySolutionClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Local Visibility Solution",
    description:
        "Local Logistics Visibility Solution: dominate near-me transporter searches in your service zone with map authority and zero-distance geo-fenced marketing.",
    alternates: { canonical: `${SITE_URL}/local-visibility-solution` },
};

export default async function LocalVisibilitySolutionPage() {
    const detail = await fetchPublicData("/page-details/69b8f4f177ecc346db60bac0");
    return <LocalVisibilitySolutionClient initialDetail={detail} />;
}
