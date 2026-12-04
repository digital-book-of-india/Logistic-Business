import type { Metadata } from "next";
import LeadCaptureChatbotsClient from "./LeadCaptureChatbotsClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Lead Capture Chatbots",
    description:
        "While lead-gen forms are excellent for structured data, Lead Capture Chatbots are the dynamic, conversational engines that engage customers in real-time. Thi...",
    alternates: { canonical: `${SITE_URL}/lead-capture-chatbots` },
};

export default async function LeadCaptureChatbotsPage() {
    const detail = await fetchPublicData("/page-details/69c398716fba14f12d57a699");
    return <LeadCaptureChatbotsClient initialDetail={detail} />;
}
