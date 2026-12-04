import type { Metadata } from "next";
import RegisterClient from "./RegisterClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Register",
    description: "Create a Digital Book of India account.",
    alternates: { canonical: `${SITE_URL}/register` },
    robots: { index: false, follow: true },
};

export default function RegisterPage() {
    return <RegisterClient />;
}
