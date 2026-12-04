import type { Metadata } from "next";
import CategoryTakeoversClient from "./CategoryTakeoversClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Category Takeovers",
    description:
        "Lead-Gen Forms In a world of \"likes\" and \"views,\" Lead-Gen Forms are the bridge that turns a casual browser into a committed buyer. Our forms aren't just emp...",
    alternates: { canonical: `${SITE_URL}/category-takeovers` },
};

export default async function CategoryTakeoversPage() {
    const detail = await fetchPublicData("/page-details/69b8f81c77ecc346db60bae3");
    return <CategoryTakeoversClient initialDetail={detail} />;
}
