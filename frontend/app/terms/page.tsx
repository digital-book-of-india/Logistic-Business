import type { Metadata } from "next";
import TermsClient from "./TermsClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Terms of Service",
    description:
        "Review Digital Book of India's Terms of Service outlining usage rules, governance standards, and liability guidelines for our platform.",
    alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsofServicePage() {
    return <TermsClient />;
}
