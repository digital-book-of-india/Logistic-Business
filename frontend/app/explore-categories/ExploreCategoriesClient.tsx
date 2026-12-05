


"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { 
    Search, 
    LayoutGrid, 
    ShieldCheck, 
    MapPin, 
    Zap, 
    ArrowRight, 
    Sparkles, 
    Building2,
    X,
    CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { curateCategories, POPULAR_CATEGORIES } from "@/lib/categoryCuration";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// True 3D Interactive Perspective Tilt Card
function PerspectiveTiltCard({ 
    children, 
    className = "", 
    glowClass = "bg-blue-300/40" 
}: { 
    children: React.ReactNode; 
    className?: string; 
    glowClass?: string;
}) {
    const cardRef = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x, { stiffness: 350, damping: 25 });
    const mouseYSpring = useSpring(y, { stiffness: 350, damping: 25 });

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["9deg", "-9deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-9deg", "9deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            className={`relative group ${className}`}
        >
            <div style={{ transform: "translateZ(26px)" }} className="h-full w-full">
                {children}
            </div>
            
            {/* Ambient Radial Hover Glow */}
            <div className={`absolute -right-6 -top-6 w-28 h-28 ${glowClass} rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10`} />
            
            {/* Dynamic Glass Sheen on Hover */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none z-20" />
        </motion.div>
    );
}

const PILLARS = [
    {
        title: "Verified Partners",
        desc: "Every logistics partner listed undergoes rigorous verification ensuring GST-authenticated authenticity and shipper trust.",
        icon: ShieldCheck,
        badge: "100% AUTHENTIC",
        accent: "text-blue-600",
        iconBg: "bg-blue-50 border-blue-200 group-hover:bg-[#2563eb] group-hover:text-white group-hover:border-blue-500",
        cardBg: "hover:bg-gradient-to-b hover:from-white hover:to-blue-50/50 hover:border-blue-400 hover:shadow-[0_20px_45px_rgba(37,99,235,0.12)]",
        glow: "bg-blue-300/40",
    },
    {
        title: "Local Expertise",
        desc: "Discover transporters and warehousing partners right in your pin code, backing your regional logistics economy directly.",
        icon: MapPin,
        badge: "HYPERLOCAL",
        accent: "text-emerald-600",
        iconBg: "bg-emerald-50 border-emerald-200 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-500",
        cardBg: "hover:bg-gradient-to-b hover:from-white hover:to-emerald-50/50 hover:border-emerald-400 hover:shadow-[0_20px_45px_rgba(16,185,129,0.12)]",
        glow: "bg-emerald-300/40",
    },
    {
        title: "Direct Contact",
        desc: "Connect directly with fleet operators and courier partners with zero intermediary commission or hidden platform cuts.",
        icon: Zap,
        badge: "0% COMMISSION",
        accent: "text-purple-600",
        iconBg: "bg-purple-50 border-purple-200 group-hover:bg-purple-600 group-hover:text-white group-hover:border-purple-500",
        cardBg: "hover:bg-gradient-to-b hover:from-white hover:to-purple-50/50 hover:border-purple-400 hover:shadow-[0_20px_45px_rgba(147,51,234,0.12)]",
        glow: "bg-purple-300/40",
    }
];

