import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ErpFeatures from "@/components/ErpFeatures";
import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Logistics ERP Features",
    description: "Booking, fleet, tracking, POD, billing, COD, warehouse and more: the main features of the Pincode Partner Logistics ERP.",
    alternates: { canonical: `${SITE_URL}/features` },
};

export default function FeaturesPage() {
    return (
        <>
            <Navbar />
            <main className="bg-white pt-20">
                <ErpFeatures heading="h1" />
            </main>
            <Footer />
        </>
    );
}
