import type { Metadata } from "next";
import CookiesClient from "./CookiesClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Cookies Policy",
    description:
        "Read Digital Book of India's Cookies Policy to understand how we use cookies, session tracking, and analytics to improve your browsing experience.",
    alternates: { canonical: `${SITE_URL}/cookies` },
};

export default function CookiesPolicyPage() {
    return <CookiesClient />;
}
