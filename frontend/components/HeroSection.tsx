"use client";

import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    Mic,
    SendHorizontal,
    Store,
    Layers,
    ShieldCheck,
    Cctv,
    ShoppingCart,
    MapPin,
    Loader2,
    FileText,
    X,
    ArrowRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAskDbi } from "@/components/ask/useAskDbi";
import AskListingCards from "@/components/ask/AskListingCards";
import { EnquiryModal, type EnquiryProduct } from "@/components/ask/EnquiryForm";
import { PRODUCT_INFO } from "@/lib/askDbi";
import { CHIP_QUESTIONS } from "@/lib/chipQuestions";
import { PRODUCT_LINKS, productsIn, type ProductLink } from "@/lib/productLinks";

const PLACEHOLDER =
    "Ask anything... (e.g. What is DBI Counter Guard?, How do I apply for a franchise?)";

// No fixed search chips for now (the hotels / restaurants ones are removed); the chips below keep changing (picked from 100+ ready questions).
const FIXED_CHIPS: { label: string; icon: React.ReactNode }[] = [];
const START_CHIPS = [
    "What is DBI Counter Guard?",
    "What is DBI Watch Guard?",
    "What is DBI Franchise and its plans?",
    "What services does DBI provide?",
    "How do I apply for a franchise?",
    "Which languages does DBI support?",
];
const CHIP_ROTATE_MS = 5000;
const CHIP_ICONS = [
    <ShieldCheck key="a" size={14} className="text-emerald-600" />,
    <Cctv key="b" size={14} className="text-sky-600" />,
    <Layers key="c" size={14} className="text-violet-600" />,
    <Store key="d" size={14} className="text-rose-500" />,
    <FileText key="e" size={14} className="text-amber-600" />,
    <Search key="f" size={14} className="text-cyan-600" />,
];

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.digitalbookofindia.marketplace&hl=en_IN";
const MARKETPLACE_WEB_URL = "https://app.digitalbookofindia.com";

type Tile = { label: string; sub?: string; img: string; ask?: string; href?: string; external?: boolean; modal?: "marketplace" };
const TILES: Tile[] = [
    { label: "Business", sub: "Listing", img: "/assets/tiles/store.webp", href: "/search" },
    { label: "Services", sub: "Everyday Apps", img: "/assets/tiles/services.webp", href: "/services" },
    { label: "DBI Counter", sub: "Guard", img: "/assets/tiles/counter.webp", href: "/counterguard" },
    { label: "DBI Watch", sub: "Guard", img: "/assets/tiles/watch.webp", href: "/watchguard" },
    // DBI Map stays on this site; the Marketplace opens a small "get the app" popup
    { label: "DBI", sub: "Map", img: "/assets/tiles/map.webp", href: "/nearby-map" },
    { label: "DBI", sub: "Marketplace", img: "/assets/tiles/market.webp", modal: "marketplace" },
    // Staffypie HRMS lives on its own site: opens staffypie.com in a new tab
    { label: "Staffypie", sub: "HRMS", img: "/assets/tiles/staffypie.webp", href: "https://staffypie.com", external: true },
    // Coming-soon page with the creator collab banner
    { label: "DBI Creator", sub: "Studio", img: "/assets/tiles/creator-studio-v11.webp", href: "/creator-studio" },
];

// A button that opens a product page (external ones in a new tab)
function ProductButton({ p, open = false }: { p: ProductLink; open?: boolean }) {
    const cls = open
        ? "inline-flex items-center gap-1.5 rounded-full bg-[#1d4ed8] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#1e40af]"
        : "inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-sm hover:border-blue-300 hover:text-blue-700";
    const label = open ? (
        <>
            Open {p.name} <ArrowRight size={13} />
        </>
    ) : (
        p.name
    );
    return p.external ? (
        <a href={p.href} target="_blank" rel="noopener noreferrer" className={cls}>
            {label}
        </a>
    ) : (
        <Link href={p.href} className={cls}>
            {label}
        </Link>
    );
}

