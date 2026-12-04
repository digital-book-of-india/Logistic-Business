

"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown, ChevronRight, Rocket, Map, ShieldCheck, PieChart, Search, Building2, Store, Handshake, Briefcase, Globe, Zap, Target, Sparkles, Circle, User, Settings, LogOut, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import NotificationBell from "./NotificationBell";
import { getDecryptedItem, removeEncryptedItem } from "@/lib/storage";
import { getPageDetailHref } from "@/lib/page-routes";

const navItems = [
    { name: "Why DBI", href: "/why-dbi" },
    { name: "Join Community", href: "/join-community" },
    { name: "Mapping Plans", href: "/mapping-plans" },
    // separate franchise site: this link redirects there
    { name: "Franchise", href: "https://franchise.digitalbookofindia.com" },
];

const FEATURE_ICONS = [Building2, Map, ShieldCheck, PieChart, Search, Globe, Zap, Target, Sparkles, Rocket];
const SOLUTION_ICONS = [Rocket, Store, Handshake, Briefcase, Globe, Zap, Target, Sparkles, Building2, Map];

interface NavDropdownProps {
    title: string;
    items: NavItem[];
    isOpen: boolean;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    expandedCat: string | null;
    setExpandedCat: (id: string | null) => void;
    flyoutY: number;
    setFlyoutY: (y: number) => void;
}

