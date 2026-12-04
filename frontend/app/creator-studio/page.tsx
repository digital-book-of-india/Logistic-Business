import type { Metadata } from "next";
import CreatorStudioClient from "./CreatorStudioClient";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Pincode Partner Creator Studio: Coming soon",
    description:
        "Pincode Partner Creator Studio is coming soon. If you are a creator and want to collaborate with us, you can connect with us on any of our channels.",
    alternates: { canonical: `${SITE_URL}/creator-studio` },
};

const jsonLd = productPageJsonLd({
    name: metadata.title as string,
    description: metadata.description as string,
    path: "/creator-studio",
});

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <CreatorStudioClient />
        </>
    );
}
