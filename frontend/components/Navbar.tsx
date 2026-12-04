

"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown, ChevronRight, Rocket, Map, ShieldCheck, PieChart, Search, Building2, Store, Handshake, Briefcase, Globe, Zap, Target, Sparkles, Circle, User, Settings, LogOut, Heart } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import NotificationBell from "./NotificationBell";
import { getDecryptedItem, removeEncryptedItem } from "@/lib/storage";
import { ERP_FEATURES } from "@/lib/platform";

const navItems = [
    { name: "Why Logistics", href: "/why-logistics" },
    { name: "ERP Logistics", href: "/erp-logistics" },
    { name: "Listing Plans", href: "/mapping-plans" },
    { name: "About Us", href: "/about" },
];

// "Features" menu: the Logistics ERP features, two columns
const FeaturesMenu = ({ isOpen, onOpen, onClose }: { isOpen: boolean; onOpen: () => void; onClose: () => void }) => (
    <div className="relative py-2" onMouseEnter={onOpen} onMouseLeave={onClose}>
        <Link
            href="/features"
            onClick={onClose}
            onFocus={onOpen}
            className={`flex items-center gap-1 text-[13.5px] font-semibold transition-colors duration-200 ${
                isOpen ? "text-[#1e3a8a]" : "text-[#1e40af] hover:text-[#1e3a8a]"
            }`}
        >
            Features
            <ChevronDown size={14} className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
        </Link>

        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-1/2 top-full z-50 mt-1 grid w-[540px] -translate-x-1/2 grid-cols-2 gap-1 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-[0_12px_32px_rgba(15,23,42,0.1)]"
                >
                    {ERP_FEATURES.map((f) => (
                        <Link
                            key={f.slug}
                            href={`/features/${f.slug}`}
                            onClick={onClose}
                            className="group flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-blue-50/80"
                        >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 group-hover:bg-[#2563eb] group-hover:text-white">
                                <f.icon size={15} />
                            </span>
                            <span className="text-xs font-bold text-slate-800 group-hover:text-[#2563eb]">{f.name}</span>
                        </Link>
                    ))}
                </motion.div>
            )}
        </AnimatePresence>
    </div>
);

export default function Navbar() {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [mobileFeaturesOpen, setMobileFeaturesOpen] = useState(false);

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
                        <Link href="/" className="flex items-center gap-3 min-w-0 flex-shrink-0 hover:opacity-90 transition-opacity whitespace-nowrap" aria-label="Pincode Partner Home">
                            <BrandLogo />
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

                        <FeaturesMenu
                            isOpen={openDropdown === "Features"}
                            onOpen={() => setOpenDropdown("Features")}
                            onClose={() => setOpenDropdown(null)}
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
                                <button
                                    onClick={() => setMobileFeaturesOpen((v) => !v)}
                                    suppressHydrationWarning={true}
                                    aria-expanded={mobileFeaturesOpen}
                                    className={`flex w-full items-center justify-between px-2 py-2.5 text-[11px] font-black uppercase tracking-[0.2em] ${
                                        mobileFeaturesOpen ? "text-[#2563eb]" : "text-slate-500"
                                    }`}
                                >
                                    Features
                                    <ChevronDown size={14} className={`transition-transform duration-300 ${mobileFeaturesOpen ? "rotate-180" : ""}`} />
                                </button>
                                {mobileFeaturesOpen && (
                                    <div className="grid gap-1 pb-2">
                                        {ERP_FEATURES.map((f) => (
                                            <Link
                                                key={f.slug}
                                                href={`/features/${f.slug}`}
                                                onClick={() => setMobileOpen(false)}
                                                className="flex items-center gap-2.5 rounded-xl p-2 text-slate-700 hover:bg-slate-50"
                                            >
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                                                    <f.icon size={14} />
                                                </span>
                                                <span className="text-sm font-bold">{f.name}</span>
                                            </Link>
                                        ))}
                                    </div>
                                )}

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