import type { Metadata } from "next";
import ReportErrorClient from "./ReportErrorClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Report an Error",
    description: "Report a data error or issue with a business listing on Pincode Partner.",
    alternates: { canonical: `${SITE_URL}/report-error` },
    robots: { index: false, follow: false },
};

export default function ReportErrorPage() {
    return <ReportErrorClient />;
}
