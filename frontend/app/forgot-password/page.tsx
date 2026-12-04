import type { Metadata } from "next";
import ForgotPasswordClient from "./ForgotPasswordClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Forgot Password",
    description: "Reset your Digital Book of India account password.",
    alternates: { canonical: `${SITE_URL}/forgot-password` },
    robots: { index: false, follow: true },
};

export default function ForgotPasswordPage() {
    return <ForgotPasswordClient />;
}
