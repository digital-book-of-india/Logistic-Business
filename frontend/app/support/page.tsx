import type { Metadata } from "next";
import SupportClient from "./SupportClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Support & FAQs",
    description:
        "Get help with Pincode Partner. Find answers to frequently asked questions about registration, verification, and using our verified logistics and freight network.",
    alternates: { canonical: `${SITE_URL}/support` },
};

export default function SupportPage() {
    return <SupportClient />;
}
