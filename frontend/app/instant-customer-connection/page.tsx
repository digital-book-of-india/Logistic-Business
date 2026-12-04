import type { Metadata } from "next";
import InstantCustomerConnectionClient from "./InstantCustomerConnectionClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Instant Customer Connection",
    description:
        "In the fast-moving markets of Delhi , the distance between a customer’s curiosity and their purchase should be measured in seconds, not minutes. Instant Cust...",
    alternates: { canonical: `${SITE_URL}/instant-customer-connection` },
};

export default async function InstantCustomerConnectionPage() {
    const detail = await fetchPublicData("/page-details/69afc9dd1e4912e4e24b5c5e");
    return <InstantCustomerConnectionClient initialDetail={detail} />;
}
