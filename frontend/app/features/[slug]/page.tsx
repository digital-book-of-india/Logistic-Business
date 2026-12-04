import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlatformDetail from "@/components/PlatformDetail";
import { ERP_FEATURES } from "@/lib/platform";
import { SITE_URL } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return ERP_FEATURES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const item = ERP_FEATURES.find((x) => x.slug === slug);
    if (!item) return {};
    return { title: item.name, description: item.summary, alternates: { canonical: `${SITE_URL}/features/${slug}` } };
}

export default async function Page({ params }: Props) {
    const { slug } = await params;
    const item = ERP_FEATURES.find((x) => x.slug === slug);
    if (!item) notFound();
    return <PlatformDetail item={item} items={ERP_FEATURES} base="/features" eyebrow="Logistics ERP feature" cta={{ href: "/contact", label: "Talk to our team" }} />;
}
