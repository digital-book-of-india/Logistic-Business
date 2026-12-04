import type { Metadata } from "next";
import TheAccuracyShieldClient from "./TheAccuracyShieldClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "The Accuracy Shield",
    description:
        "In a digital world full of outdated information, fake profiles, and \"ghost\" listings, The Accuracy Shield is our ironclad commitment to the truth. It is the ...",
    alternates: { canonical: `${SITE_URL}/the-accuracy-shield` },
};

export default async function TheAccuracyShieldPage() {
    const detail = await fetchPublicData("/page-details/69c3947a6fba14f12d57a505");
    return <TheAccuracyShieldClient initialDetail={detail} />;
}
