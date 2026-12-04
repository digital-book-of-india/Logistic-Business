import type { Metadata } from "next";
import BusinessExploreClient from "./BusinessExploreClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "List Your Business",
    description:
        "Put your business on the map with Pincode Partner. Build a verified digital identity, reach customers across India, and grow with tools built for authentic Indian businesses.",
    alternates: { canonical: `${SITE_URL}/business` },
};

export default function BusinessPage() {
    return <BusinessExploreClient />;
}
