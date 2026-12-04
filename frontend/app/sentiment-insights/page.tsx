import type { Metadata } from "next";
import SentimentInsightsClient from "./SentimentInsightsClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Sentiment Insights",
    description:
        "Sentiment Insights: AI-powered emotional analytics that reveal why shippers rate you the way they do, beyond the star score.",
    alternates: { canonical: `${SITE_URL}/sentiment-insights` },
};

export default async function SentimentInsightsPage() {
    const detail = await fetchPublicData("/page-details/69c397146fba14f12d57a5de");
    return <SentimentInsightsClient initialDetail={detail} />;
}
