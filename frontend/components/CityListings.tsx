"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { AnimatePresence, motion } from "framer-motion";
import {
    Star,
    Phone,
    MapPin,
    Store,
    Heart,
    MoreVertical,
    MessageCircle,
    Map as MapIcon,
    Share2,
    ExternalLink,
} from "lucide-react";
import { getImageUrl } from "@/lib/image-utils";
import { isAllDaySlot } from "@/lib/openStatus";
import { useBusinessRatings } from "@/lib/useBusinessRatings";
import { businessPathSegment } from "@/lib/schema";
import LogisticsExtras, { isLogisticsCategory } from "@/components/logistics/LogisticsExtras";

// The listing card of the /search page (same markup and classes), used on the city pages.
// Rendered on the server too, so the names / categories / addresses are in the HTML for crawlers.

export interface CardItem {
    _id: string;
    brandName?: string;
    businessName?: string;
    businessCategory?: string;
    mainCategoryName?: string;
    subcategory?: string[];
    area?: string;
    locality?: string;
    city?: string;
    registeredOfficeAddress?: string;
    gpsCoordinates?: { lat?: number; lng?: number };
    primaryContactNumber?: string;
    officialWhatsAppNumber?: string;
    coverImage?: string;
    gallery?: string[];
    businessHours?: any;
    openingTime?: string;
    closingTime?: string;
    subscriptionStatus?: string;
}

// ─── helpers (same as the search page) ───
const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const fmt12 = (t?: string) => {
    if (!t) return "";
    if (/am|pm/i.test(t)) return t.toUpperCase();
    const [hStr, m = "00"] = t.split(":");
    const h = parseInt(hStr, 10);
    if (isNaN(h)) return t;
    return `${h % 12 || 12}:${m.padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

const toMin = (t: string) => {
    const [h, m] = (t || "0:0").split(":").map((n) => parseInt(n, 10) || 0);
    return h * 60 + m;
};

const parseHours = (item: CardItem) => {
    let hours = item.businessHours;
    if (typeof hours === "string") {
        try {
            hours = JSON.parse(hours);
        } catch {
            hours = null;
        }
    }
    return hours && typeof hours === "object" ? hours : null;
};

const todayInfo = (item: CardItem): { open: boolean | null; label: string } => {
    const hours = parseHours(item);
    const now = new Date();
    if (hours) {
        const today = hours[DAY_KEYS[now.getDay()]];
        if (!today?.isOpen || !today.slots?.length) return { open: false, label: "Closed today" };
        const mins = now.getHours() * 60 + now.getMinutes();
        const open = today.slots.some((s: any) => {
            const o = toMin(s.open),
                c = toMin(s.close);
            return c > o ? mins >= o && mins < c : mins >= o || mins < c;
        });
        const first = today.slots[0],
            last = today.slots[today.slots.length - 1];
        if (isAllDaySlot(first.open, last.close)) return { open, label: "24 Hours" };
        return { open, label: `${fmt12(first.open)} - ${fmt12(last.close)}` };
    }
    if (item.openingTime || item.closingTime) {
        return {
            open: null,
            label: `${fmt12(item.openingTime) || "09:00 AM"} - ${fmt12(item.closingTime) || "07:00 PM"}`,
        };
    }
    return { open: null, label: "" };
};

const isPremiumBiz = (item: CardItem) => item.subscriptionStatus === "active";
const categoryOf = (item: CardItem): string => item.mainCategoryName || item.businessCategory || "Other";
const compactNum = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K` : String(n));

function CardImageSlider({ item }: { item: CardItem }) {
    const images = [item.coverImage, ...(item.gallery || [])].filter(Boolean) as string[];
    const hasImages = images.length > 0;
    const [currentIndex, setCurrentIndex] = useState(0);
    // Only photos the slider has reached are loaded (12 cards x a whole gallery each was 100+ requests).
    const [reached, setReached] = useState(0);

    useEffect(() => {
        setReached((r) => Math.max(r, currentIndex));
    }, [currentIndex]);

    useEffect(() => {
        if (images.length > 1) {
            const timer = setInterval(() => {
                setCurrentIndex((prev) => (prev + 1) % images.length);
            }, 3000);
            return () => clearInterval(timer);
        }
    }, [images.length]);

    if (!hasImages) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-sky-100">
                <Image
                    src="/assets/default-cover.webp"
                    alt={item.businessName || "Business"}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
            </div>
        );
    }

    return (
        <div className="w-full h-full relative overflow-hidden">
            {images.slice(0, Math.max(reached, currentIndex) + 1).map((img, index) => (
                <Image
                    key={`${index}-${img}`}
                    src={getImageUrl(img)}
                    alt={item.businessName || "Business Image"}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 300px"
                    className={`object-cover transition-all duration-1000 group-hover:scale-105 ${
                        index === currentIndex ? "opacity-100" : "opacity-0"
                    }`}
                    // only the first photo of a card is loaded right away
                    loading={index === 0 ? undefined : "lazy"}
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = "/assets/icon-square-512.png";
                    }}
                />
            ))}
        </div>
    );
}

