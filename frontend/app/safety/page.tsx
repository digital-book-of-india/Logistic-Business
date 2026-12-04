import type { Metadata } from "next";
import SafetyClient from "./SafetyClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Trust & Safety",
    description:
        "Learn about Digital Book of India's safety framework, including multi-step verification, DPDP-compliant data privacy, and real-time fraud alerts.",
    alternates: { canonical: `${SITE_URL}/safety` },
};

export default function SafetyPage() {
    return <SafetyClient />;
}
