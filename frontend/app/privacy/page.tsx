import type { Metadata } from "next";
import PrivacyClient from "./PrivacyClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Privacy Policy",
    description:
        "Read Digital Book of India's Privacy Policy to learn how we collect, protect, and process your personal data across our platform.",
    alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPolicyPage() {
    return <PrivacyClient />;
}
