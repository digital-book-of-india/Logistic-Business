"use client";

import { motion, AnimatePresence, animate } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { Rocket, MessageSquare, TrendingUp, Plus, Brain, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useTheme } from "@/components/ThemeProvider";

export default function EmptyState({ categoryName }: { categoryName?: string }) {
    const { theme } = useTheme();
    const isLight = theme === 'light';

    // Base number for "Wow" factor
    const [liveListingCurrent, setLiveListingCurrent] = useState<number>(182450); 
    const [mainCategories, setMainCategories] = useState<string[]>([]);

    useEffect(() => {
        const fetchSettingsAndMainCategories = async () => {
            try {
                const API = process.env.NEXT_PUBLIC_API_URL;
                
                // Fetch settings
                const resSettings = await fetch(`${API}/global-settings`);
                const dataSettings = await resSettings.json();
                if (dataSettings.success && dataSettings.data) {
                    setLiveListingCurrent(dataSettings.data.liveListingCurrent || 182450);
                }

                // Fetch main categories
                const mainRes = await fetch(`${API}/main-categories?limit=50`).then(r => r.json());

                const mainNames: string[] = [];
                if (mainRes.success && mainRes.data) {
                    mainRes.data.forEach((m: any) => { if (m.name) mainNames.push(m.name.toLowerCase()); });
                }
                if (!mainNames.includes("restaurants")) {
                    mainNames.push("restaurants");
                }

                setMainCategories(mainNames);
            } catch (err) {
                
            }
        };
        fetchSettingsAndMainCategories();
    }, []);

    // Exact logic ported from Admin Settings simulation for consistency
    const getUniqueCategoryCount = (name: string, totalCount: number, isMain: boolean) => {
        let hash = 0;
        for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
        hash = Math.abs(hash);
        
        if (isMain) {
            // Main categories get 20x-50x the average distribution
            const multiplier = (20.0 + (hash % 300) / 10);
            const avg = totalCount / 4000;
            return Math.max(0, Math.floor(avg * multiplier));
        } else {
            // Non-main categories must always have a baseline > 100
            // We use the hash to create a unique, random-looking number for each category
            // e.g., 100 + (remainder) => between 110 and 990
            return 110 + (hash % 880) + (hash % 19); 
        }
    };

    const [count, setCount] = useState<number>(0);
    const [displayCount, setDisplayCount] = useState<number>(0);
    const [increment, setIncrement] = useState<number | null>(null);

    // Initial setup for the massive number
    useEffect(() => {
        const totalCeiling = liveListingCurrent > 0 ? liveListingCurrent : 185000;
        
        let uniqueBaseCount: number;
        let isGeneralSearch = !categoryName || categoryName.trim() === '';

        if (isGeneralSearch) {
            // CASE 1: No search query - Show the TOTAL platform count
            uniqueBaseCount = totalCeiling;
        } else {
            // CASE 2: Specific search query - Show the distributed category count
            const name = categoryName!; 
            const isMain = mainCategories.includes(name.toLowerCase());
            uniqueBaseCount = getUniqueCategoryCount(name.toLowerCase(), totalCeiling, isMain);
        }

        const storageKey = `dbi_platform_growth_${isGeneralSearch ? 'total' : categoryName!.toLowerCase()}`;
        const savedCount = localStorage.getItem(storageKey);
        
        let finalCount = uniqueBaseCount;
        if (savedCount) {
            const parsedCount = parseInt(savedCount);
            // Validation: If it's general search, it can be higher than totalCeiling (due to increments)
            // If it's category search, it must be realistically capped.
            if (isGeneralSearch) {
                if (parsedCount >= totalCeiling) finalCount = parsedCount;
            } else {
                const name = categoryName!;
                const isMain = mainCategories.includes(name.toLowerCase());
                if (parsedCount > 0 && (isMain ? parsedCount <= totalCeiling : parsedCount <= (totalCeiling / 10)) && parsedCount >= uniqueBaseCount) {
                    finalCount = parsedCount;
                }
            }
        }

        setCount(finalCount);
        if (displayCount === 0) setDisplayCount(finalCount);
    }, [liveListingCurrent, categoryName, mainCategories]);

    useEffect(() => {
        const interval = setInterval(() => {
            setCount(prev => {
                const inc = Math.floor(Math.random() * 5) + 1; // Faster growth for bigger number
                const next = prev + inc;
                setIncrement(inc);
                const isGeneralSearch = !categoryName || categoryName.trim() === '';
                const storageKey = `dbi_platform_growth_${isGeneralSearch ? 'total' : categoryName!.toLowerCase()}`;
                localStorage.setItem(storageKey, next.toString());
                setTimeout(() => setIncrement(null), 3000);
                return next;
            });
        }, 15000 + Math.random() * 20000); // More frequent updates

        return () => clearInterval(interval);
    }, [categoryName]);

    useEffect(() => {
        const controls = animate(displayCount, count, {
            duration: 3,
            ease: "easeOut",
            onUpdate: (latest) => setDisplayCount(Math.round(latest))
        });
        return controls.stop;
    }, [count]);

    const isKnownCategory = categoryName && mainCategories.includes(categoryName.toLowerCase());

    const isGibberish = (str?: string) => {
        if (!str) return false;
        const s = str.toLowerCase().trim();
        if (/(.)\1\1/.test(s)) return true;
        if (/(asdf|qwer|zxcv|ghjk|tyui|vbnm|hjkl|dfgh)/.test(s)) return true;
        const words = s.split(/\s+/);
        for (const w of words) {
            const letters = w.replace(/[^a-z]/g, '');
            if (letters.length >= 4 && !/[aeiouy]/.test(letters)) return true;
            if (letters.length >= 5 && /[bcdfghjklmnpqrstvwxz]{4,}/.test(letters)) return true;
            if (letters.length > 20) return true;
        }
        if (['papa', 'mama', 'test', 'demo', 'abcd', '1234', 'kuchbhi', 'mijvif', 'mhhh'].includes(s.replace(/[^a-z]/g, ''))) return true;
        return false;
    };

    const isMeaninglessSearch = isGibberish(categoryName);

    return (
        <div className="relative min-h-[500px] w-full flex flex-col items-center justify-center py-10 md:py-20">
            {/* --- PREMIUM SPACE BACKGROUND --- */}
            <div className={``}>
                {!isLight && (
                    <>
                        {/* Nebula Clouds */}
                        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse" />
                        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-600/10 blur-[120px] rounded-full animate-pulse delay-1000" />
                        <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-indigo-600/5 blur-[100px] rounded-full animate-pulse delay-700" />
                        
                        {/* Star Field */}
                        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(1px_1px_at_20px_30px,#eee,transparent),radial-gradient(1.5px_1.5px_at_100px_150px,#fff,transparent),radial-gradient(2px_2px_at_250px_50px,#aaa,transparent)] [background-size:300px_300px]" />
                        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(1px_1px_at_10px_10px,#eee,transparent)] [background-size:100px_100px] animate-pulse" />
                        
                        {/* Digital Grid Overlay */}
                        <div className="absolute inset-0 opacity-[0.05] pointer-events-none [background-image:linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:60px_60px]" />
                    </>
                )}
            </div>

            {/* --- MAIN CONTENT CONTAINER --- */}
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-5xl flex flex-col items-center text-center px-4"
            >
                <h2 className="text-3xl sm:text-4xl md:text-7xl font-black mb-10 tracking-tight text-[#1B3358] leading-tight font-display drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                    We are taking {isKnownCategory ? (
                        <>
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300 drop-shadow-[0_0_20px_rgba(34,211,238,0.5)]">
                                {categoryName}
                            </span>{" "}
                        </>
                    ) : ""}Listings upon our platform. <span className="text-primary italic text-2xl sm:text-4xl md:text-7xl block md:inline mt-2 md:mt-0">We are live soon.</span>
                </h2>

                {/* 2. PREMIUM ANNOUNCEMENT BADGES */}
                <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4 mb-10">
                    <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="group relative"
                    >
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full blur opacity-20 group-hover:opacity-40 transition duration-1000" />
                        <span className="relative flex items-center gap-2 md:gap-3 px-4 md:px-6 py-2.5 md:py-3 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full text-emerald-400 font-bold text-[10px] sm:text-xs md:text-base cursor-default">
                             <Rocket size={14} className="text-emerald-400 animate-bounce md:w-[18px] md:h-[18px]" />
                             Accepting New Listings Now
                        </span>
                    </motion.div>
                </div>

                {/* 3. SUBTITLE DESCRIPTION */}
                <p className="text-slate-600 text-sm sm:text-lg md:text-xl font-medium max-w-4xl mx-auto mb-14 leading-relaxed opacity-90 px-2">
                    DBI is India’s first Integrated AI-Business OS. We have combined Listings (The Identity), 
                    Advanced Mapping (The Location), and Proprietary AI (The Intelligence) into a single platform. 
                    We don't just put you on a map; we put you in the mind of the customer.
                </p>

                {/* 4. THE MASTER "WOW" CARD */}
                {!isMeaninglessSearch && (
                    <div className="relative w-full max-w-3xl aspect-auto md:aspect-[21/10] perspective-1000">
                    {/* Floating AI Assistant Badge - Hidden per user's last manual removal */}
                   

                    {/* Main Card Container */}
                    <div className="relative w-full h-full p-[2px] rounded-[2.5rem] bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 shadow-[0_0_80px_rgba(139,92,246,0.3)] group overflow-hidden">
                        <div className="w-full h-full bg-[#030014]/90 backdrop-blur-3xl rounded-[2.4rem] p-6 sm:p-8 md:p-12 flex flex-col items-center justify-center relative overflow-hidden py-12 md:py-12">
                            
                            {/* Animated Background Mesh */}
                            <div className="absolute inset-0 opacity-[0.2] bg-[radial-gradient(circle_at_50%_120%,#3b82f6,transparent_50%),radial-gradient(circle_at_0%_0%,#8b5cf6,transparent_50%)]" />
                            
                            {/* Card Header Label - User's custom text preserved */}
                            <div className="mb-4 md:mb-6 flex items-center gap-3 relative z-10">
                                <span className="text-slate-400 text-[10px] md:text-xs font-black uppercase tracking-[0.2em] md:tracking-[0.4em] text-center">Add your Business Immediate</span>
                            </div>

                            {/* THE BIG NUMBER */}
                            <div className="relative z-10 mb-4 w-full flex justify-center">
                                <motion.span 
                                    key={categoryName}
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: increment ? [1, 1.05, 1] : 1, opacity: 1 }}
                                    className="text-5xl sm:text-7xl md:text-9xl font-display font-black tracking-tighter text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.4)]"
                                >
                                    {displayCount.toLocaleString('en-IN')}
                                </motion.span>
                                
                                <AnimatePresence>
                                    {increment && (
                                        <motion.div
                                            initial={{ y: 20, opacity: 0, scale: 0 }}
                                            animate={{ y: -40, opacity: 1, scale: 1 }}
                                            exit={{ y: -60, opacity: 0 }}
                                            className="absolute top-0 -right-4 md:-right-8 text-emerald-400 text-xl md:text-2xl font-black drop-shadow-[0_0_10px_rgba(16,185,129,0.5)] z-20"
                                        >
                                            +{increment}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* GROWTH CURVE SVG */}
                                <div className="absolute bottom-[-35px] left-[-35%] right-[-35%] h-36 opacity-80 pointer-events-none filter drop-shadow-[0_0_20px_rgba(59,130,246,0.5)]">
                                    <svg viewBox="0 0 400 100" className="w-full h-full">
                                        <defs>
                                            <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
                                                <stop offset="50%" stopColor="#06b6d4" stopOpacity="1" />
                                                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.7" />
                                            </linearGradient>
                                        </defs>
                                        <motion.path 
                                            initial={{ pathLength: 0 }}
                                            animate={{ pathLength: 1 }}
                                            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                            d="M 0,80 C 50,85 150,40 200,60 S 300,20 400,10"
                                            fill="none"
                                            stroke="url(#lineGrad)"
                                            strokeWidth="4"
                                            strokeLinecap="round"
                                            className="drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                                        />
                                        
                                        {/* Multiple data point "sparkles" along the line */}
                                        <motion.circle 
                                            r="5" 
                                            fill="#fff" 
                                            className="shadow-[0_0_15px_#fff]"
                                            animate={{ cx: [0, 50, 150, 200, 300, 400], cy: [80, 85, 40, 60, 20, 10] }}
                                            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                        />
                                        
                                        {/* Static glowing points */}
                                        <circle cx="50" cy="85" r="3" fill="#3b82f6" className="animate-pulse shadow-lg" />
                                        <circle cx="200" cy="60" r="3" fill="#06b6d4" className="animate-pulse delay-500 shadow-lg" />
                                        <circle cx="400" cy="10" r="4" fill="#8b5cf6" className="animate-pulse delay-1000 shadow-lg" />
                                    </svg>
                                </div>
                            </div>

                            {/* Live Metric Footer */}
                            <div className="mt-8 flex items-center gap-4 bg-white/5 border border-white/10 backdrop-blur-md px-6 py-2.5 rounded-2xl shadow-xl hover:bg-white/10 transition-colors cursor-default z-10">
                                <span className="text-white font-black text-[10px] md:text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                                    <TrendingUp size={14} className="text-cyan-400" />
                                    Live Platform Growth
                                </span>
                                <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping shadow-[0_0_12px_#3b82f6]" />
                            </div>
                        </div>

                        {/* Neon Edge Highlights */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-60" />
                        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-60" />
                    </div>
                </div>
                )}

                {/* 5. CALL TO ACTION BUTTONS */}
                <div className="mt-16 flex flex-row items-center justify-center gap-3 md:gap-6 w-full max-w-2xl px-2">
                    <Button 
                        asChild
                        className="relative h-14 md:h-16 flex-1 group overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 border-none px-4 md:px-10 transition-all duration-500 hover:scale-105 active:scale-95 shadow-[0_15px_40px_rgba(37,99,235,0.4)]"
                    >
                        <Link href="/community/register" className="flex items-center justify-center gap-3">
                             <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-[30deg]" />
                             <Plus size={18} className="md:w-5 md:h-5" strokeWidth={4} />
                             <span className="text-white font-black text-[10px] md:text-sm uppercase tracking-wider md:tracking-widest drop-shadow-md">List Business</span>
                        </Link>
                    </Button>
                    
                    <Button 
                        asChild
                        variant="ghost"
                        className="h-14 md:h-16 flex-1 rounded-2xl bg-gradient-to-r from-purple-700/80 to-pink-600/80 border border-white/10 px-4 md:px-10 transition-all duration-500 hover:scale-105 active:scale-95 shadow-[0_15px_40px_rgba(147,51,234,0.4)]"
                    >
                        <Link href="/review" className="flex items-center justify-center gap-3">
                            <MessageSquare size={18} className="text-white md:w-5 md:h-5" />
                            <span className="text-white font-black text-[10px] md:text-sm uppercase tracking-wider md:tracking-widest drop-shadow-md">Share Review</span>
                        </Link>
                    </Button>
                </div>
            </motion.div>

            <style jsx global>{`
                .perspective-1000 {
                    perspective: 1000px;
                }
                .gradient-text {
                    background: linear-gradient(to right, #60a5fa, #22d3ee);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
            `}</style>
        </div>
    );
}