function RatingLine({ rating, count }: { rating: number; count: number }) {
    if (!rating) {
        return (
            <div className="flex items-center gap-1.5 text-[13px] text-slate-400 font-medium">
                <Star size={15} className="fill-slate-200 text-slate-200" /> New · No reviews yet
            </div>
        );
    }
    return (
        <div className="flex items-center gap-1.5 text-[13px]">
            <Star size={15} className="fill-amber-400 text-amber-400" />
            <span className="font-bold text-[#0d1d3a]">{rating.toFixed(1)}</span>
            <span className="text-slate-500">({compactNum(count)} reviews)</span>
        </div>
    );
}

function CardMenu({ item, href }: { item: CardItem; href: string }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const close = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, [open]);

    const share = () => {
        const url = `${window.location.origin}${href}`;
        if (navigator.share) {
            navigator.share({ title: item.brandName || item.businessName, url }).catch(() => {});
        } else {
            navigator.clipboard.writeText(url);
            alert("Link copied!");
        }
        setOpen(false);
    };

    const whatsapp = String(item.officialWhatsAppNumber || item.primaryContactNumber || "").replace(/\D/g, "");

    return (
        <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-label="More actions"
                className="w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#2563eb] hover:border-blue-200 flex items-center justify-center transition-colors cursor-pointer"
            >
                <MoreVertical size={16} />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 bottom-11 z-30 w-44 rounded-xl border border-slate-200 bg-white shadow-[0_18px_40px_-14px_rgba(13,29,58,0.35)] p-1.5"
                    >
                        {whatsapp && (
                            <a
                                href={`https://wa.me/${whatsapp}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                            >
                                <MessageCircle size={15} /> WhatsApp
                            </a>
                        )}
                        <Link
                            href={`/nearby-map?lat=${item.gpsCoordinates?.lat || ""}&lng=${item.gpsCoordinates?.lng || ""}&id=${item._id}`}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#2563eb]"
                        >
                            <MapIcon size={15} /> View on Map
                        </Link>
                        <button
                            type="button"
                            onClick={share}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#2563eb] cursor-pointer"
                        >
                            <Share2 size={15} /> Share
                        </button>
                        <Link
                            href={href}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#2563eb]"
                        >
                            <ExternalLink size={15} /> View Details
                        </Link>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function ListingCard({
    item,
    rating,
    reviews,
    isFav,
    onToggleFav,
}: {
    item: CardItem;
    rating: number;
    reviews: number;
    isFav: boolean;
    onToggleFav: () => void;
}) {
    const name = item.brandName || item.businessName || "Business";
    const href = `/business/${businessPathSegment(item._id, name)}`;
    const t = todayInfo(item);
    const sub = Array.isArray(item.subcategory) && item.subcategory.length ? item.subcategory.slice(0, 2).join(", ") : "";
    const place =
        [item.area || item.locality, item.city].filter(Boolean).join(", ") ||
        item.registeredOfficeAddress ||
        "Address not provided";
    // the site's own map (a listing without a GPS pin is placed there from its address)
    const directions = `/nearby-map?id=${item._id}`;
    const badge = isPremiumBiz(item) ? { text: "Featured", cls: "bg-amber-400 text-[#0d1d3a]" } : null;

    return (
        <article className="group relative flex w-full min-w-0 flex-col rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.2)] hover:shadow-[0_18px_40px_-16px_rgba(37,99,235,0.35)] hover:border-blue-200 hover:-translate-y-1 transition-all duration-300">
            {/* Image */}
            <div className="relative overflow-hidden bg-slate-100 aspect-[16/10] m-2 mb-0 rounded-xl">
                <Link href={href} aria-label={name} className="absolute inset-0 z-[1]" tabIndex={-1} />
                <CardImageSlider item={item} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
                {badge && (
                    <span className={`absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-md text-[11px] font-bold shadow-sm ${badge.cls}`}>
                        {badge.text}
                    </span>
                )}
                <button
                    type="button"
                    onClick={onToggleFav}
                    aria-label={isFav ? "Remove from saved" : "Save business"}
                    className="absolute top-2 right-2 z-10 w-9 h-9 rounded-full flex items-center justify-center bg-black/10 backdrop-blur-[2px] hover:bg-black/25 transition-colors cursor-pointer"
                >
                    <Heart size={20} className={isFav ? "fill-red-500 text-red-500" : "text-white drop-shadow"} />
                </button>
            </div>

            {/* Body */}
            <div className="p-3.5 sm:p-4 flex-1 flex flex-col gap-2 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="text-[17px] font-black tracking-tight text-[#0d1d3a] truncate group-hover:text-[#2563eb] transition-colors">
                        <Link href={href}>{name}</Link>
                    </h3>
                </div>

                <RatingLine rating={rating} count={reviews} />

                <div className="space-y-1.5 text-[13px] text-slate-600">
                    <p className="flex items-center gap-2 min-w-0">
                        <Store size={14} className="text-slate-400 shrink-0" />
                        <span className="truncate">
                            {categoryOf(item)}
                            {sub ? ` · ${sub}` : ""}
                        </span>
                    </p>
                    <p className="flex items-center gap-2 min-w-0">
                        <MapPin size={14} className="text-slate-400 shrink-0" />
                        <span className="truncate">{place}</span>
                    </p>
                    {t.label && (
                        <p className="flex items-center gap-2 min-w-0">
                            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${t.open === false ? "bg-red-500" : "bg-emerald-500"}`} />
                            <span className="truncate">
                                {t.open !== null && (
                                    <span className={`font-semibold ${t.open ? "text-emerald-600" : "text-red-500"}`}>
                                        {t.open ? "Open Now" : "Closed"} ·{" "}
                                    </span>
                                )}
                                {t.label}
                            </span>
                        </p>
                    )}
                </div>

                {isLogisticsCategory(item.businessCategory) && <LogisticsExtras id={item._id} />}

                <div className="mt-auto pt-2 flex items-center gap-2">
                    <a
                        href={item.primaryContactNumber ? `tel:${item.primaryContactNumber}` : `${href}#enquiry`}
                        className="flex-1 h-9 rounded-lg border border-slate-200 bg-white text-[#2563eb] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-blue-50 hover:border-blue-200 transition-colors"
                    >
                        <Phone size={15} className="fill-[#2563eb]/15" /> {item.primaryContactNumber ? "Call" : "Enquire"}
                    </a>
                    <a
                        href={directions}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-[1.4] h-9 rounded-lg border border-slate-200 bg-white text-[#2563eb] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-blue-50 hover:border-blue-200 transition-colors"
                    >
                        <MapPin size={15} className="fill-[#2563eb]/15" /> Direction
                    </a>
                    <CardMenu item={item} href={href} />
                </div>
            </div>
        </article>
    );
}

