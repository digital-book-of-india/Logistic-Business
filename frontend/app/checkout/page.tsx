import type { Metadata } from "next";
import CheckoutClient from "./CheckoutClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Checkout",
    description: "Complete your booking with a transporter or courier partner on Pincode Partner.",
    alternates: { canonical: `${SITE_URL}/checkout` },
    robots: { index: false, follow: false },
};

export default function CheckoutPage() {
    return <CheckoutClient />;
}
