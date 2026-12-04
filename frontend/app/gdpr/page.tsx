import type { Metadata } from "next";
import GDPRClient from "./GDPRClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "GDPR Compliance",
    description:
        "Learn how Digital Book of India complies with GDPR data protection regulations, covering user rights, consent, and data processing standards.",
    alternates: { canonical: `${SITE_URL}/gdpr` },
};

export default function GDPRCompliancePage() {
    return <GDPRClient />;
}
