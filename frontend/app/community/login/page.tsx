import type { Metadata } from "next";
import CommunityLoginClient from "./CommunityLoginClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Community Login",
    description: "Log in to your Digital Book of India community account.",
    alternates: { canonical: `${SITE_URL}/community/login` },
    robots: { index: false, follow: false },
};

export default function LoginPage() {
    return <CommunityLoginClient />;
}
