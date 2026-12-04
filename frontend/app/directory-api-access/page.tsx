import type { Metadata } from "next";
import DirectoryApiAccessClient from "./DirectoryApiAccessClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Directory API Access",
    description:
        "In a world of interconnected software, your data shouldn't live on an island. Directory API Access is the \"digital gateway\" that allows your existing busines...",
    alternates: { canonical: `${SITE_URL}/directory-api-access` },
};

export default async function DirectoryApiAccessPage() {
    const detail = await fetchPublicData("/page-details/69c398d76fba14f12d57a6cc");
    return <DirectoryApiAccessClient initialDetail={detail} />;
}
