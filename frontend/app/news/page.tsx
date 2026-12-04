import type { Metadata } from "next";
import NewsPageClient from "./NewsPageClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Business News",
    description:
        "Latest business updates from across India — a curated feed of headlines from top Indian news networks, updated in real time.",
    alternates: { canonical: `${SITE_URL}/news` },
    // The page is a client-loaded feed of third-party headlines with almost no original text:
    // keep it out of the index (links are still followed).
    robots: { index: false, follow: true },
};

export default function NewsPage() {
    return <NewsPageClient />;
}
