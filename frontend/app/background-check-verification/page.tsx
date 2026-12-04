import type { Metadata } from "next";
import BackgroundCheckVerificationClient from "./BackgroundCheckVerificationClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Background Check Verification",
    description:
        "In an era where remote work, digital transactions, and freelance partnerships are the norm, trust cannot be assumed—it must be proven. Our Background Check V...",
    alternates: { canonical: `${SITE_URL}/background-check-verification` },
};

export default async function BackgroundCheckVerificationPage() {
    const detail = await fetchPublicData("/page-details/69c3951c6fba14f12d57a546");
    return <BackgroundCheckVerificationClient initialDetail={detail} />;
}
