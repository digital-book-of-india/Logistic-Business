import type { Metadata } from "next";
import VerifyOtpClient from "./VerifyOtpClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Verify OTP",
    description: "Verify your one-time password to complete Digital Book of India registration.",
    alternates: { canonical: `${SITE_URL}/register/verify-otp` },
    robots: { index: false, follow: false },
};

export default function VerifyOTPPage() {
    return <VerifyOtpClient />;
}
