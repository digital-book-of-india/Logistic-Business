import type { Metadata } from "next";
import ReviewBoosterClient from "./ReviewBoosterClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Review Booster",
    description:
        "Review Booster: automated post-delivery prompts and one-tap QR reviews that turn satisfied shippers into verified, public proof of reliability.",
    alternates: { canonical: `${SITE_URL}/review-booster` },
};

export default async function ReviewBoosterPage() {
    const detail = await fetchPublicData("/page-details/69b8f86277ecc346db60bae9");
    return <ReviewBoosterClient initialDetail={detail} />;
}
