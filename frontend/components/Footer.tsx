"use client";

import { useState, useEffect } from "react";
import {
    Twitter, Facebook, Instagram, Linkedin,
    Send
} from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { BrandLogo } from "./BrandLogo";
import { ERP_FEATURES, SERVICES } from "@/lib/platform";

const QUICK_LINKS = [
    { name: "Register Logistics Partner", href: "/register/logistics" },
    { name: "Why Logistics", href: "/why-logistics" },
    { name: "ERP Logistics", href: "/erp-logistics" },
    { name: "Listing Plans", href: "/mapping-plans" },
    { name: "All Features", href: "/features" },
];

const LINK_COLUMNS = [
    { title: "ERP Features", links: ERP_FEATURES.slice(0, 8).map((f) => ({ name: f.name, href: `/features/${f.slug}` })) },
    { title: "Services", links: SERVICES.map((s) => ({ name: s.name, href: `/services/${s.slug}` })) },
];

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
                    toast.success("Subscribed successfully! Welcome to Pincode Partner.");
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
                                Run a fleet, warehouse, or courier? Get discovered on Pincode Partner.
                            </h3>
                            <p className="mt-1.5 text-[13px] sm:text-sm text-blue-100 font-medium max-w-lg">
                                Register your logistics business in minutes and connect with shippers searching for verified carriers right now.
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

                {/* Brand, quick links, useful links */}
                <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-9 sm:gap-10 lg:gap-6 xl:gap-8 pb-10 sm:pb-16">

                    {/* Column 1: Brand Logo, Description & Social Icons */}
                    <div className="col-span-2 lg:col-span-4 flex flex-col items-center md:items-start text-center md:text-left pr-0 lg:pr-6">
                        
                        {/* Brand Logo */}
                        <div className="flex items-center mb-5 sm:mb-6">
                            <Link href="/" className="flex items-center gap-3 min-w-0 flex-shrink-0 hover:opacity-90 transition-opacity whitespace-nowrap" aria-label="Pincode Partner Home">
                                <BrandLogo />
                            </Link>
                        </div>

                        {/* Description with Generous Leading and Spacing */}
                        <p className="text-[13.5px] leading-[1.75] text-slate-600 max-w-sm mb-6 sm:mb-7 font-medium">
                            India&apos;s verified logistics network connecting shippers, fleet operators, warehouses, and courier partners across every corridor.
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

                    {LINK_COLUMNS.map((col) => (
                        <div key={col.title} className="lg:col-span-2">
                            <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-[#0d1d3a] mb-5 sm:mb-6">{col.title}</h4>
                            <ul className="space-y-3.5">
                                {col.links.map((item) => (
                                    <li key={item.href}>
                                        <Link href={item.href} className="group flex items-start gap-2 text-[13px] font-semibold text-slate-600 transition-all hover:text-[#1d4ed8]">
                                            <span className="text-[12px] font-black text-[#1d4ed8] transition-transform duration-200 group-hover:translate-x-1">→</span>
                                            <span>{item.name}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    {/* Column 2: Quick Links */}
                    <div className="lg:col-span-2">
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
                        </ul>
                    </div>

                    {/* Column 3: Useful Links */}
                    <div className="lg:col-span-2">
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

                </div>

                {/* Bottom Bar: Copyright & Made in India */}
                <div className="pt-8 sm:pt-10 border-t border-slate-200/90 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
                    <p className="text-center sm:text-left font-medium">
                        © 2026 <strong className="text-slate-900 font-bold">Pincode Partner</strong>. All rights reserved.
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
        </footer>
    );
}