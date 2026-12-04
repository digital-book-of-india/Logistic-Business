import type { Metadata } from "next";
import LocalVisibilitySolutionClient from "./LocalVisibilitySolutionClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Local Visibility Solution",
    description:
        "Local Visibility Solution In a sprawling marketplace like Delhi, being \"somewhere\" on the map isn't enough—you need to be the local landmark. Our Local Visib...",
    alternates: { canonical: `${SITE_URL}/local-visibility-solution` },
};

export default async function LocalVisibilitySolutionPage() {
    const detail = await fetchPublicData("/page-details/69b8f4f177ecc346db60bac0");
    return <LocalVisibilitySolutionClient initialDetail={detail} />;
}
