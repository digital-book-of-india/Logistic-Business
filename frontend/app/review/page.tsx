import type { Metadata } from "next";
import ReviewClient from "./ReviewClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Leave a Review",
    description:
        "Share your experience with a verified business on Digital Book of India. Submit your rating and feedback to help other users make informed choices.",
    alternates: { canonical: `${SITE_URL}/review` },
};

export default function ReviewPage() {
    return <ReviewClient />;
}
