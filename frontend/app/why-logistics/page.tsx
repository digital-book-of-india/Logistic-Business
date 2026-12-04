import type { Metadata } from "next";
import WhyLogisticsClient from "./WhyLogisticsClient";
import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Why Choose Logistics",
    description:
        "Discover why Digital Book of Logistics is India's trusted verified logistics and supply chain network, connecting shippers with verified transporters, warehouses, and courier partners.",
    alternates: { canonical: `${SITE_URL}/why-logistics` },
};

export default function WhyLogisticsPage() {
    return <WhyLogisticsClient />;
}
