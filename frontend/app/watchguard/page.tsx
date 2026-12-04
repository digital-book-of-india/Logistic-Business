import type { Metadata } from "next";
import WatchGuardPage from "@/components/security/WatchGuardPage";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "DBI WatchGuard: Your shop's night guard",
    description:
        "DBI WatchGuard turns the CCTV you already own into a smart night guard. It watches your shutter or gate when the shop is closed and sends an instant photo alert, through the DBI hardware device.",
    alternates: { canonical: `${SITE_URL}/watchguard` },
};

const jsonLd = productPageJsonLd({
    name: (metadata.title as string),
    description: (metadata.description as string),
    path: "/watchguard", parent: { name: "Everyday Apps & Services", path: "/services" },
});

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <WatchGuardPage />
        </>
    );
}