export default function ExploreCategoriesClient({ initialCategories = [] }: { initialCategories?: string[] }) {
    const [categories, setCategories] = useState<string[]>(initialCategories);
    const [loading, setLoading] = useState(initialCategories.length === 0);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        // Already server-rendered with the full list, nothing to fetch.
        if (initialCategories.length > 0) return;
        let cancelled = false;
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/google-categories?limit=10000`)
            .then((r) => r.json())
            .then((data) => {
                if (cancelled) return;
                const names: string[] = Array.isArray(data?.data)
                    ? data.data
                          .filter((c: any) => c && c.isActive !== false && typeof c.name === "string" && c.name.trim())
                          .map((c: any) => c.name.trim())
                    : [];
                const unique = curateCategories(names);
                setCategories(unique);
                setLoading(false);
            })
            .catch(() => {
                if (cancelled) return;
                setCategories([]);
                setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const filteredCategories = useMemo(() => {
        if (!searchQuery.trim()) return categories;
        const query = searchQuery.toLowerCase();
        return categories.filter((name) => name.toLowerCase().includes(query));
    }, [categories, searchQuery]);

    // Group A-Z (anything that doesn't start with a letter goes under "#")
    const groups = useMemo(() => {
        const map = new Map<string, string[]>();
        for (const name of filteredCategories) {
            const first = name.charAt(0).toUpperCase();
            const key = /[A-Z]/.test(first) ? first : "#";
            if (!map.has(key)) map.set(key, []);
            map.get(key)!.push(name);
        }
        return Array.from(map.entries()).sort(([a], [b]) => (a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b)));
    }, [filteredCategories]);

    return (
        <div className="min-h-screen bg-white text-[#0b192c] selection:bg-blue-100 selection:text-[#2563eb] relative overflow-hidden">
            <Navbar />
            
            {/* Multi-layer Ambient Geometric Floating Discs */}
            <motion.div 
                animate={{ y: [0, -12, 0], scale: [1, 1.03, 1] }}
                transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-20 -right-12 w-60 sm:w-72 h-60 sm:h-72 rounded-full bg-[#cadbec]/55 pointer-events-none -z-0 blur-sm" 
            />
            <motion.div 
                animate={{ y: [0, 14, 0], scale: [1, 1.04, 1] }}
                transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute top-[35%] -left-16 w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-[#d2e2f0]/50 pointer-events-none -z-0 blur-sm" 
            />
            <motion.div 
                animate={{ y: [0, -12, 0], x: [0, 8, 0] }}
                transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                className="absolute bottom-40 -right-14 w-60 sm:w-72 h-60 sm:h-72 rounded-full bg-[#d6e5f3]/45 pointer-events-none -z-0 blur-sm" 
            />

            <main className="pt-28 sm:pt-36 pb-20 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1400px]">
                    
                    {/* Header Section */}
                    <div className="max-w-4xl mx-auto text-center mb-12 sm:mb-16">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#1d4ed8] shadow-xs mb-5"
                        >
                            <LayoutGrid size={13} className="text-[#2563eb]" />
                            <span>LOGISTICS DIRECTORY OF BHARAT</span>
                        </motion.div>
                        
                        <motion.h1 
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-3xl sm:text-5xl lg:text-6xl font-display font-black text-[#0b192c] uppercase tracking-tight leading-[1.1] mb-5"
                        >
                            Explore <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">Categories</span>
                        </motion.h1>
                        
                        <motion.p 
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium mb-8"
                        >
                            Browse through our comprehensive directory of verified logistics sectors — transporters, courier partners, fleet operators and warehouses — across India.
                        </motion.p>

                        {/* Interactive Category Search Bar */}
                        <motion.div 
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.15 }}
                            className="max-w-xl mx-auto relative"
                        >
                            <div className="relative flex items-center">
                                <Search className="absolute left-4 w-4 h-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search 4000+ categories (e.g. Transporters, Courier Partners, Warehouses)..."
                                    className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-white border border-slate-200/90 text-xs sm:text-sm text-[#0b192c] placeholder:text-slate-400 shadow-[0_4px_16px_rgba(15,23,42,0.04)] focus:outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all font-medium"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-3.5 p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mt-2.5 px-2">
                                <span>{searchQuery.trim() ? `${filteredCategories.length.toLocaleString("en-IN")} ${filteredCategories.length === 1 ? "category" : "categories"} found` : "4000+ categories available"}</span>
                                <span className="text-[#2563eb]">100% Swadeshi Verified</span>
                            </div>
                        </motion.div>
                    </div>

                    {/* 3 Strategic Pillars Section - 3D Interactive Tilt Cards with Dynamic Hover Colors */}
                    <div className="grid md:grid-cols-3 gap-5 lg:gap-6 mb-16 sm:mb-20 max-w-6xl mx-auto">
                        {PILLARS.map((pillar, index) => (
                            <motion.div
                                key={pillar.title}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.45, delay: index * 0.1 }}
                                className="h-full"
                            >
                                <PerspectiveTiltCard
                                    glowClass={pillar.glow}
                                    className={`h-full p-7 sm:p-8 rounded-[2.2rem] bg-white border border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.04)] ${pillar.cardBg} transition-all duration-500 flex flex-col justify-between cursor-pointer`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between mb-5">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-xs transition-all duration-300 group-hover:scale-110 ${pillar.iconBg} ${pillar.accent}`}>
                                                <pillar.icon size={24} strokeWidth={2.4} />
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 bg-slate-100/90 px-2.5 py-1 rounded-full border border-slate-200 group-hover:border-transparent transition-colors">
                                                {pillar.badge}
                                            </span>
                                        </div>

                                        <h3 className="text-lg font-display font-black text-[#0b192c] mb-2 group-hover:text-[#2563eb] transition-colors">
                                            {pillar.title}
                                        </h3>
                                        <p className="text-xs sm:text-[13px] text-slate-600 leading-[1.7] font-medium">
                                            {pillar.desc}
                                        </p>
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-[#2563eb]">
                                        <span>ASSURED BENEFIT</span>
                                        <CheckCircle2 size={14} className="text-emerald-500" />
                                    </div>
                                </PerspectiveTiltCard>
                            </motion.div>
                        ))}
                    </div>

                    {/* All Categories: plain text directory (A-Z) */}
                    {loading ? (
                        <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                            {Array.from({ length: 24 }).map((_, i) => (
                                <div key={i} className="h-10 rounded-xl bg-slate-100/80 border border-slate-200/80 animate-pulse" />
                            ))}
                        </div>
                    ) : filteredCategories.length === 0 ? (
                        <div className="max-w-md mx-auto text-center py-16 px-6 rounded-3xl bg-blue-50/50 border border-blue-200/60">
                            <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                            <h4 className="font-display font-black text-base text-[#0b192c] mb-1">No Categories Found</h4>
                            <p className="text-xs text-slate-600 mb-4 font-medium">
                                No categories matched &quot;{searchQuery}&quot;. Clear your search or explore all categories.
                            </p>
                            <button
                                onClick={() => setSearchQuery("")}
                                className="px-5 py-2 rounded-xl bg-[#2563eb] text-white text-xs font-black uppercase tracking-wider shadow-sm hover:bg-blue-700 transition-colors"
                            >
                                Reset Search
                            </button>
                        </div>
                    ) : (
                        <div className="max-w-6xl mx-auto">
                            {/* Most popular categories first (hidden while searching) */}
                            {!searchQuery.trim() && (
                                <div className="mb-10 p-5 sm:p-7 rounded-[2rem] bg-gradient-to-br from-blue-50 via-white to-amber-50/60 border border-blue-100 shadow-[0_8px_24px_rgba(37,99,235,0.08)]">
                                    <div className="flex items-center gap-2.5 mb-4">
                                        <span className="w-9 h-9 rounded-xl bg-[#2563eb] text-white flex items-center justify-center shadow-md">
                                            <Sparkles size={17} />
                                        </span>
                                        <h2 className="text-lg sm:text-xl font-display font-black text-[#0b192c]">Most Popular Categories</h2>
                                    </div>
                                    <div className="flex flex-wrap gap-2 sm:gap-2.5">
                                        {POPULAR_CATEGORIES.map((name) => (
                                            <Link
                                                key={name}
                                                href={`/search?q=${encodeURIComponent(name)}`}
                                                className="px-3.5 py-2 rounded-full bg-white border border-slate-200 text-[12.5px] sm:text-[13px] font-bold text-slate-700 shadow-sm hover:bg-[#2563eb] hover:text-white hover:border-[#2563eb] transition-colors"
                                            >
                                                {name}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* A-Z jump bar */}
                            <div className="sticky top-[128px] sm:top-[136px] z-20 mb-8 px-2 py-2 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm">
                                <div className="flex flex-wrap items-center justify-center gap-1">
                                    {groups.map(([letter]) => (
                                        <a
                                            key={letter}
                                            href={`#cat-${letter === "#" ? "other" : letter}`}
                                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-xs font-black text-slate-600 hover:bg-[#2563eb] hover:text-white transition-colors"
                                        >
                                            {letter}
                                        </a>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-9">
                                {groups.map(([letter, names]) => (
                                    <section
                                        key={letter}
                                        id={`cat-${letter === "#" ? "other" : letter}`}
                                        className="scroll-mt-52 [content-visibility:auto] [contain-intrinsic-size:0_400px]"
                                    >
                                        <div className="flex items-center gap-3 mb-4">
                                            <span className="w-11 h-11 rounded-2xl bg-[#2563eb] text-white font-display font-black text-xl flex items-center justify-center shadow-[0_8px_20px_rgba(37,99,235,0.3)]">
                                                {letter}
                                            </span>
                                            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                                                {names.length} {names.length === 1 ? "category" : "categories"}
                                            </span>
                                            <span className="flex-1 h-px bg-slate-200" />
                                        </div>
                                        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-1">
                                            {names.map((name) => (
                                                <li key={name}>
                                                    <Link
                                                        href={`/search?q=${encodeURIComponent(name)}`}
                                                        className="group flex items-center gap-2 py-1.5 text-[13.5px] font-semibold text-slate-700 hover:text-[#2563eb] transition-colors"
                                                    >
                                                        <span className="w-1.5 h-1.5 rounded-full bg-blue-300 group-hover:bg-[#2563eb] shrink-0 transition-colors" />
                                                        <span className="truncate">{name}</span>
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </section>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Bottom Guidance Footer Dock */}
                    {!loading && (
                        <div className="max-w-3xl mx-auto text-center mt-16 sm:mt-20 pt-10 border-t border-slate-200">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-[10px] font-black uppercase tracking-widest text-[#2563eb] mb-3">
                                <Sparkles size={11} className="text-amber-500 fill-amber-500" />
                                <span>VERIFIED ECOSYSTEM</span>
                            </div>
                            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-medium">
                                Each category above routes directly to GST-verified logistics partner profiles. Looking for a specific transporter, courier or warehouse? Use{" "}
                                <Link href="/search" className="text-[#2563eb] font-bold underline hover:text-blue-700">
                                    Search
                                </Link>{" "}
                                or explore our live{" "}
                                <Link href="/nearby-map" className="text-[#2563eb] font-bold underline hover:text-blue-700">
                                    Nearby Map
                                </Link>. Run a logistics business?{" "}
                                <Link href="/how-to-register" className="text-[#2563eb] font-bold underline hover:text-blue-700">
                                    List your business
                                </Link>{" "}
                                to appear in your target category within 24 hours.
                            </p>
                        </div>
                    )}

                </div>
            </main>

            <Footer />
        </div>
    );
}