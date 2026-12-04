import type { Metadata } from "next";
import UserSettingsTwoFactorClient from "./UserSettingsTwoFactorClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Two-Factor Authentication",
    description: "Manage two-factor authentication settings for your Digital Book of India user account.",
    alternates: { canonical: `${SITE_URL}/user-settings/2fa` },
    robots: { index: false, follow: false },
};

export default function TwoFactorPage() {
    return <UserSettingsTwoFactorClient />;
}
