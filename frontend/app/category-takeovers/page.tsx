import type { Metadata } from "next";
import CategoryTakeoversClient from "./CategoryTakeoversClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Category Takeovers",
    description:
        "Category Takeovers: own 100% share-of-voice for a logistics category on your corridor, with search monopoly and branded map dominance.",
    alternates: { canonical: `${SITE_URL}/category-takeovers` },
};

export default async function CategoryTakeoversPage() {
    const detail = await fetchPublicData("/page-details/69b8f81c77ecc346db60bae3");
    return <CategoryTakeoversClient initialDetail={detail} />;
}
