"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const API = process.env.NEXT_PUBLIC_API_URL || "/api";

interface Review {
    _id: string;
    name: string;
    rating: number;
    comment?: string;
    createdAt: string;
}

interface Summary {
    reviews: Review[];
    total: number;
    average: number;
    breakdown: { star: number; count: number }[];
}

function Stars({ value, size = 16 }: { value: number; size?: number }) {
    return (
        <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
                <Star
                    key={n}
                    size={size}
                    className={n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-slate-100 text-slate-300"}
                />
            ))}
        </span>
    );
}

export default function BusinessReviews({ businessId, businessName }: { businessId: string; businessName: string }) {
    const [data, setData] = useState<Summary | null>(null);
    const [loading, setLoading] = useState(true);
    const [showAll, setShowAll] = useState(false);

    const auth = useAuth();
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState("");
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        try {
            const res = await fetch(`${API}/business/public/${businessId}/reviews`);
            const json = await res.json();
            if (json.success) setData(json.data);
        } catch {
            /* keep empty state */
        } finally {
            setLoading(false);
        }
    }, [businessId]);

    useEffect(() => {
        load();
    }, [load]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (!rating) return setError("Please choose a star rating.");
        setSending(true);
        try {
            const res = await fetch(`${API}/business/public/${businessId}/reviews`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ rating, comment }),
            });
            const json = await res.json();
            if (json.success) {
                setSent(true);
                setRating(0);
                setComment("");
                load();
            } else {
                setError(res.status === 401 ? "Please log in to write a review." : json.error || "Could not post your review. Please try again.");
            }
        } catch {
            setError("Could not connect. Please try again.");
        } finally {
            setSending(false);
        }
    };

    const total = data?.total || 0;
    const reviews = data?.reviews || [];
    const shown = showAll ? reviews : reviews.slice(0, 4);
    const field =
        "w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all";

    return (
        <section id="reviews" className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs scroll-mt-28">
            <div className="flex items-center gap-3 mb-6">
                <div className="h-6 w-1.5 rounded-full bg-[#2563eb]" />
                <h3 className="text-lg md:text-xl font-black uppercase tracking-wider text-[#0d1d3a]">Ratings &amp; Reviews</h3>
            </div>

            {loading ? (
                <div className="py-10 flex justify-center">
                    <Loader2 className="animate-spin text-[#2563eb]" />
                </div>
            ) : (
                <>
                    {/* Summary */}
                    {total > 0 ? (
                        <div className="grid sm:grid-cols-[180px_1fr] gap-6 items-center mb-8">
                            <div className="text-center rounded-2xl bg-amber-50 border border-amber-100 py-5">
                                <p className="text-5xl font-black text-[#0d1d3a]">{data?.average.toFixed(1)}</p>
                                <div className="mt-1 flex justify-center">
                                    <Stars value={data?.average || 0} size={18} />
                                </div>
                                <p className="mt-1 text-xs font-bold text-slate-500">
                                    {total} {total === 1 ? "review" : "reviews"}
                                </p>
                            </div>
                            <div className="space-y-1.5">
                                {data?.breakdown.map(({ star, count }) => (
                                    <div key={star} className="flex items-center gap-3 text-xs font-bold text-slate-500">
                                        <span className="w-8 shrink-0">{star} ★</span>
                                        <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-amber-400"
                                                style={{ width: `${total ? (count / total) * 100 : 0}%` }}
                                            />
                                        </div>
                                        <span className="w-6 text-right">{count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <p className="mb-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-6 text-center text-sm font-semibold text-slate-500">
                            No reviews yet. Be the first to review {businessName}.
                        </p>
                    )}

                    {/* List */}
                    {shown.length > 0 && (
                        <ul className="space-y-4 mb-8">
                            {shown.map((r) => (
                                <li key={r._id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="w-9 h-9 rounded-full bg-[#2563eb] text-white text-sm font-black flex items-center justify-center shrink-0">
                                                {r.name.charAt(0).toUpperCase()}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-sm font-black text-[#0d1d3a] truncate">{r.name}</p>
                                                <Stars value={r.rating} size={13} />
                                            </div>
                                        </div>
                                        <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                                            {new Date(r.createdAt).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </span>
                                    </div>
                                    {r.comment && <p className="mt-3 text-sm leading-relaxed text-slate-600">{r.comment}</p>}
                                </li>
                            ))}
                            {reviews.length > 4 && (
                                <button
                                    type="button"
                                    onClick={() => setShowAll((v) => !v)}
                                    className="text-sm font-bold text-[#2563eb] hover:underline cursor-pointer"
                                >
                                    {showAll ? "Show fewer reviews" : `Show all ${reviews.length} reviews`}
                                </button>
                            )}
                        </ul>
                    )}

                    {/* Write a review */}
                    <div className="border-t border-slate-100 pt-6">
                        <h4 className="text-base font-black text-[#0d1d3a] mb-4">Write a review</h4>
                        {!auth.loading && !auth.isLoggedIn ? (
                            <div className="rounded-2xl border border-blue-100 bg-blue-50/60 px-5 py-6 text-center">
                                <p className="text-sm font-bold text-[#0d1d3a]">Please log in to write a review.</p>
                                <Link
                                    href={`/login?redirect=${encodeURIComponent(typeof window !== "undefined" ? window.location.pathname + "#reviews" : "/")}`}
                                    className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-black text-sm uppercase tracking-wider px-8 py-3 shadow-md shadow-blue-500/20 transition-all"
                                >
                                    Login to continue
                                </Link>
                            </div>
                        ) : sent ? (
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-5 text-center">
                                <CheckCircle2 className="mx-auto mb-2 text-emerald-600" size={30} />
                                <p className="font-black text-emerald-800">Thank you for your review!</p>
                                <button
                                    type="button"
                                    onClick={() => setSent(false)}
                                    className="mt-2 text-sm font-bold text-emerald-700 underline cursor-pointer"
                                >
                                    Write another review
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={submit} className="grid gap-4">
                                <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
                                    {[1, 2, 3, 4, 5].map((n) => (
                                        <button
                                            key={n}
                                            type="button"
                                            aria-label={`${n} star${n > 1 ? "s" : ""}`}
                                            onMouseEnter={() => setHover(n)}
                                            onClick={() => setRating(n)}
                                            className="p-0.5 cursor-pointer"
                                        >
                                            <Star
                                                size={30}
                                                className={
                                                    n <= (hover || rating)
                                                        ? "fill-amber-400 text-amber-400"
                                                        : "fill-slate-100 text-slate-300"
                                                }
                                            />
                                        </button>
                                    ))}
                                    <span className="ml-2 text-sm font-bold text-slate-500">{rating ? `${rating}/5` : "Tap to rate"}</span>
                                </div>
                                <p className="text-xs font-semibold text-slate-500">
                                    Posting as <span className="text-slate-800">{auth.user?.name || auth.user?.businessName || "your account"}</span>
                                </p>
                                <textarea
                                    className={`${field} h-28 py-3 resize-none`}
                                    placeholder="Share your experience (optional)"
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    maxLength={1000}
                                />
                                {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white font-black text-sm uppercase tracking-wider px-8 py-3.5 shadow-md shadow-blue-500/20 transition-all cursor-pointer sm:w-fit"
                                >
                                    {sending && <Loader2 size={16} className="animate-spin" />}
                                    {sending ? "Posting..." : "Post Review"}
                                </button>
                            </form>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}
