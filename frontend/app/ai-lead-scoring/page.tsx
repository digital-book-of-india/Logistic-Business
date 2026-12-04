import type { Metadata } from "next";
import AiLeadScoringClient from "./AiLeadScoringClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "AI Lead Scoring",
    description:
        "Lead Capture Chatbots While lead-gen forms are excellent for structured data, Lead Capture Chatbots are the dynamic, conversational engines that engage custo...",
    alternates: { canonical: `${SITE_URL}/ai-lead-scoring` },
};

export default async function AiLeadScoringPage() {
    const detail = await fetchPublicData("/page-details/69b8f68877ecc346db60bad1");
    return <AiLeadScoringClient initialDetail={detail} />;
}
