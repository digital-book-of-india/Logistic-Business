import type { Metadata } from "next";
import RealTimeSyncHubClient from "./RealTimeSyncHubClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Real-Time Sync Hub",
    description:
        "Background Check Verification In an era where remote work, digital transactions, and freelance partnerships are the norm, trust cannot be assumed—it must be ...",
    alternates: { canonical: `${SITE_URL}/real-time-sync-hub` },
};

export default async function RealTimeSyncHubPage() {
    const detail = await fetchPublicData("/page-details/69b8fc3777ecc346db60bb53");
    return <RealTimeSyncHubClient initialDetail={detail} />;
}
