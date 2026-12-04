"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
    Twitter, Facebook, Instagram, Linkedin,
    Send, BadgeCheck
} from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getPageDetailHref } from "@/lib/page-routes";

// Features and Solutions are not plain links: they open the same lists as the navbar menus (see FooterMenu below).
const QUICK_LINKS = [
    { name: "Register Your Business", href: "/community/register" },
    { name: "Why DBI", href: "/why-dbi" },
    { name: "Join Community", href: "/community" },
    { name: "Mapping Plans", href: "/mapping-plans" },
];

type MenuItem = { name: string; directPageId?: string; subs: { name: string; id: string }[] };

// A "Features" / "Solutions" row in the footer. It opens the list in a popup (FooterMenuModal), not inside the footer.
function FooterMenuButton({ title, count, onOpen }: { title: string; count: number; onOpen: () => void }) {
    if (!count) return null;
    return (
        <li>
            <button
                type="button"
                onClick={onOpen}
                className="text-[13px] font-semibold text-slate-600 hover:text-[#1d4ed8] transition-all flex items-center gap-2 group cursor-pointer"
            >
                <span className="text-[#1d4ed8] text-[12px] font-black transition-transform duration-200 group-hover:translate-x-1">→</span>
                <span className="group-hover:translate-x-0.5 transition-transform duration-200">{title}</span>
            </button>
        </li>
    );
}

