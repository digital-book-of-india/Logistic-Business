import type { Metadata } from "next";
import CompetitiveConquettingClient from "./CompetitiveConquettingClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Competitive Conquetting",
    description:
        "Competitive Conquesting: geo-fenced ads and search takeovers that intercept shippers already engaging with a rival carrier.",
    alternates: { canonical: `${SITE_URL}/competitive-conquetting` },
};

export default async function CompetitiveConquettingPage() {
    const detail = await fetchPublicData("/page-details/69c397d66fba14f12d57a640");
    return <CompetitiveConquettingClient initialDetail={detail} />;
}