// Real SVG flag: the flag emoji shows as the letters "IN" on Windows
function IndiaFlag() {
    return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[3px] shadow-sm ring-1 ring-black/10" aria-label="India flag" role="img">
            <rect width="24" height="16" fill="#fff" />
            <rect width="24" height="5.34" fill="#FF9933" />
            <rect y="10.66" width="24" height="5.34" fill="#138808" />
            <circle cx="12" cy="8" r="2.1" fill="none" stroke="#000080" strokeWidth=".5" />
            <g stroke="#000080" strokeWidth=".25">
                {Array.from({ length: 12 }).map((_, i) => {
                    const a = (i * Math.PI) / 6;
                    return <line key={i} x1={12} y1={8} x2={+(12 + 2.1 * Math.cos(a)).toFixed(3)} y2={+(8 + 2.1 * Math.sin(a)).toFixed(3)} />;
                })}
            </g>
        </svg>
    );
}

// Bot answers are plain text. Lists are shown tidily: "• Name: details" lines get a bold name, the indented line under a
// bullet is smaller and muted, a lone "Monthly" / "Yearly" is a heading, and blank lines keep their gap.
function BotText({ text }: { text: string }) {
    return (
        <>
            {String(text).split(/\r?\n/).map((line, i) => {
                if (line.startsWith("• ")) {
                    const body = line.slice(2);
                    const c = body.indexOf(":");
                    return (
                        <div key={i} className="flex gap-2 pl-1">
                            <span className="text-blue-600">•</span>
                            <span>
                                {c > 0 && c < 40 ? (
                                    <>
                                        <span className="font-semibold text-slate-900">{body.slice(0, c + 1)}</span>
                                        {body.slice(c + 1)}
                                    </>
                                ) : (
                                    body
                                )}
                            </span>
                        </div>
                    );
                }
                if (line.startsWith("  ") && line.trim()) return <div key={i} className="pl-6 text-[13px] leading-snug text-slate-500">{line.trim()}</div>;
                if (!line.trim()) return <div key={i} className="h-2" />;
                if (/^(Monthly|Yearly)$/.test(line.trim())) return <div key={i} className="font-semibold text-slate-900">{line}</div>;
                return <div key={i}>{line}</div>;
            })}
        </>
    );
}

function Robot() {
    // Same feel as the icon tiles: soft glow behind on hover, lifts up, and squeezes slightly when pressed.
    return (
        <span className="group relative block cursor-pointer transition-transform duration-300 hover:-translate-y-1.5 active:scale-95">
            <span className="pointer-events-none absolute inset-6 -z-10 rounded-full bg-blue-400/35 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100 group-active:opacity-100" />
            <Image
                src="/assets/hero-robot.webp"
                alt="DBI assistant robot"
                width={800}
                height={800}
                sizes="(max-width: 1280px) 190px, 230px"
                className="h-auto w-full select-none drop-shadow-[0_18px_26px_rgba(37,99,235,0.22)] transition-transform duration-300 group-hover:scale-105"
                priority
            />
        </span>
    );
}

function PhoneMock() {
    // Same feel as the icon tiles and the robot: glow behind on hover, lifts up, squeezes slightly when pressed.
    return (
        <span className="group relative block cursor-pointer transition-transform duration-300 hover:-translate-y-1.5 active:scale-95">
            <span className="pointer-events-none absolute inset-8 -z-10 rounded-[3rem] bg-blue-400/35 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100 group-active:opacity-100" />
            <Image
                src="/assets/hero-phone-v4.webp"
                alt="DBI apps: DBI HerCare, DBI Rakshak, DBI MediMate, DBI TripKhata, DBI YaadDilao"
                width={900}
                height={1210}
                sizes="(max-width: 1280px) 240px, 280px"
                className="h-auto w-full select-none transition-transform duration-300 group-hover:scale-[1.03]"
                priority
            />
        </span>
    );
}

