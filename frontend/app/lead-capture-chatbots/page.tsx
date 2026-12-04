import type { Metadata } from "next";
import LeadCaptureChatbotsClient from "./LeadCaptureChatbotsClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Lead Capture Chatbots",
    description:
        "Lead Capture Chatbots: multilingual bots that qualify freight RFQs in real time and hand off hot leads straight to your dispatch desk.",
    alternates: { canonical: `${SITE_URL}/lead-capture-chatbots` },
};

export default async function LeadCaptureChatbotsPage() {
    const detail = await fetchPublicData("/page-details/69c398716fba14f12d57a699");
    return <LeadCaptureChatbotsClient initialDetail={detail} />;
}
