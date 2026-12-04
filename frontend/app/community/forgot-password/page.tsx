import type { Metadata } from "next";
import CommunityForgotPasswordClient from "./CommunityForgotPasswordClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Forgot Password",
    description: "Reset your Digital Book of India community account password.",
    alternates: { canonical: `${SITE_URL}/community/forgot-password` },
    robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
    return <CommunityForgotPasswordClient />;
}
