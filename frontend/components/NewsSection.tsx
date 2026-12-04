


"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Calendar, ArrowRight, TrendingUp, Rocket, Landmark, Factory } from "lucide-react";
import React, { useRef, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

interface NewsItem {
    title: string;
    description: string;
    banner: string;
    link: string;
    category: string;
    pubDate: string;
    source?: string;
}

const NEWS_TOPICS = [
    { label: "Markets & Finance", icon: TrendingUp },
    { label: "Startups & Funding", icon: Rocket },
    { label: "Policy & Economy", icon: Landmark },
    { label: "Industry Updates", icon: Factory },
];

export default function NewsSection() {
    const scrollRef = useRef<HTMLDivElement>(null);

    const [isInteracting, setIsInteracting] = useState(false);
    const [news, setNews] = useState<NewsItem[]>([]);
    const [newsLoading, setNewsLoading] = useState(true);
    const [activeDot, setActiveDot] = useState(0);
    const API = process.env.NEXT_PUBLIC_API_URL;

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const res = await fetch(`${API}/news`);
                const data = await res.json();
                if (data.success && data.data) {
                    setNews(data.data);
                }
            } catch (err) {
                console.error("Failed to fetch news for section:", err);
            } finally {
                setNewsLoading(false);
            }
        };

        fetchNews();
    }, [API]);

    const TICKER_SIZE = 8;
    const tickerNews = [...news]
        .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime())
        .slice(0, TICKER_SIZE);

    let allNews = [...tickerNews];
    if (allNews.length > 0) {
        while (allNews.length < 12) {
            allNews = [...allNews, ...tickerNews];
        }
        allNews = [...allNews, ...allNews];
    }

    // Auto-scroll loop with pause on hover/touch
    useEffect(() => {
        const scrollContainer = scrollRef.current;
        if (!scrollContainer || isInteracting || allNews.length === 0) return;

        let animationFrameId: number;
        const FRAME_INTERVAL = 1000 / 30;
        let lastFrameTime = 0;

        const scroll = (time: number) => {
            animationFrameId = requestAnimationFrame(scroll);
            if (time - lastFrameTime < FRAME_INTERVAL) return;
            lastFrameTime = time;

            if (scrollContainer.scrollLeft >= scrollContainer.scrollWidth / 2) {
                scrollContainer.scrollLeft = 0;
            } else {
                scrollContainer.scrollLeft += 0.8;
            }

            const maxScroll = scrollContainer.scrollWidth - scrollContainer.clientWidth;
            if (maxScroll > 0) {
                const progress = (scrollContainer.scrollLeft % (scrollContainer.scrollWidth / 2)) / (scrollContainer.scrollWidth / 2);
                setActiveDot(Math.min(3, Math.floor(progress * 4)));
            }
        };

        const handleVisibility = () => {
            if (document.hidden) {
                cancelAnimationFrame(animationFrameId);
            } else {
                lastFrameTime = 0;
                animationFrameId = requestAnimationFrame(scroll);
            }
        };
        document.addEventListener("visibilitychange", handleVisibility);

        animationFrameId = requestAnimationFrame(scroll);
        return () => {
            cancelAnimationFrame(animationFrameId);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, [isInteracting, allNews]);

    const handleManualScroll = (direction: "left" | "right") => {
        if (!scrollRef.current) return;
        const scrollAmount = 300;
        scrollRef.current.scrollBy({
            left: direction === "left" ? -scrollAmount : scrollAmount,
            behavior: "smooth"
        });
    };

    const formatDate = (dateStr: string) => {
        try {
            return new Date(dateStr).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
        } catch {
            return dateStr;
        }
    };

    if (newsLoading) {
        return (
            <section className="py-5 sm:py-7 lg:py-8 bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] overflow-hidden" id="news">
                <div className="container mx-auto px-4 max-w-[1440px]">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
                        <div className="lg:col-span-6 space-y-4">
                            <Skeleton className="h-6 w-32 rounded-full" />
                            <Skeleton className="h-12 w-3/4 rounded-xl" />
                            <Skeleton className="h-14 w-full rounded-xl" />
                            <Skeleton className="h-10 w-36 rounded-full" />
                        </div>
                        <div className="lg:col-span-6">
                            <Skeleton className="w-full aspect-[1.8/1] rounded-3xl" />
                        </div>
                    </div>
                    <div className="flex gap-5 overflow-hidden">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="w-[280px] shrink-0">
                                <Skeleton className="h-40 w-full rounded-2xl mb-3" />
                                <Skeleton className="h-4 w-20 rounded mb-2" />
                                <Skeleton className="h-5 w-full rounded mb-2" />
                                <Skeleton className="h-4 w-28 rounded" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (news.length === 0) return null;

    return (
        <section 
            className="py-5 sm:py-7 lg:py-8 bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] relative overflow-hidden select-none" 
            id="news"
        >
            {/* Ambient Background Lighting */}
            <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/2 left-[5%] -translate-y-1/2 w-[480px] h-[480px] rounded-full bg-[#cce1f8]/45 blur-[130px] pointer-events-none -z-0" />
            <div className="absolute top-1/3 right-[5%] w-[450px] h-[450px] rounded-full bg-[#dbe8f7]/55 blur-[130px] pointer-events-none -z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                
                {/* TOP ROW: Content Left + Pro 3D Interactive Newspaper Showcase Right */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center mb-6 sm:mb-8">
                    
                    {/* Content Column */}
                    <motion.div 
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55 }}
                        className="lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left"
                    >
                        {/* Sub-Header Pill */}
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 border border-slate-200/90 shadow-sm text-[10px] font-black uppercase tracking-widest text-slate-700 mb-4">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb]" />
                            Latest Updates
                        </div>

                        {/* Title */}
                        <h2 className="text-3xl sm:text-5xl lg:text-[50px] font-black tracking-tight text-[#0d1d3a] font-display leading-[1.1]">
                            Business <span className="text-[#2563eb]">News</span>
                        </h2>

                        {/* Subtitle */}
                        <p className="mt-3.5 text-sm sm:text-base lg:text-[15.5px] font-medium text-slate-600 max-w-xl leading-[1.7] mx-auto lg:mx-0">
                            Latest business updates, industry insights and market trends from across India — curated daily so you never miss what matters for your business.
                        </p>

                        {/* Topics covered */}
                        <ul className="mt-4 flex flex-wrap justify-center lg:justify-start gap-2">
                            {NEWS_TOPICS.map(({ label, icon: Icon }) => (
                                <li
                                    key={label}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 border border-slate-200/90 shadow-sm text-[11.5px] font-bold text-slate-700"
                                >
                                    <Icon size={13} className="text-[#2563eb]" strokeWidth={2.4} />
                                    {label}
                                </li>
                            ))}
                        </ul>

                        {/* Latest headline teaser */}
                        {tickerNews[0] && (
                            <a
                                href={tickerNews[0].link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group mt-5 w-full max-w-xl text-left flex items-start gap-3 p-3.5 rounded-2xl bg-white/90 hover:bg-white border border-slate-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(37,99,235,0.14)] transition-all duration-300"
                            >
                                <span className="shrink-0 mt-0.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e8f1fc] text-[#2563eb] text-[9.5px] font-black uppercase tracking-wider">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb] animate-pulse" />
                                    Top story
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-[13px] sm:text-sm font-bold text-[#0d1d3a] group-hover:text-[#2563eb] transition-colors line-clamp-2 leading-snug">
                                        {tickerNews[0].title}
                                    </span>
                                    <span className="flex items-center gap-1.5 mt-1.5 text-[11px] text-slate-400 font-medium">
                                        <Calendar size={12} />
                                        {formatDate(tickerNews[0].pubDate)}
                                    </span>
                                </span>
                            </a>
                        )}

                        {/* Explore More CTA Button */}
                        <div className="mt-6">
                            <Link
                                href="/news"
                                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1b3b7a] hover:bg-[#152e60] text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-[0_8px_20px_rgba(27,59,122,0.28)] hover:shadow-[0_12px_24px_rgba(27,59,122,0.38)] hover:translate-x-0.5 active:scale-95 transition-all duration-300"
                            >
                                <span>Explore More</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </motion.div>

                    {/* Newspaper Artwork Column — gentle float only, no tilt / zoom on hover or click */}
                    <div className="lg:col-span-6 relative w-full flex items-center justify-center lg:justify-end mt-2 lg:mt-0">
                        <div className="absolute w-[90%] h-[90%] rounded-full bg-blue-400/25 blur-[105px] pointer-events-none -z-0" />

                        <motion.div
                            animate={{ y: [-4, 4, -4] }}
                            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                            className="relative w-full max-w-[640px] h-[240px] sm:h-[320px] md:h-[360px] lg:h-[380px] pointer-events-none"
                        >
                            <Image
                                src="/assets/business-newspaper1.webp"
                                alt="Business News Daily Digest"
                                fill
                                className="object-contain drop-shadow-[0_24px_50px_rgba(30,58,138,0.22)]"
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 700px"
                            />
                        </motion.div>
                    </div>

                </div>

                {/* BOTTOM ROW: Smooth Horizontal Track with Arrows */}
                <div 
                    className="relative group/slider mt-2"
                    onMouseEnter={() => setIsInteracting(true)}
                    onMouseLeave={() => setIsInteracting(false)}
                    onTouchStart={() => setIsInteracting(true)}
                    onTouchEnd={() => setIsInteracting(false)}
                >
                    {/* Left Scroll Button */}
                    <button
                        onClick={() => handleManualScroll("left")}
                        aria-label="Scroll left"
                        className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 border border-slate-200/90 shadow-md flex items-center justify-center text-slate-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all"
                    >
                        <ChevronLeft size={18} />
                    </button>

                    {/* Right Scroll Button */}
                    <button
                        onClick={() => handleManualScroll("right")}
                        aria-label="Scroll right"
                        className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 border border-slate-200/90 shadow-md flex items-center justify-center text-slate-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all"
                    >
                        <ChevronRight size={18} />
                    </button>

                    {/* News Cards Track */}
                    <div 
                        ref={scrollRef}
                        className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-hide py-3 px-1 scroll-smooth"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                        {allNews.map((item, index) => (
                            <div
                                key={`${item.title}-${index}`}
                                className="w-[240px] sm:w-[270px] lg:w-[285px] shrink-0"
                            >
                                <a 
                                    href={item.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group block h-full rounded-2xl p-2.5 sm:p-3 bg-white/90 hover:bg-white backdrop-blur-md border border-slate-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(37,99,235,0.14)] hover:-translate-y-1 transition-all duration-300"
                                >
                                    {/* News Banner */}
                                    <div className="aspect-[1.75/1] w-full rounded-xl overflow-hidden relative mb-3 bg-slate-100">
                                        {item.banner ? (
                                            <Image
                                                src={item.banner}
                                                alt={item.title}
                                                fill
                                                sizes="285px"
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).style.display = "none";
                                                }}
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400 text-xs">
                                                News
                                            </div>
                                        )}
                                    </div>

                                    {/* Category Pill */}
                                    <div className="mb-2">
                                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#e8f1fc] text-[#2563eb] text-[9.5px] font-bold uppercase tracking-wider">
                                            {item.category || "Updates"}
                                        </span>
                                    </div>

                                    {/* Title */}
                                    <h3 className="text-xs sm:text-sm font-bold text-[#0d1d3a] group-hover:text-[#2563eb] transition-colors line-clamp-2 leading-snug">
                                        {item.title}
                                    </h3>

                                    {/* Date */}
                                    <div className="flex items-center gap-1.5 mt-3 text-[11px] text-slate-400 font-medium">
                                        <Calendar size={12} className="text-slate-400" />
                                        <span>{formatDate(item.pubDate)}</span>
                                    </div>
                                </a>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Pagination Dots */}
                <div className="flex items-center justify-center gap-1.5 mt-6">
                    {[0, 1, 2, 3].map((dot) => (
                        <span 
                            key={dot}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                activeDot === dot ? "w-5 bg-[#2563eb]" : "w-1.5 bg-slate-300"
                            }`}
                        />
                    ))}
                </div>

            </div>
        </section>
    );
}