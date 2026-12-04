import type { Metadata } from "next";
import BrandProtectionAndAntiFraudClient from "./BrandProtectionAndAntiFraudClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Brand Protection & Anti-Fraud",
    description:
        "In the dense digital ecosystem of 2026, your brand’s reputation is its most valuable currency. Brand Protection & Anti-Fraud is our high-tech security layer ...",
    alternates: { canonical: `${SITE_URL}/brand-protection-and-anti-fraud` },
};

export default async function BrandProtectionAndAntiFraudPage() {
    const detail = await fetchPublicData("/page-details/69afd6a51e4912e4e24b5c88");
    return <BrandProtectionAndAntiFraudClient initialDetail={detail} />;
}
