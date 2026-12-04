import type { Metadata } from "next";
import CommunityStatusClient from "./CommunityStatusClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Application Status",
    description: "Check your Pincode Partner community application status.",
    alternates: { canonical: `${SITE_URL}/community/status` },
    robots: { index: false, follow: false },
};

export default function StatusPage() {
    return <CommunityStatusClient />;
}
