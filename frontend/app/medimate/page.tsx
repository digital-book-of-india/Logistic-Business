import type { Metadata } from "next";
import MediMatePage from "@/components/security/MediMatePage";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "DBI MediMate: Medicine schedule & refill reminders",
    description:
        "DBI MediMate is a private medicine diary for you and your family. Track every dose, get refill alerts and manage family profiles. It never gives medical advice.",
    alternates: { canonical: `${SITE_URL}/medimate` },
};

const jsonLd = productPageJsonLd({
    name: (metadata.title as string),
    description: (metadata.description as string),
    path: "/medimate", parent: { name: "Everyday Apps & Services", path: "/services" },
});

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <MediMatePage />
        </>
    );
}
