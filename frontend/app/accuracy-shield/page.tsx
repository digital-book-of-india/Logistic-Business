import type { Metadata } from "next";
import AccuracyShieldClient from "./AccuracyShieldClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "The Accuracy Shield",
    description:
        "See how Pincode Partner's Accuracy Shield combines community vigilance, AI monitoring, GPS verification, and recursive audits to keep logistics partner listings accurate.",
    alternates: { canonical: `${SITE_URL}/accuracy-shield` },
};

export default function AccuracyShieldPage() {
    return <AccuracyShieldClient />;
}