// The grid of cards. Ratings are looked up for the whole list in one call (the same call the
// listing pages use); a business with no reviews shows "New · No reviews yet".
export default function CityListings({
    items,
    onFavoritesChange,
}: {
    items: CardItem[];
    // called after the heart is toggled (the wishlist page uses it to drop removed businesses)
    onFavoritesChange?: (ids: string[]) => void;
}) {
    const ratings = useBusinessRatings(items.map((i) => i._id));
    const [favorites, setFavorites] = useState<string[]>([]);
    const router = useRouter();
    // Saving a business to the wishlist needs a login.
    const { isLoggedIn, loading: authLoading } = useAuth();

    useEffect(() => {
        if (!isLoggedIn) {
            setFavorites([]);
            return;
        }
        try {
            const saved = JSON.parse(localStorage.getItem("dbi_favorites") || "[]");
            if (Array.isArray(saved)) setFavorites(saved);
        } catch {}
    }, [isLoggedIn]);

    const toggleFavorite = (id: string) => {
        if (authLoading) return;
        if (!isLoggedIn) {
            router.push(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
            return;
        }
        setFavorites((prev) => {
            const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
            try {
                localStorage.setItem("dbi_favorites", JSON.stringify(next));
            } catch {}
            // defer so the parent is not updated while this component is rendering
            setTimeout(() => onFavoritesChange?.(next), 0);
            return next;
        });
    };

    return (
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
                <li key={item._id} className="flex">
                    <div className="flex w-full">
                        <ListingCard
                            item={item}
                            rating={ratings[item._id]?.average ?? 0}
                            reviews={ratings[item._id]?.total ?? 0}
                            isFav={favorites.includes(item._id)}
                            onToggleFav={() => toggleFavorite(item._id)}
                        />
                    </div>
                </li>
            ))}
        </ul>
    );
}
