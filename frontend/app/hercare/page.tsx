import type { Metadata } from "next";
import HerCarePage from "@/components/security/HerCarePage";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "DBI HerCare: Women's wellness & period tracker",
    description:
        "DBI HerCare is a private period tracker and self-care companion made for women, built into the DBI app. Honest estimates, gentle reminders and a private history.",
    alternates: { canonical: `${SITE_URL}/hercare` },
};

const jsonLd = productPageJsonLd({
    name: (metadata.title as string),
    description: (metadata.description as string),
    path: "/hercare", parent: { name: "Everyday Apps & Services", path: "/services" },
});

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <HerCarePage />
        </>
    );
}
