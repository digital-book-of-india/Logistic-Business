import type { Metadata } from "next";
import GoogleCompletionClient from "./GoogleCompletionClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Complete Your Profile",
    description: "Finish setting up your Digital Book of India account after Google sign-in.",
    alternates: { canonical: `${SITE_URL}/google-completion` },
    robots: { index: false, follow: false },
};

export default function GoogleCompletionPage() {
    return <GoogleCompletionClient />;
}
