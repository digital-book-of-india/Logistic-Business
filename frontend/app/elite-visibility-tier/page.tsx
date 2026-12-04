import type { Metadata } from "next";
import EliteVisibilityTierClient from "./EliteVisibilityTierClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Elite Visibility Tier",
    description:
        "The Elite Visibility Tier is DBI's highest, invitation-only level — designed for businesses that want to become the landmark of their zone.",
    alternates: { canonical: `${SITE_URL}/elite-visibility-tier` },
};

export default function EliteVisibilityTierPage() {
    return <EliteVisibilityTierClient />;
}
