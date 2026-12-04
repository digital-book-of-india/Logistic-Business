import type { Metadata } from "next";
import InstantCustomerConnectionClient from "./InstantCustomerConnectionClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Instant Customer Connection",
    description:
        "Instant Shipper Connection: click-to-WhatsApp, callback requests, video yard walkthroughs and live-status indicators that connect shippers to your fleet in seconds, not hours.",
    alternates: { canonical: `${SITE_URL}/instant-customer-connection` },
};

export default async function InstantCustomerConnectionPage() {
    const detail = await fetchPublicData("/page-details/69afc9dd1e4912e4e24b5c5e");
    return <InstantCustomerConnectionClient initialDetail={detail} />;
}
