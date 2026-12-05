import type { Metadata } from "next";
import CommunityClient from "./CommunityClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "The Heart of Digital Bharat",
    description:
        "Join Pincode Partner's community of verified transporters, courier partners, fleet operators, and warehouses, a trusted logistics network led by local Area, City, State, Zone, and India Heads across the country.",
    alternates: { canonical: `${SITE_URL}/community` },
};

export default function CommunityPage() {
    return <CommunityClient />;
}
