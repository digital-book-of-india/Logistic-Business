import type { Metadata } from "next";
import WhyDBIClient from "./WhyDBIClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Why Choose DBI",
    description:
        "Discover why Digital Book of India is Bharat's trusted verified business directory, offering growth tools built for authentic Indian businesses.",
    alternates: { canonical: `${SITE_URL}/why-dbi` },
};

export default function WhyDBIPage() {
    return <WhyDBIClient />;
}
