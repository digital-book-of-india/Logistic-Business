import type { Metadata } from "next";
import AiLeadScoring2Client from "./AiLeadScoring2Client";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "AI Lead Scoring",
    description:
        "AI Lead Scoring for Enterprise & Bulk Freight: prioritizes high-volume tenders and recurring lane contracts ahead of single-load enquiries.",
    alternates: { canonical: `${SITE_URL}/ai-lead-scoring-2` },
};

export default async function AiLeadScoring2Page() {
    const detail = await fetchPublicData("/page-details/69b8f6d577ecc346db60bad7");
    return <AiLeadScoring2Client initialDetail={detail} />;
}
