import type { Metadata } from "next";
import CommunityClient from "./CommunityClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "The Heart of Digital Bharat",
    description:
        "Join Pincode Partner's community of verified businesses, a trusted ecosystem for connecting, collaborating, and growing with millions of businesses across India.",
    alternates: { canonical: `${SITE_URL}/community` },
};

export default function CommunityPage() {
    return <CommunityClient />;
}
