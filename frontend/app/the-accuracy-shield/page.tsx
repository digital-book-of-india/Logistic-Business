import type { Metadata } from "next";
import TheAccuracyShieldClient from "./TheAccuracyShieldClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "The Accuracy Shield",
    description:
        "The Accuracy Shield: triple-point document, location and visual verification that keeps every carrier listing on the map 100% current.",
    alternates: { canonical: `${SITE_URL}/the-accuracy-shield` },
};

export default async function TheAccuracyShieldPage() {
    const detail = await fetchPublicData("/page-details/69c3947a6fba14f12d57a505");
    return <TheAccuracyShieldClient initialDetail={detail} />;
}
