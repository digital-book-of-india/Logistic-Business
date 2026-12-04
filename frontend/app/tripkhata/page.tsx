import type { Metadata } from "next";
import TripKhataPage from "@/components/security/TripKhataPage";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "DBI TripKhata: Split trip and group expenses",
    description:
        "DBI TripKhata is a shared ledger for trips and groups. Everyone logs expenses, balances are calculated automatically, and it suggests the fewest payments to settle up.",
    alternates: { canonical: `${SITE_URL}/tripkhata` },
};

const jsonLd = productPageJsonLd({
    name: (metadata.title as string),
    description: (metadata.description as string),
    path: "/tripkhata", parent: { name: "Everyday Apps & Services", path: "/services" },
});

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <TripKhataPage />
        </>
    );
}
