import type { Metadata } from "next";
import CheckoutClient from "./CheckoutClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Checkout",
    description: "Complete your checkout on Digital Book of India.",
    alternates: { canonical: `${SITE_URL}/checkout` },
    robots: { index: false, follow: false },
};

export default function CheckoutPage() {
    return <CheckoutClient />;
}
