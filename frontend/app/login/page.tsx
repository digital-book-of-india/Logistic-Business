import type { Metadata } from "next";
import LoginClient from "./LoginClient";
import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Login",
    description: "Log in to your Pincode Partner account to manage your logistics business or shipments.",
    alternates: { canonical: `${SITE_URL}/login` },
    robots: { index: false, follow: true },
};

export default function LoginPage() {
    return <LoginClient />;
}