// The popup: every category with its pages listed under it (same data as the navbar menus).
function FooterMenuModal({ title, items, onClose }: { title: string; items: MenuItem[]; onClose: () => void }) {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
            <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <h3 className="text-lg font-black uppercase tracking-wider text-[#0d1d3a]">{title}</h3>
                    <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800">
                        ✕
                    </button>
                </div>
                <div className="grid gap-x-8 gap-y-5 overflow-y-auto px-6 py-5 sm:grid-cols-2">
                    {items.map((it) => (
                        <div key={it.name}>
                            {it.subs.length === 0 && it.directPageId ? (
                                <Link href={getPageDetailHref(it.directPageId)} onClick={onClose} className="text-[14px] font-extrabold text-[#0d1d3a] hover:text-[#1d4ed8] transition-colors">
                                    {it.name}
                                </Link>
                            ) : (
                                <p className="text-[14px] font-extrabold text-[#0d1d3a]">{it.name}</p>
                            )}
                            {it.subs.length > 0 && (
                                <ul className="mt-2 space-y-1.5 border-l-2 border-blue-100 pl-3">
                                    {it.subs.map((sub) => (
                                        <li key={sub.id}>
                                            <Link href={getPageDetailHref(sub.id)} onClick={onClose} className="text-[13px] font-medium text-slate-600 hover:text-[#1d4ed8] transition-colors">
                                                {sub.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const USEFUL_LINKS = [
    { name: "About Us", href: "/about" },
    { name: "Careers", href: "/careers" },
    { name: "Contact Us", href: "/contact" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms & Conditions", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" },
    { name: "GDPR", href: "/gdpr" },
    { name: "Help & Support", href: "/support" },
];

const SOCIAL_LINKS = [
    { Icon: Facebook, href: "https://www.facebook.com/digitalbookofindia", label: "Facebook" },
    { Icon: Twitter, href: "https://x.com/DigitalBookOfIN", label: "X" },
    { Icon: Linkedin, href: "https://www.linkedin.com/company/digitalbookofindia/", label: "LinkedIn" },
    { Icon: Instagram, href: "https://www.instagram.com/digitalbookofindia4", label: "Instagram" },
];

// Pages that already show their own "Register your business" banner right above the footer:
// the footer one is hidden there so two register banners never sit back to back.
const PAGES_WITH_OWN_REGISTER_CTA = ["/listing-benefits", "/community", "/how-to-register", "/creator-studio", "/mapping-plans"];

export default function Footer() {
    const { isLoggedIn, user, type } = useAuth();
    const [email, setEmail] = useState("");
    const [subscribing, setSubscribing] = useState(false);
    const router = useRouter();
    const pathname = usePathname();
    const showRegisterCta = !PAGES_WITH_OWN_REGISTER_CTA.includes((pathname || "").replace(/\/+$/, ""));

    useEffect(() => {
        if (isLoggedIn && user && user.email) {
            setEmail(user.email);
        }
    }, [isLoggedIn, user]);

    // Features / Solutions lists: the same three API calls the navbar menus use
    const [featureItems, setFeatureItems] = useState<MenuItem[]>([]);
    const [solutionItems, setSolutionItems] = useState<MenuItem[]>([]);
    const [menuOpen, setMenuOpen] = useState<"Features" | "Solutions" | null>(null);
    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const API = process.env.NEXT_PUBLIC_API_URL;
                const [featRes, solRes, pageRes] = await Promise.all([
                    fetch(`${API}/features`).then((r) => r.json()),
                    fetch(`${API}/solutions`).then((r) => r.json()),
                    fetch(`${API}/page-details`).then((r) => r.json()),
                ]);
                const subMap: Record<string, { name: string; id: string }[]> = {};
                const directMap: Record<string, string> = {};
                (pageRes?.data || [])
                    .filter((p: any) => p.isActive && p.category)
                    .forEach((p: any) => {
                        const cat = p.category._id;
                        if (p.subcategory?.name && p.subcategory.name !== "N/A") {
                            subMap[cat] = subMap[cat] || [];
                            if (!subMap[cat].some((s) => s.name === p.subcategory.name)) subMap[cat].push({ name: p.subcategory.name, id: p._id });
                        } else {
                            directMap[cat] = p._id;
                        }
                    });
                const toItems = (rows: any[]): MenuItem[] =>
                    rows
                        .filter((x: any) => x.isActive && x.category)
                        .map((x: any) => ({ name: x.category.name, directPageId: directMap[x.category._id], subs: subMap[x.category._id] || [] }));
                if (!alive) return;
                if (featRes?.success) setFeatureItems(toItems([...(featRes.data || [])].reverse()));
                if (solRes?.success) setSolutionItems(toItems(solRes.data || []));
            } catch {
                /* the footer simply shows no Features / Solutions rows */
            }
        })();
        return () => {
            alive = false;
        };
    }, []);

    const handleSubscribe = async () => {
        if (!email.trim()) return;

        if (!isLoggedIn) {
            router.push(`/login?redirect=${encodeURIComponent(pathname || "/")}`);
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            const { toast } = await import("sonner");
            toast.error("Please enter a valid email address");
            return;
        }

        setSubscribing(true);
        try {
            const API = process.env.NEXT_PUBLIC_API_URL;
            const res = await fetch(`${API}/newsletter/subscribe`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email.trim(),
                    userId: user?._id || user?.id,
                    userModel: type === "business" ? "Business" : "User",
                }),
            });
            const data = await res.json();

            const { toast } = await import("sonner");
            if (data.success) {
                if (data.message === "Already subscribed") {
                    toast.info("You are already subscribed to our updates!");
                } else {
                    toast.success("Subscribed successfully! Welcome to Digital Book of India.");
                }
                setEmail("");
            } else {
                toast.error(data.message || "Subscription failed. Please try again.");
            }
        } catch (error) {
            const { toast } = await import("sonner");
            toast.error("Connection failed. Please try again.");
        } finally {
            setSubscribing(false);
        }
    };

    return (
        <footer className="relative bg-[#f3f7fb] border-t border-slate-200/90 text-slate-800 select-none overflow-hidden pt-14 sm:pt-20 pb-10 sm:pb-12">
            {/* Seamless atmospheric lighting gradient matching the page */}
            <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-[#eaf2fb] to-transparent pointer-events-none" />
            <div className="absolute -bottom-24 left-[10%] w-[450px] h-[450px] rounded-full bg-[#dbebfb]/50 blur-[140px] pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative">

                {/* Register Business CTA Banner */}
                {showRegisterCta && (
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#4f46e5] px-6 sm:px-10 py-8 sm:py-10 mb-12 sm:mb-16 shadow-[0_20px_50px_-15px_rgba(37,99,235,0.45)]">
                    <div className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-indigo-400/20 blur-3xl" />
                    <div className="relative flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
                        <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1 text-[10.5px] font-black uppercase tracking-wider text-white mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Accepting New Listings
                            </span>
                            <h3 className="text-xl sm:text-2xl lg:text-[26px] font-black text-white tracking-tight leading-snug">
                                Own a business? Get discovered on Digital Book of India.
                            </h3>
                            <p className="mt-1.5 text-[13px] sm:text-sm text-blue-100 font-medium max-w-lg">
                                List your business in minutes and reach customers searching for you right now.
                            </p>
                        </div>
                        <Link
                            href="/community/register"
                            className="shrink-0 inline-flex items-center gap-2 rounded-full bg-white hover:bg-blue-50 text-[#1d4ed8] px-6 sm:px-7 py-3 text-sm font-black tracking-wide shadow-lg transition-all hover:-translate-y-0.5 active:scale-95"
                        >
                            Register Your Business
                            <span className="text-base leading-none">→</span>
                        </Link>
                    </div>
                </div>
                )}

                {/* 5-Column Grid matching WhatsApp Reference with Pro Spacing */}
                <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-9 sm:gap-10 lg:gap-8 xl:gap-10 pb-10 sm:pb-16">

                    {/* Column 1: Brand Logo, Description & Social Icons */}
                    <div className="col-span-2 lg:col-span-4 flex flex-col items-center md:items-start text-center md:text-left pr-0 lg:pr-6">
                        
                        {/* Brand Logo */}
                        <div className="flex items-center mb-5 sm:mb-6">
                            <Link href="/" className="flex items-center gap-3 min-w-0 flex-shrink-0 hover:opacity-90 transition-opacity whitespace-nowrap">
                                <div className="relative flex items-center gap-2.5">
                                    <Image
                                        src="/assets/dbi-mark.png"
                                        alt="Digital Book of India"
                                        sizes="80px"
                                        width={743}
                                        height={499}
                                        className="h-11 sm:h-12 w-auto shrink-0 object-contain"
                                        priority
                                    />
                                    <div className="flex flex-col items-start text-left leading-none">
                                        <span className="text-[15px] sm:text-[17px] font-extrabold text-[#0b1530] tracking-tight">DIGITAL BOOK</span>
                                        <span className="text-[15px] sm:text-[17px] font-extrabold text-blue-600 tracking-tight mt-1">OF INDIA</span>
                                        <span className="mt-1 block h-[2px] w-8 rounded-full bg-orange-500" />
                                        <span className="mt-1 text-[8px] sm:text-[9px] font-bold tracking-[0.2em] text-slate-600 whitespace-nowrap">FIND <span className="text-orange-500 mx-0.5">•</span> CONNECT <span className="text-orange-500 mx-0.5">•</span> GROW</span>
                                    </div>
                                </div>
                            </Link>
                        </div>

                        {/* Description with Generous Leading and Spacing */}
                        <p className="text-[13.5px] leading-[1.75] text-slate-600 max-w-sm mb-6 sm:mb-7 font-medium">
                            India&apos;s leading digital directory for businesses, professionals and communities. Connect, grow and build your future with us.
                        </p>

                        {/* Circular 3D Social Buttons */}
                        <div className="flex items-center gap-3">
                            {SOCIAL_LINKS.map(({ Icon, href, label }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className="w-9 h-9 rounded-full bg-[#dbeafe] border border-[#bfdbfe] shadow-sm flex items-center justify-center text-[#0d1d3a] hover:bg-[#1d4ed8] hover:text-white hover:border-[#1d4ed8] hover:-translate-y-1 hover:shadow-md transition-all duration-300 active:scale-95"
                                >
                                    <Icon size={16} strokeWidth={2.2} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div className="lg:col-span-2 justify-self-center md:justify-self-auto">
                        <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-[#0d1d3a] mb-5 sm:mb-6">
                            Quick Links
                        </h4>
                        <ul className="space-y-3.5">
                            {QUICK_LINKS.map((item) => (
                                <li key={item.name}>
                                    <Link
                                        href={item.href}
                                        className="text-[13px] font-semibold text-slate-600 hover:text-[#1d4ed8] transition-all flex items-center gap-2 group cursor-pointer"
                                    >
                                        <span className="text-[#1d4ed8] text-[12px] font-black transition-transform duration-200 group-hover:translate-x-1">
                                            →
                                        </span>
                                        <span className="group-hover:translate-x-0.5 transition-transform duration-200">
                                            {item.name}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                            <FooterMenuButton title="Features" count={featureItems.length} onOpen={() => setMenuOpen("Features")} />
                            <FooterMenuButton title="Solutions" count={solutionItems.length} onOpen={() => setMenuOpen("Solutions")} />
                        </ul>
                    </div>

                    {/* Column 3: Useful Links */}
                    <div className="lg:col-span-2 justify-self-center md:justify-self-auto">
                        <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-[#0d1d3a] mb-5 sm:mb-6">
                            Useful Links
                        </h4>
                        <ul className="space-y-3.5">
                            {USEFUL_LINKS.map((item) => (
                                <li key={item.name}>
                                    <Link
                                        href={item.href}
                                        className="text-[13px] font-semibold text-slate-600 hover:text-[#1d4ed8] transition-all flex items-center gap-2 group cursor-pointer"
                                    >
                                        <span className="text-[#1d4ed8] text-[12px] font-black transition-transform duration-200 group-hover:translate-x-1">
                                            →
                                        </span>
                                        <span className="group-hover:translate-x-0.5 transition-transform duration-200">
                                            {item.name}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 4: Startup India recognition */}
                    <div className="col-span-2 md:col-span-1 lg:col-span-2 flex flex-col items-center md:items-stretch text-center md:text-left">
                        {/* Startup India recognition */}
                        <div className="w-full max-w-[280px] lg:max-w-none flex flex-col gap-3">
                            {/* Recognition badges (display only: the certificate is not opened from here) */}
                            <div className="w-full flex flex-col rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-white p-3.5 shadow-sm text-left">
                                <div className="h-11 flex items-center rounded-xl bg-white border border-emerald-100 px-3">
                                    <Image
                                        src="/assets/dpiit-startup-india-logo.png"
                                        alt="DPIIT Startup India"
                                        width={222}
                                        height={82}
                                        className="h-8 w-auto max-w-full object-contain object-left"
                                    />
                                </div>
                                <div className="mt-3 flex items-center gap-2">
                                    <BadgeCheck size={18} className="shrink-0 text-emerald-600" />
                                    <span className="text-[13px] font-black leading-tight text-[#0d1d3a]">Recognized Startup</span>
                                </div>
                                <span className="mt-2 self-start whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                                    Certificate No. DIPP287429
                                </span>
                            </div>

                            <div className="w-full flex flex-col rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/70 via-white to-white p-3.5 shadow-sm text-left">
                                <div className="h-11 flex items-center rounded-xl bg-white border border-blue-100 px-3">
                                    <Image
                                        src="/assets/msme-logo.png"
                                        alt="Ministry of Micro, Small & Medium Enterprises"
                                        width={552}
                                        height={108}
                                        className="h-auto max-h-8 w-full object-contain object-left"
                                    />
                                </div>
                                <div className="mt-3 flex items-center gap-2">
                                    <BadgeCheck size={18} className="shrink-0 text-[#2563eb]" />
                                    <span className="text-[13px] font-black leading-tight text-[#0d1d3a]">MSME Certified</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Column 5: Download Our App */}
                    <div className="col-span-2 md:col-span-1 lg:col-span-2 flex flex-col items-center md:items-start lg:items-end text-center md:text-left">
                        <div className="w-full lg:max-w-[170px]">
                            <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-[#0d1d3a] mb-2.5">
                                Download Our App
                            </h4>
                            <p className="text-[12px] text-slate-600 font-medium leading-[1.65] mb-4">
                                The Digital Book of India app is now available on Android.
                            </p>

                            <div className="flex flex-row lg:flex-col items-center lg:items-start justify-center md:justify-start gap-2.5 w-full">
                                <a
                                    href="https://play.google.com/store/apps/details?id=com.digitalbookofindia.marketplace&hl=en_IN"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Get the Digital Book of India app on Google Play"
                                    className="transition-transform hover:-translate-y-0.5 active:scale-95"
                                >
                                    <img
                                        src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                                        alt="Get it on Google Play"
                                        width={140}
                                        height={42}
                                        className="h-9 w-auto rounded-lg shadow-sm"
                                        loading="lazy"
                                    />
                                </a>
                                <img
                                    src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg"
                                    alt="App Store (coming soon)"
                                    width={140}
                                    height={42}
                                    className="h-9 w-auto rounded-lg shadow-sm opacity-60 pointer-events-none select-none"
                                    loading="lazy"
                                />
                            </div>
                            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[10.5px] font-black uppercase tracking-wider text-amber-600">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                iPhone coming soon
                            </span>
                        </div>
                    </div>

                </div>

                {/* Bottom Bar: Copyright & Made in India */}
                <div className="pt-8 sm:pt-10 border-t border-slate-200/90 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
                    <p className="text-center sm:text-left font-medium">
                        © 2026 <strong className="text-slate-900 font-bold">Digital Book of India</strong>. All rights reserved.
                    </p>

                    <div className="flex items-center gap-2.5 font-bold">
                        <span className="relative flex h-4 w-4 shrink-0 items-center justify-center rounded-full overflow-hidden border border-slate-300 shadow-xs">
                            <span className="absolute inset-x-0 top-0 h-[33.33%] bg-[#FF9933]" />
                            <span className="absolute inset-x-0 top-[33.33%] h-[33.34%] bg-white flex items-center justify-center">
                                <svg className="h-1.5 w-1.5 text-[#000080]" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" fill="none" />
                                    <circle cx="12" cy="12" r="2" fill="currentColor" />
                                </svg>
                            </span>
                            <span className="absolute inset-x-0 bottom-0 h-[33.33%] bg-[#128807]" />
                        </span>
                        <span className="text-[#0d1d3a]">Made in India</span>
                    </div>
                </div>

            </div>
            {menuOpen && (
                <FooterMenuModal title={menuOpen} items={menuOpen === "Features" ? featureItems : solutionItems} onClose={() => setMenuOpen(null)} />
            )}
        </footer>
    );
}