export default function HeroSection() {
    const router = useRouter();
    const [input, setInput] = useState("");
    const [appOpen, setAppOpen] = useState(false);
    const [enquiry, setEnquiry] = useState<EnquiryProduct | null>(null);
    const endRef = useRef<HTMLDivElement>(null);
    const { messages, loading, listening, transcribing, send, toggleVoice, reset } = useAskDbi();

    const busy = loading || transcribing;
    // the full-page chat is open while there is a conversation
    const chatOpen = messages.length > 0 || loading;

    // the six changing chips: one of them is swapped for a new question every few seconds
    const [chips, setChips] = useState<string[]>(START_CHIPS);
    useEffect(() => {
        if (chatOpen) return;
        let slot = 0;
        const t = setInterval(() => {
            if (document.hidden) return;
            setChips((cur) => {
                const pool = CHIP_QUESTIONS.filter((q) => !cur.includes(q));
                if (!pool.length) return cur;
                const next = [...cur];
                next[slot % next.length] = pool[Math.floor(Math.random() * pool.length)];
                slot += 1;
                return next;
            });
        }, CHIP_ROTATE_MS);
        return () => clearInterval(t);
    }, [chatOpen]);
    const closeChat = () => {
        setInput("");
        reset();
    };

    // keep the newest reply in view
    useEffect(() => {
        if (chatOpen) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages, loading, chatOpen]);

    // while the full-page chat is open: lock the page behind it, Esc closes
    useEffect(() => {
        if (!chatOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeChat();
        };
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener("keydown", onKey);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatOpen]);

    const ask = (text: string) => {
        const q = text.trim();
        if (!q || busy) return;
        setInput("");
        send(q);
    };

    // The ask box is used twice: on the home hero and at the bottom of the full-page chat
    const askForm = (id: string, extra = "") => (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                ask(input);
            }}
            className={`${extra} flex w-full items-center gap-1.5 rounded-full border border-slate-200 bg-white py-1.5 pl-4 pr-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.08)] transition-colors focus-within:border-blue-500 sm:py-2 sm:pl-5 sm:pr-2`}
        >
            <Search size={18} className="shrink-0 text-blue-600" />
            <input
                id={id}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={listening ? "Listening… speak now" : transcribing ? "Understanding your voice…" : PLACEHOLDER}
                disabled={busy && !listening}
                suppressHydrationWarning
                className="min-w-0 flex-1 truncate bg-transparent px-1 text-xs font-medium text-slate-800 outline-none placeholder:text-slate-400 sm:text-[13.5px]"
            />
            <button
                type="button"
                onClick={() => toggleVoice((t) => ask(t))}
                aria-label={listening ? "Stop voice search" : "Search by voice"}
                title="Voice search"
                disabled={(busy && !listening)}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all sm:h-10 sm:w-10 ${
                    listening ? "animate-pulse bg-red-50 text-red-500" : "text-blue-600 hover:bg-blue-50"
                } disabled:opacity-40`}
            >
                {transcribing ? <Loader2 size={18} className="animate-spin" /> : <Mic size={18} />}
            </button>
            {/* Image scan button is hidden for now (backend /bot/scan is ready; hook has scanImage) */}
            <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Ask"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1d4ed8] text-white shadow-md transition-all hover:bg-[#1e40af] active:scale-95 disabled:opacity-50 sm:h-11 sm:w-11"
            >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <SendHorizontal size={18} />}
            </button>
        </form>
    );

    // /?ask=... (from the CounterGuard / WatchGuard pages) opens the AI chat with that question
    useEffect(() => {
        const q = new URLSearchParams(window.location.search).get("ask");
        if (!q) return;
        window.history.replaceState(null, "", window.location.pathname + window.location.hash);
        const t = setTimeout(() => send(q.slice(0, 300)), 250);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Esc closes the marketplace popup
    useEffect(() => {
        if (!appOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAppOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [appOpen]);

    // Warm up the destinations people jump to from the answers
    useEffect(() => {
        const warm = () => {
            router.prefetch("/search");
            // /nearby-map is not warmed up: it pulls in mapbox-gl (~440 KB gzip) that most visitors never open
        };
        const w = window as any;
        if (typeof w.requestIdleCallback === "function") {
            const id = w.requestIdleCallback(warm, { timeout: 4000 });
            return () => w.cancelIdleCallback?.(id);
        }
        const id = setTimeout(warm, 2500);
        return () => clearTimeout(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <section
            className="relative flex flex-col overflow-hidden bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f7fafd] pt-28 sm:pt-28 lg:pt-32 pb-6"
            id="home"
        >
            <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-[#e8f1fb] to-transparent pointer-events-none" />
            <div className="absolute top-1/4 left-[3%] w-[480px] h-[480px] rounded-full bg-[#dbebfb]/60 blur-[150px] pointer-events-none" />
            <div className="absolute top-1/3 right-[3%] w-[460px] h-[460px] rounded-full bg-[#e1edfb]/70 blur-[140px] pointer-events-none" />

            <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1280px]">
                <div className="relative">
                    {/* Robot | content | phone: three columns on large screens so nothing overlaps the search box */}
                    <div className="lg:grid lg:grid-cols-[190px_minmax(0,1fr)_230px] xl:grid-cols-[230px_minmax(0,1fr)_270px] lg:items-center lg:gap-4">
                    <div className="hidden lg:block">
                        <Robot />
                    </div>

                    <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
                        {/* On phones and tablets the robot sits above the heading (large screens show it in the left column) */}
                        <div className="mb-2 w-28 sm:w-36 lg:hidden">
                            <Robot />
                        </div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[10.5px] font-black uppercase tracking-[0.16em] text-[#1e3a8a] shadow-sm">
                            <IndiaFlag /> INDIA&apos;S DIGITAL BUSINESS ECOSYSTEM
                        </div>

                        <h1 className="mt-4 text-4xl font-black leading-[1.08] tracking-tight text-[#0d1d3a] sm:text-5xl lg:text-[56px]">
                            Ask <span className="bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#7c3aed] bg-clip-text text-transparent">DBI anything</span> about businesses in India
                        </h1>
                        <p className="mt-3 max-w-xl text-xs font-medium leading-relaxed text-slate-600 sm:text-sm">
                            DBI, our AI assistant, answers questions about every Digital Book of India product and helps you find businesses, services and solutions near you.
                        </p>

                        {askForm("hero-search-input", "mt-6")}

                        {/* Suggestion chips */}
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                            {FIXED_CHIPS.map((c) => (
                                <button
                                    key={c.label}
                                    type="button"
                                    onClick={() => ask(c.label)}
                                    disabled={busy}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 disabled:opacity-60"
                                >
                                    {c.icon}
                                    {c.label}
                                </button>
                            ))}
                            {chips.map((q, i) => (
                                <motion.button
                                    key={q}
                                    type="button"
                                    initial={{ opacity: 0, scale: 0.94 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.3 }}
                                    onClick={() => ask(q)}
                                    disabled={busy}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm hover:border-blue-300 hover:text-blue-700 disabled:opacity-60"
                                >
                                    {CHIP_ICONS[i % CHIP_ICONS.length]}
                                    {q}
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    <div className="hidden lg:block">
                        <PhoneMock />
                    </div>
                    </div>

                    {/* Category tiles */}
                    <div className="mx-auto mt-8 flex max-w-7xl flex-wrap justify-center gap-x-4 gap-y-6 sm:gap-x-4 lg:flex-nowrap lg:gap-x-3">
                        {TILES.map((t) => {
                            const body = (
                                <>
                                    <span className="relative flex h-[100px] w-[100px] items-center justify-center transition-all duration-300 group-hover:-translate-y-1.5 group-active:scale-95 sm:h-[124px] sm:w-[124px] lg:h-auto lg:w-full lg:max-w-[124px] lg:aspect-square">
                                        {/* soft glow behind the icon on hover (same feel as the Business OS cards) */}
                                        <span className="pointer-events-none absolute inset-3 -z-10 rounded-full bg-blue-400/35 opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100" />
                                        <Image src={t.img} alt="" width={588} height={513} unoptimized className="h-full w-full object-contain brightness-[1.34] contrast-[0.78] saturate-[0.74] drop-shadow-[0_8px_14px_rgba(37,99,235,0.12)] transition-transform duration-300 group-hover:scale-105" />
                                        {/* glass sheen that sweeps across the icon on hover */}
                                        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[26%]">
                                            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-full" />
                                        </span>
                                    </span>
                                    <span className="mt-2 text-[11px] font-extrabold leading-tight text-slate-800 group-hover:text-blue-700">
                                        {t.label}
                                        {t.sub && <span className="block font-semibold text-slate-500">{t.sub}</span>}
                                    </span>
                                </>
                            );
                            const key = t.label + t.sub;
                            if (t.modal) {
                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        // open the connection to the marketplace early (DNS + TLS ~0.4s) so the
                                        // "open on the web" link feels instant; hover/touch/focus fire before the click
                                        onMouseEnter={() => preconnect(MARKETPLACE_WEB_URL)}
                                        onTouchStart={() => preconnect(MARKETPLACE_WEB_URL)}
                                        onFocus={() => preconnect(MARKETPLACE_WEB_URL)}
                                        onClick={() => { preconnect(MARKETPLACE_WEB_URL); setAppOpen(true); }}
                                        className="group flex w-[108px] flex-col items-center text-center sm:w-[136px] lg:w-[11.5%]"
                                    >
                                        {body}
                                    </button>
                                );
                            }
                            if (t.href && t.external) {
                                return (
                                    <a key={key} href={t.href} target="_blank" rel="noopener noreferrer" className="group flex w-[108px] flex-col items-center text-center sm:w-[136px] lg:w-[11.5%]">
                                        {body}
                                    </a>
                                );
                            }
                            return t.href ? (
                                <Link key={key} href={t.href} className="group flex w-[108px] flex-col items-center text-center sm:w-[136px] lg:w-[11.5%]">
                                    {body}
                                </Link>
                            ) : (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => t.ask && ask(t.ask)}
                                    disabled={busy}
                                    className="group flex w-[108px] flex-col items-center text-center sm:w-[136px] lg:w-[11.5%] disabled:opacity-60"
                                >
                                    {body}
                                </button>
                            );
                        })}
                    </div>

                    {/* Register CTA */}
                    <div className="mt-7 flex justify-center">
                        <Link
                            href="/community/register"
                            className="inline-flex items-center gap-2.5 rounded-full bg-[#1d4ed8] py-2 pl-6 pr-2 text-sm font-bold tracking-wide text-white shadow-[0_10px_24px_-8px_rgba(29,78,216,0.6)] transition-all hover:-translate-y-0.5 hover:bg-[#1e40af] active:scale-95"
                        >
                            Register Your Business
                            <span className="rounded-full bg-gradient-to-b from-[#FF9933] via-white to-[#138808] p-[2px]">
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#1d4ed8]">
                                    <ArrowRight size={15} strokeWidth={2.5} />
                                </span>
                            </span>
                        </Link>
                    </div>                </div>
            </div>
            {enquiry &&<EnquiryModal product={enquiry} onClose={() => setEnquiry(null)} />}

            {/* DBI Marketplace: get the app */}
            <AnimatePresence>
                {appOpen && (
                    <motion.div
                        key="marketplace-app"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
                        onClick={() => setAppOpen(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 14, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 14, scale: 0.97 }}
                            role="dialog"
                            aria-modal="true"
                            aria-label="Get the DBI Marketplace app"
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-[0_24px_60px_-16px_rgba(15,23,42,0.45)]"
                        >
                            <button
                                type="button"
                                onClick={() => setAppOpen(false)}
                                aria-label="Close"
                                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                            >
                                <X size={16} />
                            </button>
                            <div className="mx-auto h-24 w-28">
                                <Image src="/assets/tiles/market.webp" alt="" width={588} height={513} unoptimized className="h-full w-full object-contain mix-blend-multiply brightness-[1.34] contrast-[0.78] saturate-[0.74]" />
                            </div>
                            <h3 className="mt-2 text-xl font-black text-[#0d1d3a]">
                                DBI <span className="text-[#2563eb]">Marketplace</span>
                            </h3>
                            <p className="mt-1 text-sm font-medium text-slate-600">Get the DBI Marketplace app.</p>

                            <div className="mt-5 space-y-2.5">
                                <a
                                    href={PLAY_STORE_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0d1d3a] px-4 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-[#1b3b7a] active:scale-95"
                                >
                                    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                                        <path d="M3.6 2.4 13.4 12 3.6 21.6a1.6 1.6 0 0 1-.6-1.2V3.6c0-.5.2-.9.6-1.2Z" fill="#00d2ff" />
                                        <path d="m16.7 8.7-3.3 3.3 3.3 3.3 3.8-2.2c.9-.5.9-1.7 0-2.2l-3.8-2.2Z" fill="#ffd400" />
                                        <path d="M3.6 2.4c.4-.3.9-.3 1.4 0l11.7 6.3L13.4 12 3.6 2.4Z" fill="#00e676" />
                                        <path d="M3.6 21.6 13.4 12l3.3 3.3L5 21.6c-.5.3-1 .3-1.4 0Z" fill="#ff3d57" />
                                    </svg>
                                    Get it on Google Play
                                </a>
                                <div className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-400">
                                    iPhone
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-700">Coming soon</span>
                                </div>
                            </div>

                            <a
                                href={MARKETPLACE_WEB_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#2563eb] hover:underline"
                            >
                                Or open it on the web <ArrowRight size={13} />
                            </a>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Full-page chat: opens as soon as a question is asked */}
            <AnimatePresence>
                {chatOpen && (
                    <motion.div
                        key="ask-chat"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Ask DBI"
                        className="fixed inset-0 z-[10000] flex flex-col bg-gradient-to-b from-[#f3f7fb] via-[#f7fafd] to-white"
                    >
                        <div className="flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-2.5 backdrop-blur sm:px-6">
                            <div className="flex items-center gap-3">
                                <Image src="/assets/hero-robot.webp" alt="" width={40} height={40} className="h-10 w-10 object-contain" />
                                <div className="leading-tight">
                                    <p className="text-sm font-black text-[#0d1d3a]">
                                        Ask <span className="text-[#2563eb]">DBI</span>
                                    </p>
                                    <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={closeChat}
                                aria-label="Close and go back"
                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
                            >
                                <X size={14} /> Close
                            </button>
                        </div>

                        {/* Open any product directly */}
                        <div className="border-b border-slate-200 bg-white/80 px-4 py-2 sm:px-6">
                            <div className="mx-auto flex max-w-3xl items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none]">
                                <span className="shrink-0 text-[10px] font-black uppercase tracking-wider text-slate-400">Open directly</span>
                                {PRODUCT_LINKS.map((p) => (
                                    <ProductButton key={p.name} p={p} />
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 text-left sm:px-6">
                                {messages.map((m, i) => (
                                    <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                                        <div className={`flex max-w-[92%] flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                                            {m.imageUrl && (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={m.imageUrl} alt="Scanned" className="mb-1.5 h-32 w-auto rounded-xl border border-slate-200 object-cover" />
                                            )}
                                            <div
                                                className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm sm:text-[15px] ${
                                                    m.role === "user"
                                                        ? "rounded-br-sm bg-blue-600 text-white"
                                                        : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                                                }`}
                                            >
                                                {m.role === "assistant" ? <BotText text={m.content} /> : m.content}
                                            </div>
                                            {m.role === "assistant" && m.mapLink && (
                                                <Link
                                                    href={m.mapLink.href}
                                                    className="mt-2 flex items-center gap-1 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                                                >
                                                    <MapPin className="h-3.5 w-3.5" /> {m.mapLink.label}
                                                </Link>
                                            )}
                                            {m.role === "assistant" && m.actions && m.actions.length > 0 && (
                                                <div className="mt-2 flex flex-wrap gap-2">
                                                    {m.actions.map((a, ai) =>
                                                        a.kind === "pdf" ? (
                                                            <a
                                                                key={ai}
                                                                href={PRODUCT_INFO[a.product].pdf}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-800 shadow-sm hover:bg-slate-50"
                                                            >
                                                                <FileText size={13} /> {PRODUCT_INFO[a.product].name} presentation (PDF)
                                                            </a>
                                                        ) : (
                                                            <button
                                                                key={ai}
                                                                type="button"
                                                                onClick={() => setEnquiry(a.product)}
                                                                className="inline-flex items-center gap-1.5 rounded-full bg-[#1d4ed8] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#1e40af]"
                                                            >
                                                                Get pricing / enquiry form
                                                            </button>
                                                        )
                                                    )}
                                                </div>
                                            )}
                                            {m.role === "assistant" && (() => {
                                                const asked = messages[i - 1]?.role === "user" ? messages[i - 1].content : "";
                                                const related = productsIn(asked, m.content);
                                                return related.length > 0 ? (
                                                    <div className="mt-2 flex flex-wrap gap-2">
                                                        {related.map((p) => (
                                                            <ProductButton key={p.name} p={p} open />
                                                        ))}
                                                    </div>
                                                ) : null;
                                            })()}
                                            {m.role === "assistant" && m.listings && m.listings.length > 0 && (
                                                <div className="w-full sm:w-[34rem]">
                                                    <AskListingCards listings={m.listings} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {loading && (
                                    <div className="flex justify-start">
                                        <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm">
                                            <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500" />
                                            <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:0.2s]" />
                                            <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:0.4s]" />
                                        </div>
                                    </div>
                                )}
                                <div ref={endRef} />
                            </div>
                        </div>

                        <div className="border-t border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
                            <div className="mx-auto w-full max-w-3xl">{askForm("ask-chat-input")}</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
