import type { Metadata } from "next";
import HowToRegisterClient from "./HowToRegisterClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "How to Register Your Business",
    description:
        "Follow Pincode Partner's 4-step process to register as a transporter, courier partner, fleet operator, or warehouse: create an account, verify your business identity, confirm your location, and add your fleet or service catalog.",
    alternates: { canonical: `${SITE_URL}/how-to-register` },
    robots: { index: true, follow: true },
};

export default function HowToRegisterPage() {
    return <HowToRegisterClient />;
}
