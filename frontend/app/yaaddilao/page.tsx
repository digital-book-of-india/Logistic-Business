import type { Metadata } from "next";
import YaadDilaoPage from "@/components/security/YaadDilaoPage";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "DBI YaadDilao: Say it. Save it. Get reminded.",
    description:
        "DBI YaadDilao is a reminder app. Speak or type in Hindi, Hinglish or English and get reminded on time. No sign-up, works offline.",
    alternates: { canonical: `${SITE_URL}/yaaddilao` },
};

const jsonLd = productPageJsonLd({
    name: (metadata.title as string),
    description: (metadata.description as string),
    path: "/yaaddilao", parent: { name: "Everyday Apps & Services", path: "/services" },
});

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <YaadDilaoPage />
        </>
    );
}
