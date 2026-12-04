import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServiceDetailClient from "./ServiceDetailClient";
import { DBI_SERVICES, getService } from "@/lib/servicesData";
import { SITE_URL, productPageJsonLd } from "@/lib/schema";
import { STANDALONE_SERVICE_SLUGS } from "@/lib/servicesData";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
    return DBI_SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const service = getService(slug);
    if (!service) return {};
    return {
        title: `${service.name} | DBI Everyday Apps`,
        description: `${service.name}: ${service.tagline}. ${service.description}`,
        // These products have a full standalone page (/hercare etc.); this short page is a duplicate
        // of the same topic, so it points its canonical there.
        alternates: {
            canonical: STANDALONE_SERVICE_SLUGS.includes(service.slug)
                ? `${SITE_URL}/${service.slug}`
                : `${SITE_URL}/services/${service.slug}`,
        },
    };
}

export default async function ServicePage({ params }: Props) {
    const { slug } = await params;
    const service = getService(slug);
    if (!service) notFound();
    const jsonLd = productPageJsonLd({
        name: `${service.name} | DBI Everyday Apps`,
        description: `${service.name}: ${service.tagline}. ${service.description}`,
        path: `/services/${service.slug}`,
        parent: { name: "Everyday Apps & Services", path: "/services" },
    });
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ServiceDetailClient slug={service.slug} />
        </>
    );
}
