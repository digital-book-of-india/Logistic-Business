"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Star, Store, Phone, Loader2, Sparkles } from "lucide-react";
import { useBusinessRatings } from "@/lib/useBusinessRatings";
import LogisticsExtras, { isLogisticsCategory } from "@/components/logistics/LogisticsExtras";


interface BusinessItem {
  _id: string;
  brandName?: string;
  businessName: string;
  businessCategory?: string;
  mainCategoryName?: string;
  subcategory?: string[];
  city?: string;
  area?: string;
  locality?: string;
  coverImage?: string;
  primaryContactNumber?: string;
  businessHours?: Record<string, { isOpen?: boolean; slots?: { open?: string; close?: string }[] }>;
  openingTime?: string;
  closingTime?: string;
}

const SHOW_COUNT = 8;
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

function todayInfo(item: BusinessItem): { open: boolean | null; label: string } {
  const hours = item.businessHours;
  if (hours && typeof hours === "object") {
    const today = hours[DAY_KEYS[new Date().getDay()]];
    if (!today?.isOpen || !today.slots?.length) return { open: false, label: "Closed today" };
    const mins = new Date().getHours() * 60 + new Date().getMinutes();
    const open = today.slots.some((s) => {
      const o = toMin(s.open || ""), c = toMin(s.close || "");
      return c > o ? mins >= o && mins < c : mins >= o || mins < c;
    });
    const first = today.slots[0], last = today.slots[today.slots.length - 1];
    return { open, label: `${fmt12(first.open)} - ${fmt12(last.close)}` };
  }
  if (item.openingTime || item.closingTime) {
    return { open: null, label: `${fmt12(item.openingTime) || "09:00 AM"} - ${fmt12(item.closingTime) || "07:00 PM"}` };
  }
  return { open: null, label: "" };
}

