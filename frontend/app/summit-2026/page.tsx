import type { Metadata } from "next";
import SummitClient from "./SummitClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "DBI Summit 2026",
    description:
        "Register for the DBI Summit 2026 as a delegate, exhibitor, or sponsor and connect with India's growing network of verified businesses.",
    alternates: { canonical: `${SITE_URL}/summit-2026` },
};

export default function SummitPage() {
    return <SummitClient />;
}
