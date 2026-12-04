import type { Metadata } from "next";
import DirectoryApiAccessClient from "./DirectoryApiAccessClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Directory API Access",
    description:
        "Directory API Access: connect your TMS or ERP directly to the Logistics Directory for real-time capacity sync and automated bulk updates.",
    alternates: { canonical: `${SITE_URL}/directory-api-access` },
};

export default async function DirectoryApiAccessPage() {
    const detail = await fetchPublicData("/page-details/69c398d76fba14f12d57a6cc");
    return <DirectoryApiAccessClient initialDetail={detail} />;
}