// Home page teaser: real logistics listings from the DB (this platform only ever lists
// "Logistics & Transportation" businesses, so /business/search needs no category filter).
// Shows the first 8 cards in a single row that auto-scrolls continuously (pauses on hover).
export default function FeaturedListingsSection({ initialBusinesses }: { initialBusinesses?: BusinessItem[] }) {
  const hasInitial = Array.isArray(initialBusinesses) && initialBusinesses.length > 0;
  const [businesses, setBusinesses] = useState<BusinessItem[]>(hasInitial ? initialBusinesses! : []);
  // Data already came from the server (page.tsx), so there is nothing to wait for on mount.
  const [loading, setLoading] = useState(!hasInitial);
  const router = useRouter();

  const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "https://api.digitalbookofindia.com/api"
  ).replace(/\/$/, "");
  const IMAGE_BASE = API_BASE.replace("/api", "");

  useEffect(() => {
    if (hasInitial) return; // only fetch client-side as a fallback when no server data was passed
    let cancelled = false;
    fetch(`${API_BASE}/business/search`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.success && Array.isArray(data.data)) setBusinesses(data.data);
        else if (Array.isArray(data.businesses)) setBusinesses(data.businesses);
      })
      .catch(() => {
        if (!cancelled) setBusinesses([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [API_BASE, hasInitial]);

  const ratings = useBusinessRatings(businesses.map((b) => b._id).filter(Boolean));

  const displayed = useMemo(() => {
    return [...businesses]
      .map((b, i) => ({ b, i, rank: b.coverImage ? 0 : 1 }))
      .sort((x, y) => x.rank - y.rank || x.i - y.i)
      .map((x) => x.b)
      .slice(0, SHOW_COUNT);
  }, [businesses]);

  // Duplicated once so the row scrolls in a seamless loop (translateX 0 -> -50%)
  const loopItems = displayed.length ? [...displayed, ...displayed] : [];

  if (loading) {
    return (
      <div className="w-full py-16 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563eb]" />
        <p className="text-xs uppercase tracking-widest font-bold text-slate-400">
          Loading Logistics Partners...
        </p>
      </div>
    );
  }

  if (businesses.length === 0) return null;

  return (
    <section className="relative w-full bg-[#f3f7fb] py-14 sm:py-16 font-sans overflow-hidden">
      <div className="pointer-events-none absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#e5eff9]/90 to-transparent -z-0" />
      <div className="pointer-events-none absolute top-1/3 left-[8%] w-[420px] h-[420px] rounded-full bg-[#cce1f8]/40 blur-[130px] -z-0" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-blue-100 text-[#2563eb] text-[11px] font-black uppercase tracking-widest mb-3 shadow-sm">
              <Sparkles size={14} className="text-amber-500 fill-amber-400" />
              Verified On Pincode Partner Platform
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight text-[#0d1d3a] leading-[1.1]">
              Our Logistics <span className="text-[#2563eb]">Partners</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2.5 font-medium">
              Verified logistics listings across Bharat
            </p>
          </div>
          <Link
            href="/search"
            className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] px-5 py-2.5 text-xs sm:text-sm font-black text-white shadow-[0_8px_22px_rgba(29,78,216,0.32)] transition-all duration-300 hover:bg-[#1e40af] active:scale-95"
          >
            View All Listings
          </Link>
        </div>

        <div className="relative overflow-hidden">
          <div className="flex w-max gap-5 animate-marquee hover:[animation-play-state:paused]">
          {loopItems.map((biz, idx) => {
            const name = biz.brandName || biz.businessName;
            const category = biz.mainCategoryName || biz.businessCategory || "Logistics";
            const sub = Array.isArray(biz.subcategory) && biz.subcategory.length ? biz.subcategory.slice(0, 2).join(", ") : "";
            const place = [biz.area || biz.locality, biz.city].filter(Boolean).join(", ") || "India";
            const ratingInfo = ratings[biz._id];
            const rating = ratingInfo?.average ?? 0;
            const reviewTotal = ratingInfo?.total ?? 0;
            const t = todayInfo(biz);

            const imageUrl = biz.coverImage
              ? biz.coverImage.startsWith("http")
                ? biz.coverImage
                : `${IMAGE_BASE}/${biz.coverImage}`
              : null;

            return (
              <article
                key={`${biz._id}-${idx}`}
                onClick={() => router.push(`/business/${biz._id}`)}
                className="group relative w-[270px] sm:w-[290px] shrink-0 flex flex-col rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.2)] hover:shadow-[0_18px_40px_-16px_rgba(37,99,235,0.35)] hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 cursor-pointer"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden m-2 mb-0 rounded-xl">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={name}
                      fill
                      sizes="290px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/assets/icon-square-512.png";
                      }}
                    />
                  ) : (
                    <Image src="/assets/default-cover.webp" alt={name} fill sizes="290px" className="object-cover" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
                </div>

                <div className="p-3.5 flex-1 flex flex-col gap-2 min-w-0">
                  <h3 className="text-[15px] font-black tracking-tight text-[#0d1d3a] truncate group-hover:text-[#2563eb] transition-colors">
                    {name}
                  </h3>

                  {rating ? (
                    <div className="flex items-center gap-1.5 text-[13px]">
                      <Star size={14} className="fill-amber-400 text-amber-400" />
                      <span className="font-bold text-[#0d1d3a]">{rating.toFixed(1)}</span>
                      <span className="text-slate-500">({reviewTotal} reviews)</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[13px] text-slate-400 font-medium">
                      <Star size={14} className="fill-slate-200 text-slate-200" /> New · No reviews yet
                    </div>
                  )}

                  <div className="space-y-1.5 text-[13px] text-slate-600">
                    <p className="flex items-center gap-2 min-w-0">
                      <Store size={14} className="text-slate-400 shrink-0" />
                      <span className="truncate">
                        {category}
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

                  {isLogisticsCategory(biz.businessCategory) && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <LogisticsExtras id={biz._id} />
                    </div>
                  )}

                  <div className="mt-auto pt-2 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <a
                      href={biz.primaryContactNumber ? `tel:${biz.primaryContactNumber}` : `/business/${biz._id}#enquiry`}
                      className="flex-1 h-9 rounded-lg border border-slate-200 bg-white text-[#2563eb] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-blue-50 hover:border-blue-200 transition-colors"
                    >
                      <Phone size={15} className="fill-[#2563eb]/15" /> {biz.primaryContactNumber ? "Call" : "Enquire"}
                    </a>
                    <Link
                      href={`/nearby-map?id=${biz._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-[1.4] h-9 rounded-lg border border-slate-200 bg-white text-[#2563eb] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-blue-50 hover:border-blue-200 transition-colors"
                    >
                      <MapPin size={15} className="fill-[#2563eb]/15" /> Direction
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
