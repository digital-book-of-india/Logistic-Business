import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import { SITE_URL, organizationRef, websiteRef } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Contact Us",
    description:
        "Get in touch with Pincode Partner. Reach our team for support, partnership inquiries, or feedback about our verified logistics and freight network.",
    alternates: { canonical: `${SITE_URL}/contact` },
};

const contactPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Pincode Partner",
    url: `${SITE_URL}/contact`,
    isPartOf: websiteRef,
    mainEntity: organizationRef,
};

export default function ContactPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageJsonLd) }}
            />
            <ContactClient />
        </>
    );
}
