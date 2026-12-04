import type { Metadata } from "next";
import CustomerTrustAndReputationClient from "./CustomerTrustAndReputationClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Customer Trust & Reputation",
    description:
        "Shipper Trust & Reputation: build a verified, delivery-backed reputation with trust tags, sentiment transparency and a Trust Score that wins freight bookings.",
    alternates: { canonical: `${SITE_URL}/customer-trust-and-reputation` },
};

export default async function CustomerTrustAndReputationPage() {
    const detail = await fetchPublicData("/page-details/69afca381e4912e4e24b5c63");
    return <CustomerTrustAndReputationClient initialDetail={detail} />;
}
