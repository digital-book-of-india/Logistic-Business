import type { Metadata } from "next";
import ProfessionalGrowthSuitesClient from "./ProfessionalGrowthSuitesClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Professional Growth Suites",
    description:
        "This next level of service is the \"super Engine\" for your ecosystem. While the Directory and Badges give a business a face, the Professional Growth Suites gi...",
    alternates: { canonical: `${SITE_URL}/professional-growth-suites` },
};

export default function ProfessionalGrowthSuitesPage() {
    return <ProfessionalGrowthSuitesClient />;
}
