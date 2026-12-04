import type { Metadata } from "next";
import ProfessionalGrowthSuitesClient from "./ProfessionalGrowthSuitesClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Professional Growth Suites",
    description:
        "Professional Growth Suites: an all-in-one fleet operating system for shipper acquisition, RFQ CRM, capacity cataloging and billing.",
    alternates: { canonical: `${SITE_URL}/professional-growth-suites` },
};

export default function ProfessionalGrowthSuitesPage() {
    return <ProfessionalGrowthSuitesClient />;
}
