



"use client";

import { motion } from "framer-motion";
import { Newspaper, ExternalLink, Search, Sparkles, Clock, Globe, ArrowDown, CheckCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface NewsItem {
    title: string;
    description: string;
    banner: string;
    link: string;
    pubDate: string;
    source?: string;
}

const PAGE_SIZE = 12;

export default function NewsPageClient() {
    const [mounted, setMounted] = useState(false);
    const [news, setNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState("");
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const API = process.env.NEXT_PUBLIC_API_URL;

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const res = await fetch(`${API}/news`);
                const data = await res.json();
                if (data.success && data.data) {
                    setNews(data.data);
                } else {
                    setError("Could not load news right now.");
                }
            } catch (err) {
                setError("Could not load news right now.");
            } finally {
                setLoading(false);
            }
        };
        fetchNews();
    }, [API]);

    const sorted = useMemo(
        () => [...news].sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()),
        [news]
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return sorted;
        return sorted.filter(
            (item) =>
                item.title.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                (item.source || "").toLowerCase().includes(q)
        );
    }, [sorted, query]);

    const visible = filtered.slice(0, visibleCount);
    const hasMore = visibleCount < filtered.length;

    return (
        <div 
            suppressHydrationWarning
            className="min-h-screen bg-white relative overflow-hidden select-none text-[#0b192c] font-sans antialiased"
        >
            {/* Safe Client Only Cursor Glow */}
            {mounted && <CursorGlow />}

            {/* Ambient Background Circles Matching Verified Listings, Community & Mapping Plans */}
            <div className="absolute -top-12 -right-14 w-60 sm:w-80 h-60 sm:h-80 rounded-full bg-[#cadbec]/75 pointer-events-none -z-0" />
            <div className="absolute top-[24%] -left-20 w-64 sm:w-88 h-64 sm:h-88 rounded-full bg-[#d2e2f0]/65 pointer-events-none -z-0" />
            <div className="absolute top-[52%] -right-24 w-68 sm:w-92 h-68 sm:h-92 rounded-full bg-[#d6e5f3]/65 pointer-events-none -z-0" />
            <div className="absolute bottom-16 -left-16 w-52 sm:w-72 h-52 sm:h-72 rounded-full bg-[#cee0f0]/60 pointer-events-none -z-0" />

            <Navbar />

            <main className="pt-28 sm:pt-36 lg:pt-40 pb-24 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    
                    {/* Top Decorative Rule & Subtitle Header */}
                    <div className="flex items-center justify-center gap-4 sm:gap-8 mb-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-300 to-blue-500" />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center px-4"
                        >
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#1d4ed8] shadow-xs">
                                <Sparkles size={12} className="text-amber-500 fill-amber-500" />
                                <span>REAL-TIME DISPATCH</span>
                            </span>
                        </motion.div>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-blue-300 to-blue-500" />
                    </div>

                    {/* Hero Header Section */}
                    <div className="text-center mb-12 sm:mb-16 space-y-3.5 max-w-4xl mx-auto">
                        <motion.h1 
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-3xl sm:text-5xl lg:text-[54px] font-display font-black text-[#0b192c] uppercase tracking-tight leading-[1.12]"
                        >
                            Business <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">News</span>
                        </motion.h1>

                        <motion.p 
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-sm sm:text-base lg:text-[17px] text-slate-600 max-w-2xl mx-auto leading-[1.8] font-medium"
                        >
                            Live business, market, and enterprise dispatches from across India. Verified headlines direct from prime domestic networks.
                        </motion.p>
                    </div>

                    {/* Elevated Search Bar */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="max-w-2xl mx-auto mb-14 relative"
                    >
                        <div className="relative flex items-center rounded-2xl sm:rounded-full bg-white border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)] hover:border-blue-400 focus-within:border-blue-500 focus-within:shadow-[0_12px_36px_rgba(37,99,235,0.12)] transition-all overflow-hidden p-1.5">
                            <div className="pl-4 pr-2 text-slate-400">
                                <Search size={20} className="text-[#2563eb]" />
                            </div>
                            <Input
                                type="text"
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    setVisibleCount(PAGE_SIZE);
                                }}
                                placeholder="Search news by title, market topic, or source..."
                                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-xs sm:text-sm font-semibold text-[#0b192c] placeholder:text-slate-400 h-11 bg-transparent px-2"
                            />
                            {query && (
                                <button 
                                    onClick={() => setQuery("")}
                                    className="px-3 py-1 text-[11px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-wider transition-colors"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </motion.div>

                    {/* Content Feed Section */}
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="rounded-[2.2rem] border border-slate-200/80 bg-white p-5 space-y-4 shadow-sm">
                                    <Skeleton className="aspect-[16/10] w-full rounded-2xl bg-slate-100" />
                                    <Skeleton className="h-4 w-1/3 rounded-md bg-slate-100" />
                                    <Skeleton className="h-6 w-full rounded-md bg-slate-100" />
                                    <Skeleton className="h-10 w-full rounded-md bg-slate-100" />
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-center py-20 bg-white rounded-[2.5rem] border border-slate-200/90 shadow-sm max-w-lg mx-auto p-8">
                            <p className="text-rose-600 font-bold text-base mb-2">{error}</p>
                            <p className="text-xs text-slate-500 font-medium">Please check your network connection or try refreshing the page.</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-[2.5rem] border border-slate-200/90 shadow-sm max-w-lg mx-auto p-8">
                            <p className="text-[#0b192c] font-black text-lg mb-2">No matching news found</p>
                            <p className="text-xs text-slate-500 font-medium">No updates matched your search query &ldquo;{query}&rdquo;. Try another topic or clear the search.</p>
                        </div>
                    ) : (
                        <>
                            {/* 3D Elevated Cards Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8">
                                {visible.map((item, index) => (
                                    <motion.div
                                        key={`${item.link}-${index}`}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.45, delay: (index % 6) * 0.06 }}
                                        whileHover={{ y: -6, scale: 1.015 }}
                                        className="rounded-[2.2rem] border border-slate-200/90 bg-gradient-to-b from-white via-white to-[#fbfdff] hover:border-blue-400 shadow-[0_10px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_45px_rgba(37,99,235,0.12)] transition-all duration-300 group relative flex flex-col justify-between overflow-hidden cursor-pointer"
                                    >
                                        {/* Ambient Corner Glow on Hover */}
                                        <div className="absolute -right-10 -top-10 w-28 h-28 bg-blue-100/50 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                                        <a
                                            href={item.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block h-full flex flex-col justify-between"
                                        >
                                            <div>
                                                {/* Image Banner */}
                                                <div className="aspect-[16/10] overflow-hidden relative rounded-t-[2.1rem]">
                                                    <Image
                                                        src={item.banner}
                                                        alt={item.title}
                                                        fill
                                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                        className="object-cover transition-transform duration-700 group-hover:scale-108"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=2070&auto=format&fit=crop";
                                                        }}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                                                    
                                                    {item.source && (
                                                        <div className="absolute top-3.5 left-3.5">
                                                            <span className="bg-[#0b192c]/90 backdrop-blur-md text-white text-[8.5px] font-black uppercase px-3 py-1 rounded-full border border-white/20 tracking-widest shadow-md flex items-center gap-1.5">
                                                                <Globe size={10} className="text-blue-400" />
                                                                {item.source}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Content Details */}
                                                <div className="p-6">
                                                    <div className="flex items-center gap-1.5 mb-3 text-slate-500">
                                                        <Clock size={12} className="text-[#2563eb]" />
                                                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                                                            {new Date(item.pubDate).toLocaleString('en-IN', {
                                                                day: 'numeric',
                                                                month: 'short',
                                                                year: 'numeric'
                                                            })}
                                                        </span>
                                                    </div>

                                                    <h3 className="text-base sm:text-[17px] font-display font-black text-[#0b192c] leading-snug line-clamp-2 group-hover:text-[#2563eb] transition-colors mb-2.5">
                                                        {item.title}
                                                    </h3>

                                                    <p className="text-slate-600 text-xs sm:text-[13px] line-clamp-2 leading-[1.7] font-medium">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Bottom Card Action Footer */}
                                            <div className="px-6 pb-6 pt-2">
                                                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-black text-[#2563eb] uppercase tracking-wider">
                                                    <span>Read Full Story</span>
                                                    <span className="flex items-center gap-1 group-hover:translate-x-1.5 transition-transform">
                                                        <ExternalLink size={13} />
                                                    </span>
                                                </div>
                                            </div>
                                        </a>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Elevated 3D Load More Section */}
                            <div className="mt-14 sm:mt-18 flex flex-col items-center justify-center gap-3.5">
                                {hasMore ? (
                                    <>
                                        <motion.div
                                            whileHover={{ y: -4, scale: 1.02 }}
                                            whileTap={{ scale: 0.96 }}
                                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                                            className="group"
                                        >
                                            <Button
                                                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                                                size="lg"
                                                className="rounded-2xl h-14 px-10 font-display font-black text-xs uppercase tracking-wider bg-[#2563eb] hover:bg-blue-700 text-white shadow-[0_12px_28px_rgba(37,99,235,0.28)] hover:shadow-[0_18px_38px_rgba(37,99,235,0.4)] transition-all flex items-center gap-3 border border-blue-400/40 relative overflow-hidden cursor-pointer"
                                            >
                                                <span>Load More News</span>
                                                <ArrowDown size={15} className="group-hover:translate-y-1 transition-transform" />
                                            </Button>
                                        </motion.div>

                                        {/* Progress indicator */}
                                        <span className="text-[11px] font-bold text-slate-400 tracking-wider">
                                            Showing <strong className="text-[#0b192c] font-black">{visible.length}</strong> of <strong className="text-[#0b192c] font-black">{filtered.length}</strong> updates
                                        </span>
                                    </>
                                ) : (
                                    filtered.length > PAGE_SIZE && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-slate-50 border border-slate-200/90 text-slate-500 text-xs font-bold tracking-wide shadow-xs"
                                        >
                                            <CheckCircle2 size={14} className="text-emerald-500" />
                                            <span>You&apos;re all caught up with the latest updates</span>
                                        </motion.div>
                                    )
                                )}
                            </div>
                        </>
                    )}

                </div>
            </main>

            <Footer />
        </div>
    );
}