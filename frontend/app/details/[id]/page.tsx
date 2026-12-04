import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import DetailClient from "./DetailClient";
import { getCustomPageRoute } from "@/lib/page-routes";

import { SITE_URL } from "@/lib/schema";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

interface PageDetailData {
    _id: string;
    description?: string;
    category?: { name?: string };
    subcategory?: { name?: string };
}

// `missing` is set only when the API explicitly answers 404 — a confirmed
// deleted/invalid record, which must return a real HTTP 404 so Google drops it
// instead of flagging a Soft 404. A transient failure (5xx / network / malformed
// body) keeps the indexable fallback so a backend blip during a crawl never
// deindexes a live page.
async function getPageDetail(
    id: string
): Promise<{ detail: PageDetailData | null; missing: boolean }> {
    try {
        const res = await fetch(`${API_URL}/page-details/${id}`, {
            next: { revalidate: 300 },
        });
        if (res.status === 404) return { detail: null, missing: true };
        if (!res.ok) return { detail: null, missing: false };
        const json = await res.json();
        if (!json?.success || !json?.data) return { detail: null, missing: false };
        return { detail: json.data, missing: false };
    } catch {
        return { detail: null, missing: false };
    }
}

function stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { id } = await params;
    const { detail, missing } = await getPageDetail(id);
    if (missing) notFound();
    const url = `${SITE_URL}/details/${id}`;

    if (!detail) {
        return {
            title: "Page Details",
            description:
                "Explore detailed business category information on Digital Book of India, Bharat's premium verified digital directory.",
            alternates: { canonical: url },
        robots: { index: true, follow: true },
        };
    }

    const title = detail.subcategory?.name || detail.category?.name || "Page Details";
    const rawDescription = detail.description
        ? stripHtml(detail.description)
        : `Learn more about ${title} on Digital Book of India, Bharat's premium verified digital directory.`;
    const description = rawDescription.length > 160 ? `${rawDescription.slice(0, 157)}...` : rawDescription;

    return {
        title,
        description,
        alternates: { canonical: url },
    };
}

export default async function DetailPage({ params }: { params: Params }) {
    const { id } = await params;
    const customRoute = getCustomPageRoute(id);
    if (customRoute) permanentRedirect(customRoute);
    const { detail, missing } = await getPageDetail(id);
    if (missing) notFound();
    return <DetailClient initialDetail={detail as any} />;
}
