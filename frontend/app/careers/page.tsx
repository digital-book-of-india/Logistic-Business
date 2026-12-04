import type { Metadata } from "next";
import CareersClient from "./CareersClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Careers at DBI",
    description:
        "Join the Digital Book of India team. Apply online, submit your resume, and help build India's most trusted verified business directory.",
    alternates: { canonical: `${SITE_URL}/careers` },
};

export default function CareersPage() {
    return <CareersClient />;
}
