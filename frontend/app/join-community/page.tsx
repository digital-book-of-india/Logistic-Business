import type { Metadata } from "next";
import JoinCommunityClient from "./JoinCommunityClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Join the Community",
    description:
        "Join Digital Book of India's growing community of verified businesses and unlock networking, growth tools, and collaboration opportunities.",
    alternates: { canonical: `${SITE_URL}/join-community` },
};

export default function JoinCommunityPage() {
    return <JoinCommunityClient />;
}
