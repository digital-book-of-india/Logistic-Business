import type { Metadata } from "next";
import ReviewOrdersClient from "./ReviewOrdersClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Review Orders",
    description: "View and manage your orders on Digital Book of India.",
    alternates: { canonical: `${SITE_URL}/review-orders` },
    robots: { index: false, follow: false },
};

export default function ReviewOrdersPage() {
    return <ReviewOrdersClient />;
}
