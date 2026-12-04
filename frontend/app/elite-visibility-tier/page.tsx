import type { Metadata } from "next";
import EliteVisibilityTierClient from "./EliteVisibilityTierClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Elite Visibility Tier",
    description:
        "Elite Visibility Tier: invitation-only corridor dominance with banner takeovers, 360° yard tours and AI-first recommendation priority.",
    alternates: { canonical: `${SITE_URL}/elite-visibility-tier` },
};

export default function EliteVisibilityTierPage() {
    return <EliteVisibilityTierClient />;
}
