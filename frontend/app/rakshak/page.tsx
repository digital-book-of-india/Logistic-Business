import type { Metadata } from "next";
import RakshakPage from "@/components/security/RakshakPage";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "DBI Rakshak: One tap SOS with live location",
    description:
        "DBI Rakshak is a personal safety app. One tap sends an SOS with your live location to the trusted people you choose, and you can see who has acknowledged it.",
    alternates: { canonical: `${SITE_URL}/rakshak` },
};

const jsonLd = productPageJsonLd({
    name: (metadata.title as string),
    description: (metadata.description as string),
    path: "/rakshak", parent: { name: "Everyday Apps & Services", path: "/services" },
});

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <RakshakPage />
        </>
    );
}
