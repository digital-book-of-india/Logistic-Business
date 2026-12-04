import type { Metadata } from "next";
import ProfileClient from "./ProfileClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "My Profile",
    description: "Manage your Digital Book of India account profile.",
    alternates: { canonical: `${SITE_URL}/profile` },
    robots: { index: false, follow: false },
};

export default function ProfilePage() {
    return <ProfileClient />;
}
