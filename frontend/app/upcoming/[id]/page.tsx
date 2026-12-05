import type { Metadata } from "next";
import { notFound } from "next/navigation";
import UpcomingDetailClient from "./UpcomingDetailClient";

import { SITE_URL } from "@/lib/schema";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

interface UpcomingDetailData {
    _id: string;
    title?: string;
    description?: string;
}

// `missing` is set only when the API explicitly answers 404 — a confirmed
// deleted/invalid record, which must return a real HTTP 404 so Google drops it
// instead of flagging a Soft 404. A transient failure (5xx / network / malformed
// body) keeps the indexable fallback so a backend blip during a crawl never
// deindexes a live page.
async function getUpcomingDetail(
    id: string
): Promise<{ detail: UpcomingDetailData | null; missing: boolean }> {
    try {
        const res = await fetch(`${API_URL}/upcoming-categories/${id}`, {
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
    const { detail, missing } = await getUpcomingDetail(id);
    if (missing) notFound();
    const url = `${SITE_URL}/upcoming/${id}`;

    if (!detail) {
        return {
            title: "Upcoming Feature Details",
            description:
                "Preview an upcoming Pincode Partner logistics feature and register early interest in this soon-to-launch category.",
            alternates: { canonical: url },
        robots: { index: true, follow: true },
        };
    }

    const title = detail.title || "Upcoming Feature Details";
    const rawDescription = detail.description
        ? stripHtml(detail.description)
        : `Preview the upcoming "${title}" category on Pincode Partner's logistics network and register early interest before launch.`;
    const description = rawDescription.length > 160 ? `${rawDescription.slice(0, 157)}...` : rawDescription;

    return {
        title,
        description,
        alternates: { canonical: url },
    };
}

export default async function UpcomingDetailPage({ params }: { params: Params }) {
    const { id } = await params;
    const { detail, missing } = await getUpcomingDetail(id);
    if (missing) notFound();
    return <UpcomingDetailClient initialDetail={detail as any} />;
}
