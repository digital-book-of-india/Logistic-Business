import type { Metadata } from "next";
import BusinessExploreClient from "./BusinessExploreClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "List Your Business",
    description:
        "Put your transport, courier, warehousing, or fleet business on the map with Pincode Partner. Build a verified digital identity, reach shippers across India, and grow with tools built for authentic Indian logistics businesses.",
    alternates: { canonical: `${SITE_URL}/business` },
};

export default function BusinessPage() {
    return <BusinessExploreClient />;
}
