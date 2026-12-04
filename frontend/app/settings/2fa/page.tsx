import type { Metadata } from "next";
import SettingsTwoFactorClient from "./SettingsTwoFactorClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Two-Factor Authentication",
    description: "Manage two-factor authentication settings for your Pincode Partner account.",
    alternates: { canonical: `${SITE_URL}/settings/2fa` },
    robots: { index: false, follow: false },
};

export default function TwoFactorAuthPage() {
    return <SettingsTwoFactorClient />;
}
