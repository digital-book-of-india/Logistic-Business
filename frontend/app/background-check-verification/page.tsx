import type { Metadata } from "next";
import BackgroundCheckVerificationClient from "./BackgroundCheckVerificationClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Background Check Verification",
    description:
        "Background Check Verification: NCRB, license and identity screening for drivers, fleet partners and vendors before they join your network.",
    alternates: { canonical: `${SITE_URL}/background-check-verification` },
};

export default async function BackgroundCheckVerificationPage() {
    const detail = await fetchPublicData("/page-details/69c3951c6fba14f12d57a546");
    return <BackgroundCheckVerificationClient initialDetail={detail} />;
}
