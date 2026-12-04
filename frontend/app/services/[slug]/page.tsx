import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlatformDetail from "@/components/PlatformDetail";
import { SERVICES } from "@/lib/platform";
import { SITE_URL } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return SERVICES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const item = SERVICES.find((x) => x.slug === slug);
    if (!item) return {};
    return { title: item.name, description: item.summary, alternates: { canonical: `${SITE_URL}/services/${slug}` } };
}

export default async function Page({ params }: Props) {
    const { slug } = await params;
    const item = SERVICES.find((x) => x.slug === slug);
    if (!item) notFound();
    return <PlatformDetail item={item} items={SERVICES} base="/services" eyebrow="Logistics service" cta={slug === "shipment-tracking" ? { href: "/#track", label: "Track a shipment" } : { href: "/search", label: "Find partners" }} />;
}
