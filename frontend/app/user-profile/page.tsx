import type { Metadata } from "next";
import UserProfileClient from "./UserProfileClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "My Profile",
    description: "Manage your Digital Book of India user profile.",
    alternates: { canonical: `${SITE_URL}/user-profile` },
    robots: { index: false, follow: false },
};

export default function UserProfilePage() {
    return <UserProfileClient />;
}
