import type { Metadata } from "next";
import ServicesClient from "./ServicesClient";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Everyday Apps & Services",
    description:
        "Explore the DBI everyday apps: DBI HerCare, DBI Rakshak, DBI MediMate, DBI TripKhata and DBI YaadDilao. Pick a service to read about it.",
    alternates: { canonical: `${SITE_URL}/services` },
};

const jsonLd = productPageJsonLd({
    name: (metadata.title as string),
    description: (metadata.description as string),
    path: "/services",
});

export default function ServicesPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ServicesClient />
        </>
    );
}