const NavDropdown = ({
    title,
    items,
    isOpen,
    onMouseEnter,
    onMouseLeave,
    expandedCat,
    setExpandedCat,
    flyoutY,
    setFlyoutY
}: NavDropdownProps) => {
    const activeItem = items.find(i => i.categoryId === expandedCat);

    return (
        <div
            className="relative py-2"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        >
            <button
                type="button"
                suppressHydrationWarning={true}
                className={`flex items-center gap-1 text-[13.5px] font-semibold transition-colors duration-200 cursor-pointer ${
                    isOpen ? 'text-[#1e3a8a]' : 'text-[#1e40af] hover:text-[#1e3a8a] active:text-[#60a5fa]'
                }`}
            >
                {title}
                <ChevronDown size={14} className={`transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#1e3a8a]' : 'text-[#1e40af]/70'}`} />
            </button>

            <AnimatePresence>
                {isOpen && items.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-1 z-50 flex"
                    >
                        {/* Left Panel — Categories */}
                        <div className="w-80 p-2 rounded-2xl border border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.08)] backdrop-blur-2xl bg-white/95">
                            <div className="max-h-[65vh] overflow-y-auto custom-scrollbar relative">
                                {items.map((item) => {
                                    const isActive = expandedCat === item.categoryId;
                                    const hasSubs = item.subcategories.length > 0;

                                    return (
                                        <Link
                                            key={item.name}
                                            href={hasSubs ? '#' : (item.directPageId ? getPageDetailHref(item.directPageId) : '#')}
                                            onMouseEnter={(e) => {
                                                setExpandedCat(item.categoryId);
                                                if (hasSubs) {
                                                    const parent = e.currentTarget.offsetParent as HTMLElement;
                                                    if (parent) {
                                                        setFlyoutY(e.currentTarget.offsetTop);
                                                    }
                                                } else {
                                                    setFlyoutY(0);
                                                }
                                            }}
                                            className={`relative group flex items-center gap-3.5 p-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
                                                isActive ? 'bg-blue-50/80 text-[#2563eb]' : 'hover:bg-slate-50 text-slate-700'
                                            }`}
                                        >
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
                                                isActive
                                                    ? 'bg-[#2563eb] text-white shadow-md shadow-blue-500/20 scale-105'
                                                    : 'bg-slate-100 text-slate-500 group-hover:text-[#2563eb]'
                                            }`}>
                                                <item.icon size={15} />
                                            </div>

                                            <div className="flex-1 flex items-center justify-between">
                                                <span className={`text-xs font-bold transition-colors ${
                                                    isActive ? 'text-[#2563eb]' : 'text-slate-800 group-hover:text-[#2563eb]'
                                                }`}>
                                                    {item.name}
                                                </span>
                                                {hasSubs && (
                                                    <ChevronRight size={14} className={`transition-all duration-300 ${
                                                        isActive ? 'text-[#2563eb] translate-x-0.5' : 'text-slate-400'
                                                    }`} />
                                                )}
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Right Panel — Subcategories flyout */}
                        <div className="relative pointer-events-none">
                            <AnimatePresence>
                                {activeItem && activeItem.subcategories.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0, y: flyoutY }}
                                        exit={{ opacity: 0, x: -10 }}
                                        transition={{
                                            opacity: { duration: 0.2 },
                                            x: { duration: 0.2 },
                                            y: { type: "spring", stiffness: 300, damping: 30 }
                                        }}
                                        className="w-72 ml-2 p-2 rounded-2xl border border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.08)] h-fit backdrop-blur-2xl pointer-events-auto bg-white/95"
                                    >
                                        <div className="px-3 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                                            {activeItem.name}
                                        </div>
                                        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                                            {activeItem.subcategories.map((sub) => (
                                                <Link
                                                    key={sub.id}
                                                    href={getPageDetailHref(sub.id)}
                                                    className="group flex items-center gap-2 p-1.5 rounded-lg transition-all duration-200 text-slate-700 hover:text-[#2563eb] hover:bg-blue-50/70"
                                                >
                                                    <div className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 bg-slate-100 text-slate-400 group-hover:text-[#2563eb]">
                                                        <Circle size={5} fill="currentColor" />
                                                    </div>
                                                    <div className="flex-1 text-[11px] font-medium transition-colors">
                                                        {sub.name}
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

interface NavItem {
    name: string;
    subcategories: { name: string; id: string }[];
    icon: any;
    categoryId: string;
    directPageId?: string;
}

export default function Navbar() {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [features, setFeatures] = useState<NavItem[]>([]);
    const [solutions, setSolutions] = useState<NavItem[]>([]);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [expandedCat, setExpandedCat] = useState<string | null>(null);
    const [flyoutY, setFlyoutY] = useState(0);
    const [mobileExpandedCat, setMobileExpandedCat] = useState<string | null>(null);
    const [mobileSectionOpen, setMobileSectionOpen] = useState<string | null>(null);

    // Auth State
    const [businessUser, setBusinessUser] = useState<any>(null);
    const [regularUser, setRegularUser] = useState<any>(null);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [authLoading, setAuthLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    const API = process.env.NEXT_PUBLIC_API_URL;

    useEffect(() => {
        setMounted(true);
        try {
            const cachedUserStr = localStorage.getItem('dbi_cached_user');
            if (cachedUserStr) {
                const cachedUser = JSON.parse(cachedUserStr);
                if (cachedUser.type === 'business') {
                    setBusinessUser(cachedUser.user);
                } else if (cachedUser.type === 'regular') {
                    setRegularUser(cachedUser.user);
                }
                setAuthLoading(false);
            }
        } catch (e) {
            // ignore
        }
    }, []);

    useEffect(() => {
        const handler = () => {
            setScrolled(window.scrollY > 30);
        };
        handler();
        window.addEventListener("scroll", handler);
        return () => window.removeEventListener("scroll", handler);
    }, []);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setOpenDropdown(null);
                setUserMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [featRes, solRes, pageRes] = await Promise.all([
                    fetch(`${API}/features`).then(r => r.json()),
                    fetch(`${API}/solutions`).then(r => r.json()),
                    fetch(`${API}/page-details`).then(r => r.json()),
                ]);

                const subcatMap: Record<string, { name: string, id: string }[]> = {};
                const directCatMap: Record<string, string> = {};

                if (pageRes.success && pageRes.data) {
                    pageRes.data
                        .filter((p: any) => p.isActive && p.category)
                        .forEach((p: any) => {
                            const catId = p.category._id;
                            if (p.subcategory && p.subcategory.name && p.subcategory.name !== 'N/A') {
                                if (!subcatMap[catId]) subcatMap[catId] = [];
                                if (!subcatMap[catId].some(s => s.name === p.subcategory.name)) {
                                    subcatMap[catId].push({ name: p.subcategory.name, id: p._id });
                                }
                            } else {
                                directCatMap[catId] = p._id;
                            }
                        });
                }

                if (featRes.success && featRes.data?.length > 0) {
                    setFeatures(featRes.data
                        .filter((f: any) => f.isActive && f.category)
                        .reverse()
                        .map((f: any, i: number) => ({
                            name: f.category.name,
                            categoryId: f.category._id,
                            subcategories: subcatMap[f.category._id] || [],
                            directPageId: directCatMap[f.category._id],
                            icon: FEATURE_ICONS[i % FEATURE_ICONS.length],
                        }))
                    );
                }

                if (solRes.success && solRes.data?.length > 0) {
                    setSolutions(solRes.data
                        .filter((s: any) => s.isActive && s.category)
                        .map((s: any, i: number) => ({
                            name: s.category.name,
                            categoryId: s.category._id,
                            subcategories: subcatMap[s.category._id] || [],
                            directPageId: directCatMap[s.category._id],
                            icon: SOLUTION_ICONS[i % SOLUTION_ICONS.length],
                        }))
                    );
                }
            } catch (err) {
                // boundary
            }
        };

        const fetchUser = async () => {
            if (!localStorage.getItem('dbi_cached_user') && !localStorage.getItem('dbi_has_session')) {
                setAuthLoading(false);
                return;
            }
            try {
                const res = await fetch(`${API}/auth/me`, { credentials: 'include' });
                const data = await res.json();
                if (data.success) {
                    const user = data.data;
                    if (user.businessName || user.officialEmailAddress) {
                        setBusinessUser(user);
                        localStorage.setItem('dbi_cached_user', JSON.stringify({ type: 'business', user }));
                    } else {
                        setRegularUser(user);
                        localStorage.setItem('dbi_cached_user', JSON.stringify({ type: 'regular', user }));
                    }
                } else {
                    localStorage.removeItem('dbi_cached_user');
                    setBusinessUser(null);
                    setRegularUser(null);
                }
            } catch (err) {
                // fail safe
            } finally {
                setAuthLoading(false);
            }
        };

        fetchData();
        fetchUser();
    }, [API]);

    const handleLogout = async () => {
        try {
            await fetch(`${API}/auth/logout`, { credentials: 'include' });
            await fetch(`${API}/business/logout`, { credentials: 'include' });
        } catch (err) {
            // catch
        }
        removeEncryptedItem("businessToken");
        removeEncryptedItem("userToken");
        localStorage.removeItem("dbi_cached_user");
        localStorage.removeItem("dbi_has_session");
        setBusinessUser(null);
        setRegularUser(null);
        window.location.href = '/';
    };

    return (
        <header>
            <nav
                className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
                    scrolled
                        ? "bg-[#f3f7fb]/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.06)]"
                        : "bg-[#f3f7fb]/90 backdrop-blur-sm border-b border-slate-200/70"
                }`}
            >
                <div className="container mx-auto flex items-center justify-between h-20 sm:h-22 px-4 sm:px-6 lg:px-8 max-w-[1440px]">
                    
                    {/* Brand Logo - 100% Seamlessly Blended (No Grey Box) */}
                    <div className="flex items-center">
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

                    {/* Desktop Navigation Links */}
                    <div className="hidden xl:flex items-center gap-7">
                        <Link
                            href={navItems[0].href}
                            className="text-[13.5px] font-semibold text-[#1e40af] hover:text-[#1e3a8a] active:text-[#60a5fa] transition-colors"
                        >
                            {navItems[0].name}
                        </Link>

                        <NavDropdown
                            title="Features"
                            items={features}
                            isOpen={openDropdown === "Features"}
                            onMouseEnter={() => { setOpenDropdown("Features"); setExpandedCat(null); setFlyoutY(0); }}
                            onMouseLeave={() => { setOpenDropdown(null); setExpandedCat(null); setFlyoutY(0); }}
                            expandedCat={expandedCat}
                            setExpandedCat={setExpandedCat}
                            flyoutY={flyoutY}
                            setFlyoutY={setFlyoutY}
                        />

                        <NavDropdown
                            title="Solutions"
                            items={solutions}
                            isOpen={openDropdown === "Solutions"}
                            onMouseEnter={() => { setOpenDropdown("Solutions"); setExpandedCat(null); setFlyoutY(0); }}
                            onMouseLeave={() => { setOpenDropdown(null); setExpandedCat(null); setFlyoutY(0); }}
                            expandedCat={expandedCat}
                            setExpandedCat={setExpandedCat}
                            flyoutY={flyoutY}
                            setFlyoutY={setFlyoutY}
                        />

                        {navItems.slice(1).map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="text-[13.5px] font-semibold text-[#1e40af] hover:text-[#1e3a8a] active:text-[#60a5fa] transition-colors"
                            >
                                {item.name}
                            </Link>
                        ))}
                    </div>

                    {/* Right Action Buttons */}
                    <div className="hidden xl:flex items-center gap-3">
                        {(mounted && !authLoading) ? (
                            <div className="flex items-center gap-3">
                                {businessUser || regularUser ? (
                                    <div className="relative isolate" ref={dropdownRef}>
                                        <button
                                            onClick={() => setUserMenuOpen(!userMenuOpen)}
                                            suppressHydrationWarning={true}
                                            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#2563eb]/50 text-slate-800 shadow-sm transition-all"
                                        >
                                            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-blue-50 text-[#2563eb]">
                                                {(businessUser ? (businessUser.brandName || businessUser.businessName) : (regularUser?.name || 'U')).charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex flex-col items-start leading-none gap-0.5 max-w-[120px]">
                                                <span className="text-[11px] font-bold truncate w-full">
                                                    {businessUser ? (businessUser.brandName || businessUser.businessName) : regularUser?.name}
                                                </span>
                                                <span className="text-[8px] uppercase tracking-widest text-slate-400 font-black">
                                                    {businessUser ? 'Business' : 'User'}
                                                </span>
                                            </div>
                                            <ChevronDown size={14} className={`text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180 text-blue-600' : ''}`} />
                                        </button>

                                        <AnimatePresence>
                                            {userMenuOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    className="absolute right-0 top-full mt-2 w-56 p-2 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-xl shadow-2xl z-[100]"
                                                >
                                                    <div className="px-3 py-2 border-b border-slate-100 mb-2 pb-3 pt-1">
                                                        <p className="text-xs uppercase tracking-wider font-bold text-slate-400">Signed in as</p>
                                                        <p className="text-sm font-bold truncate text-slate-900">{businessUser ? businessUser.officialEmailAddress : regularUser?.email}</p>
                                                    </div>

                                                    <div className="space-y-1">
                                                        <Link
                                                            href={businessUser ? "/profile" : "/user-profile"}
                                                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#2563eb] transition-colors"
                                                        >
                                                            <User size={16} /> {businessUser ? 'Business Profile' : 'User Profile'}
                                                        </Link>
                                                        <Link
                                                            href="/wishlist"
                                                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#2563eb] transition-colors"
                                                        >
                                                            <Heart size={16} /> Wishlist
                                                        </Link>
                                                        <Link
                                                            href={businessUser ? "/settings/2fa" : "/user-settings/2fa"}
                                                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#2563eb] transition-colors"
                                                        >
                                                            <ShieldCheck size={16} /> 2-Step Verification
                                                        </Link>
                                                    </div>

                                                    <div className="mt-2 pt-2 border-t border-slate-100">
                                                        <button
                                                            onClick={handleLogout}
                                                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors"
                                                        >
                                                            <LogOut size={16} /> Logout
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ) : (
                                    /* LOGIN & SIGN UP Pill Buttons */
                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/login?redirect=${encodeURIComponent(pathname || '/')}`}
                                            className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-700 hover:text-[#2563eb] bg-white hover:bg-slate-50 border border-slate-200/90 rounded-full shadow-sm active:scale-95 transition-all"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            href={`/register?redirect=${encodeURIComponent(pathname || '/')}`}
                                            className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-700 hover:text-[#2563eb] bg-white hover:bg-slate-50 border border-slate-200/90 rounded-full shadow-sm active:scale-95 transition-all"
                                        >
                                            Sign Up
                                        </Link>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <div className="w-20 h-8 rounded-full bg-slate-200/70 animate-pulse" />
                                <div className="w-20 h-8 rounded-full bg-slate-200/70 animate-pulse" />
                            </div>
                        )}

                        {/* Register Business button (Business Suites is hidden for now) */}
                        <Button
                            variant="default"
                            size="sm"
                            className="font-bold border-none transition-all duration-300 rounded-full px-5 h-9 bg-[#1d4ed8] text-white hover:bg-[#1e40af] shadow-[0_4px_14px_rgba(29,78,216,0.3)] hover:shadow-[0_6px_18px_rgba(29,78,216,0.4)] active:scale-95"
                            asChild
                        >
                            <Link href="/community/register" className="flex items-center gap-2">
                                <Briefcase size={14} />
                                <span>Register Business</span>
                            </Link>
                        </Button>
                    </div>

                    {/* Mobile Hamburger Menu Button */}
                    <div className="flex xl:hidden items-center gap-3">
                        <button
                            className="text-slate-800 p-1 rounded-lg hover:bg-slate-100 transition-colors"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            suppressHydrationWarning={true}
                            aria-label={mobileOpen ? "Close menu" : "Open menu"}
                            aria-expanded={mobileOpen}
                        >
                            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                <AnimatePresence>
                    {mobileOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="xl:hidden border-t border-slate-200/80 px-4 pb-8 overflow-y-auto max-h-[85vh] bg-white/95 backdrop-blur-xl shadow-xl"
                        >
                            <div className="pt-4 grid gap-1">
                                {[
                                    { title: "Features", data: features },
                                    { title: "Solutions", data: solutions }
                                ].map((section) => {
                                    const isSectionOpen = mobileSectionOpen === section.title;
                                    return (
                                        <div key={section.title} className="space-y-0">
                                            <button
                                                onClick={() => setMobileSectionOpen(isSectionOpen ? null : section.title)}
                                                suppressHydrationWarning={true}
                                                className={`w-full flex items-center justify-between py-2.5 px-2 text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${
                                                    isSectionOpen ? 'text-[#2563eb]' : 'text-slate-500'
                                                }`}
                                            >
                                                {section.title}
                                                <ChevronDown size={14} className={`transition-transform duration-300 ${isSectionOpen ? 'rotate-180 text-blue-600' : ''}`} />
                                            </button>

                                            <AnimatePresence>
                                                {isSectionOpen && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.25 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="grid gap-1 pb-2">
                                                            {section.data.map((item) => {
                                                                const isExpanded = mobileExpandedCat === item.categoryId;
                                                                const hasSubs = item.subcategories.length > 0;

                                                                return (
                                                                    <div key={item.name} className="overflow-hidden">
                                                                        <Link
                                                                            href={hasSubs ? '#' : (item.directPageId ? getPageDetailHref(item.directPageId) : '#')}
                                                                            onClick={(e) => {
                                                                                if (hasSubs) {
                                                                                    e.preventDefault();
                                                                                    setMobileExpandedCat(isExpanded ? null : item.categoryId);
                                                                                } else if (!item.directPageId) {
                                                                                    e.preventDefault();
                                                                                } else {
                                                                                    setMobileOpen(false);
                                                                                }
                                                                            }}
                                                                            className={`w-full flex items-center justify-between p-2 rounded-xl transition-all ${
                                                                                isExpanded ? 'bg-blue-50/80 text-[#2563eb]' : 'text-slate-700 hover:bg-slate-50'
                                                                            }`}
                                                                        >
                                                                            <div className="flex items-center gap-2.5">
                                                                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                                                                    isExpanded ? 'bg-[#2563eb] text-white' : 'bg-slate-100 text-slate-500'
                                                                                }`}>
                                                                                    <item.icon size={14} />
                                                                                </div>
                                                                                <span className="text-sm font-bold tracking-tight">
                                                                                    {item.name}
                                                                                </span>
                                                                            </div>
                                                                            {hasSubs && (
                                                                                <ChevronRight size={14} className={`transition-transform duration-300 ${isExpanded ? 'rotate-90 text-[#2563eb]' : 'text-slate-400'}`} />
                                                                            )}
                                                                        </Link>

                                                                        <AnimatePresence>
                                                                            {isExpanded && hasSubs && (
                                                                                <motion.div
                                                                                    initial={{ height: 0, opacity: 0 }}
                                                                                    animate={{ height: 'auto', opacity: 1 }}
                                                                                    exit={{ height: 0, opacity: 0 }}
                                                                                    transition={{ duration: 0.2 }}
                                                                                    className="overflow-hidden"
                                                                                >
                                                                                    <div className="mt-1 ml-5 pl-4 border-l border-slate-200 grid gap-1 py-1">
                                                                                        {item.subcategories.map((sub) => (
                                                                                            <Link
                                                                                                key={sub.id}
                                                                                                href={getPageDetailHref(sub.id)}
                                                                                                onClick={() => {
                                                                                                    setMobileOpen(false);
                                                                                                    setMobileExpandedCat(null);
                                                                                                }}
                                                                                                className="flex items-center gap-2 p-2 rounded-lg text-slate-600 hover:text-[#2563eb] hover:bg-blue-50/50"
                                                                                            >
                                                                                                <Circle size={5} fill="currentColor" className="text-slate-400" />
                                                                                                <span className="text-xs font-medium">{sub.name}</span>
                                                                                            </Link>
                                                                                        ))}
                                                                                    </div>
                                                                                </motion.div>
                                                                            )}
                                                                        </AnimatePresence>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })}

                                <div className="h-px bg-slate-200/80 my-2" />

                                <div className="grid gap-1">
                                    {navItems.map((item) => (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className="block py-2 px-3 text-[14px] font-bold text-slate-700 hover:text-[#2563eb] rounded-xl hover:bg-slate-50 transition-colors"
                                            onClick={() => setMobileOpen(false)}
                                        >
                                            {item.name}
                                        </Link>
                                    ))}
                                </div>

                                <div className="flex flex-col gap-3 mt-4 w-full">
                                    {businessUser || regularUser ? (
                                        <div className="w-full flex flex-col gap-2">
                                            <div className="p-3.5 rounded-xl flex items-center gap-3 border border-slate-200 bg-slate-50">
                                                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold bg-blue-100 text-[#2563eb] shrink-0">
                                                    {(businessUser ? (businessUser.brandName || businessUser.businessName) : (regularUser?.name || 'U')).charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex flex-col overflow-hidden">
                                                    <span className="text-sm font-bold truncate text-slate-900">
                                                        {businessUser ? (businessUser.brandName || businessUser.businessName) : regularUser?.name}
                                                    </span>
                                                    <span className="text-[11px] truncate text-slate-500">
                                                        {businessUser ? businessUser.officialEmailAddress : regularUser?.email}
                                                    </span>
                                                </div>
                                            </div>

                                            <Link
                                                href="/wishlist"
                                                onClick={() => setMobileOpen(false)}
                                                className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl font-bold text-xs bg-slate-50 text-slate-700 border border-slate-200 hover:bg-blue-50 hover:text-[#2563eb] transition-colors"
                                            >
                                                <Heart size={15} /> Wishlist
                                            </Link>

                                            <button
                                                onClick={handleLogout}
                                                className="w-full mt-1 flex items-center justify-center gap-2 p-2.5 rounded-xl font-bold text-xs bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors"
                                            >
                                                <LogOut size={15} /> Logout
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-2">
                                            <Link 
                                                href={`/login?redirect=${encodeURIComponent(pathname || '/')}`} 
                                                onClick={() => setMobileOpen(false)} 
                                                className="w-full py-2.5 rounded-full border border-slate-200 bg-white text-slate-700 font-bold text-xs text-center shadow-sm"
                                            >
                                                Login
                                            </Link>
                                            <Link 
                                                href={`/register?redirect=${encodeURIComponent(pathname || '/')}`} 
                                                onClick={() => setMobileOpen(false)} 
                                                className="w-full py-2.5 rounded-full border border-slate-200 bg-white text-slate-700 font-bold text-xs text-center shadow-sm"
                                            >
                                                Sign Up
                                            </Link>
                                        </div>
                                    )}

                                    <Button
                                        variant="default"
                                        size="lg"
                                        className="w-full rounded-full bg-[#1d4ed8] text-white hover:bg-[#1e40af] font-bold text-sm shadow-md"
                                        asChild
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        <Link href="/community/register" className="flex items-center justify-center gap-2">
                                            <Briefcase size={16} />
                                            <span>Register Business</span>
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>
        </header>
    );
}