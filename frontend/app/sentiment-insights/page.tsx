import type { Metadata } from "next";
import SentimentInsightsClient from "./SentimentInsightsClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Sentiment Insights",
    description:
        "In the competitive landscape of local commerce, knowing what people are buying is good, but knowing why they feel the way they do is better. Sentiment Insigh...",
    alternates: { canonical: `${SITE_URL}/sentiment-insights` },
};

export default async function SentimentInsightsPage() {
    const detail = await fetchPublicData("/page-details/69c397146fba14f12d57a5de");
    return <SentimentInsightsClient initialDetail={detail} />;
}
