import type { Metadata } from "next";
import VoiceSearchOptimizationClient from "./VoiceSearchOptimizationClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Voice Search Optimization",
    description:
        "Voice Search Optimization: get recommended out loud when shippers and drivers ask Google Assistant, Siri or Alexa for a carrier nearby.",
    alternates: { canonical: `${SITE_URL}/voice-search-optimization` },
};

export default async function VoiceSearchOptimizationPage() {
    const detail = await fetchPublicData("/page-details/69c396836fba14f12d57a597");
    return <VoiceSearchOptimizationClient initialDetail={detail} />;
}
