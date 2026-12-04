import type { Metadata } from "next";
import VoiceSearchOptimizationClient from "./VoiceSearchOptimizationClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Voice Search Optimization",
    description:
        "In the fast-paced world of 2026, nobody wants to stop and type a long query while carrying shopping bags through Sarojini Nagar . The future of search is han...",
    alternates: { canonical: `${SITE_URL}/voice-search-optimization` },
};

export default async function VoiceSearchOptimizationPage() {
    const detail = await fetchPublicData("/page-details/69c396836fba14f12d57a597");
    return <VoiceSearchOptimizationClient initialDetail={detail} />;
}
