import type { Metadata } from "next";
import CounterGuardPage from "@/components/security/CounterGuardPage";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "DBI CounterGuard: Eyes on your cash counter",
    description:
        "DBI CounterGuard is an AI that flags suspicious galla and cash-counter activity as short clips for you to review, using the CCTV you already have through the DBI hardware device.",
    alternates: { canonical: `${SITE_URL}/counterguard` },
};

const jsonLd = productPageJsonLd({
    name: (metadata.title as string),
    description: (metadata.description as string),
    path: "/counterguard", parent: { name: "Everyday Apps & Services", path: "/services" },
});

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <CounterGuardPage />
        </>
    );
}
