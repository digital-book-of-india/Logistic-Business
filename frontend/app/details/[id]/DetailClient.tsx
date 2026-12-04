


"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import BusinessGrowthFunnel from "@/components/BusinessGrowthFunnel";
import { Loader2, ArrowRight, ArrowLeft, Crown } from "lucide-react";
import Link from "next/link";
import { getImageUrl } from "@/lib/image-utils";
import { splitDescription } from "@/lib/split-description";

interface PageDetail {
    _id: string;
    description: string;
    image: string;
    category: { name: string; icon?: string };
    subcategory?: { name: string };
}


export default function DetailClient({ initialDetail }: { initialDetail?: PageDetail | null }) {
    const { id } = useParams();
    const router = useRouter();
    const [detail, setDetail] = useState<PageDetail | null>(initialDetail ?? null);
    const [loading, setLoading] = useState(!initialDetail);
    const [error, setError] = useState(false);
    const [showFunnel, setShowFunnel] = useState(false);

    const { cleanDescription, extractedTable } = splitDescription(detail?.description);

    useEffect(() => {
        const fetchDetail = async () => {
            const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";
            try {
                const res = await fetch(`${API}/page-details/${id}`);
                const data = await res.json();
                if (data.success && data.data) {
                    setDetail(data.data);
                } else {
                    if (!initialDetail) setError(true);
                }
            } catch (err) {
                console.error("Failed to fetch detail:", err);
                if (!initialDetail) setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchDetail();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            </div>
        );
    }

    if (error || !detail) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center text-[#1B3358] p-4">
                <h1 className="text-4xl font-display font-bold mb-4">404</h1>
                <p className="text-slate-500 mb-8">Information not found.</p>
                <Link href="/" className="bg-[#1B3358] text-white px-8 py-3 rounded-full font-bold hover:opacity-90 transition-all">
                    Return Home
                </Link>
            </div>
        );
    }

    const title = detail.subcategory?.name || detail.category.name;
    const isBadgeListing = /badge\s*listing/i.test(title);

    return (
        <div className="min-h-screen bg-white relative overflow-hidden">
            <div className="absolute -top-16 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <div className="absolute top-1/3 -left-32 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <div className="absolute bottom-24 -left-16 w-40 h-40 sm:w-56 sm:h-56 bg-blue-50 rounded-full pointer-events-none" />
            <Navbar />

            

            <main className="pt-24 relative z-10">
                <div className="container mx-auto px-4 max-w-7xl">
                    <div className="py-8 px-6 sm:px-12 mb-16">

                        {/* Back */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <button
                                onClick={() => router.back()}
                                className="inline-flex items-center gap-2 bg-[#1B3358] text-white text-xs font-semibold px-4 py-2 rounded-full mb-8 hover:opacity-90 transition-opacity"
                            >
                                <ArrowLeft size={14} />
                                Back
                            </button>
                        </motion.div>

                        {/* Hero */}
                        <div className="text-center mb-10 space-y-3">
                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-3xl sm:text-5xl font-display font-bold text-[#1B3358] leading-tight"
                            >
                                {title}
                            </motion.h1>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-blue-500"
                            >
                                <span>Solutions</span>
                                <span className="text-blue-300">&middot;</span>
                                <span>Verified Data</span>
                                <span className="text-blue-300">&middot;</span>
                                <span>High Intensity</span>
                            </motion.div>
                        </div>

                        {/* CMS Content */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="elite-prose"
                            dangerouslySetInnerHTML={{ __html: cleanDescription }}
                        />
                    </div>
                </div>

                {/* Extracted Table */}
                {extractedTable && (
                    <div className="container mx-auto px-4 max-w-7xl mb-16">
                        <div className="px-6 sm:px-12">
                            <div className="elite-table-wrap bg-white rounded-2xl overflow-hidden shadow-[0_4px_24px_rgba(15,23,42,0.06)] border border-slate-100 overflow-x-auto">
                                <div
                                    dangerouslySetInnerHTML={{
                                        __html: extractedTable.replace(/<table/g, '<table style="min-width: 560px; width: 100%;"')
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* CTA / Interactive Funnel */}
                {!showFunnel ? (
                    <div className="relative bg-slate-100 py-16 sm:py-20 w-full overflow-hidden">
                        <div
                            className="absolute top-0 left-0 w-0 h-0 pointer-events-none"
                            style={{ borderTop: "70px solid #1B3358", borderRight: "70px solid transparent" }}
                        />
                        <div
                            className="absolute bottom-0 right-0 w-0 h-0 pointer-events-none"
                            style={{ borderBottom: "90px solid #1B3358", borderLeft: "90px solid transparent" }}
                        />
                        <div className="absolute -top-10 right-16 w-40 h-40 bg-blue-100/60 rounded-full pointer-events-none" />
                        <div className="absolute bottom-10 -right-10 w-32 h-32 bg-blue-100/60 rounded-full pointer-events-none" />
                        <div
                            className="absolute bottom-10 left-10 w-20 h-20 pointer-events-none opacity-60"
                            style={{
                                backgroundImage: "radial-gradient(circle, #94a3b8 1.5px, transparent 1.5px)",
                                backgroundSize: "10px 10px",
                            }}
                        />

                        <div className="container mx-auto px-4 max-w-7xl text-center relative z-10">
                            <span className="inline-flex items-center gap-2 bg-blue-100 text-[#1B3358] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
                                <Crown size={14} className="text-amber-500" />
                                Interactive Strategy
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#1B3358] mb-4">
                                Grow Your Business Smarter
                            </h2>
                            <p className="text-gray-500 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
                                Answer a few quick questions to get a personalized growth plan tailored to your goals.
                            </p>
                            <button
                                onClick={() => setShowFunnel(true)}
                                className="inline-flex items-center gap-3 bg-[#1B3358] text-white font-bold uppercase tracking-widest text-sm px-8 py-4 rounded-full hover:opacity-90 transition-opacity"
                            >
                                Start Analysis
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <BusinessGrowthFunnel aspect={title} />
                )}
            </main>

            <Footer />

            <style jsx global>{`
                .elite-prose h2 {
                    font-family: var(--font-display, inherit);
                    font-weight: 700;
                    color: #1B3358;
                    font-size: 1.5rem;
                    margin-top: 2rem;
                    margin-bottom: 1rem;
                }
                @media (min-width: 640px) {
                    .elite-prose h2 { font-size: 1.875rem; }
                }
                .elite-prose h3 {
                    font-weight: 700;
                    color: #2563eb;
                    font-size: 1.125rem;
                    margin-top: 1rem;
                    margin-bottom: 0.75rem;
                }
                @media (min-width: 640px) {
                    .elite-prose h3 { font-size: 1.25rem; }
                }
                .elite-prose p, .elite-prose li {
                    color: #3b82f6;
                    font-size: 0.9375rem;
                    line-height: 1.7;
                    margin-bottom: 0.75rem;
                }
                @media (min-width: 640px) {
                    .elite-prose p, .elite-prose li { font-size: 1rem; }
                }
                .elite-prose strong, .elite-prose b {
                    color: #1B3358;
                    font-weight: 700;
                }
                .elite-prose a {
                    color: #2563eb;
                    text-decoration: underline;
                }
                .elite-prose ul, .elite-prose ol {
                    padding-left: 1.25rem;
                    margin-bottom: 1rem;
                }
                .elite-table-wrap table {
                    border-collapse: collapse;
                }
                .elite-table-wrap thead tr {
                    background: #1B3358;
                }
                .elite-table-wrap thead th {
                    color: #fff;
                    font-weight: 600;
                    font-size: 0.75rem;
                    text-align: left;
                    padding: 0.75rem 1.5rem;
                    text-transform: uppercase;
                }
                .elite-table-wrap thead th .th-icon {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                .elite-table-wrap thead th svg {
                    flex-shrink: 0;
                }
                .elite-table-wrap tbody td {
                    padding: 0.75rem 1.5rem;
                    font-size: 0.875rem;
                    color: #64748b;
                    border-bottom: 1px solid #f1f5f9;
                }
                .elite-table-wrap tbody td strong {
                    color: #1B3358;
                    font-weight: 600;
                }
                .elite-table-wrap tbody td .td-icon {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.625rem;
                    color: #1B3358;
                }
                .elite-table-wrap tbody td svg {
                    flex-shrink: 0;
                }
                .elite-table-wrap tbody tr:nth-child(even) {
                    background: #f8fafc;
                }
            `}</style>
        </div>
    );
}












