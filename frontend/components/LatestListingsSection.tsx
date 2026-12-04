"use client";

import { memo, useEffect, useState, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useBusinessRatings } from "@/lib/useBusinessRatings";
import { keywordsForCategory } from "@/lib/categoryKeywords";
import { seededShuffle, useShuffleSeed } from "@/lib/shuffle";
import { useDistances, formatDistance, useUserPosition } from "@/lib/useDistances";
import { isOpenNow } from "@/lib/openStatus";
import {
  Building2,
  MapPin,
  Star,
  BadgeCheck,
  Phone,
  ArrowRight,
  Loader2,
  Sparkles,
  ChevronDown,
  Clock,
  Navigation,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Check,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as SelectPrimitive from "@radix-ui/react-select";

interface BusinessItem {
  _id: string;
  brandName?: string;
  businessName: string;
  businessCategory?: string;
  mainCategoryName?: string;
  city?: string;
  area?: string;
  locality?: string;
  coverImage?: string;
  primaryContactNumber?: string;
  rating?: number;
  averageRating?: number;
  reviewCount?: number;
  isVerified?: boolean;
  isCurrentlyOpen?: boolean;
  businessHours?: Record<string, { isOpen?: boolean; slots?: { open?: string; close?: string }[] }>;
  state?: string;
  keywords?: string[];
  description?: string;
  subcategory?: string[];
  natureOfBusiness?: string[];
  gpsCoordinates?: { lat?: number | null; lng?: number | null };
  fullAddress?: string;
  landmark?: string;
  businessType?: string;
  targetMarket?: string[] | string;
  createdAt?: string;
}

// Filter dropdown with our own popover list (Radix Select) instead of the browser's
// native one, so the options match the rest of the site: rounded card, blue highlight,
// tick on the chosen item. Radix does not allow an empty item value, so "" is mapped to ALL.
const ALL = "__all__";

type FilterOption = { value: string; label: string; count?: number };

function FilterSelect({
  value,
  onChange,
  label,
  icon: Icon,
  active,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  active?: boolean;
  options: FilterOption[];
}) {
  return (
    <SelectPrimitive.Root
      value={value === "" ? ALL : value}
      onValueChange={(v) => onChange(v === ALL ? "" : v)}
    >
      <SelectPrimitive.Trigger
        aria-label={label}
        className={`group flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 text-left text-[13px] font-semibold outline-none transition-colors focus-visible:border-blue-400 focus-visible:ring-4 focus-visible:ring-blue-100 data-[state=open]:border-blue-400 data-[state=open]:ring-4 data-[state=open]:ring-blue-100 ${
          active
            ? "border-blue-300 bg-blue-50/60 text-[#1d4ed8]"
            : "border-slate-200 bg-white text-[#0d1d3a] hover:border-blue-200"
        }`}
      >
        <Icon size={16} className={`shrink-0 ${active ? "text-[#2563eb]" : "text-slate-400"}`} />
        <span className="min-w-0 flex-1 truncate">
          <SelectPrimitive.Value />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            size={16}
            className="shrink-0 text-slate-500 transition-transform duration-200 group-data-[state=open]:rotate-180"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className="z-[200] w-[var(--radix-select-trigger-width)] min-w-[200px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_50px_-16px_rgba(13,29,58,0.3)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2"
        >
          <SelectPrimitive.Viewport className="max-h-[min(320px,var(--radix-select-content-available-height))] overflow-y-auto p-1.5">
            <p className="px-3 pb-1.5 pt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
              {label}
            </p>
            {options.map((o) => (
              <SelectPrimitive.Item
                key={o.value || ALL}
                value={o.value === "" ? ALL : o.value}
                className="relative flex min-h-10 cursor-pointer select-none items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#0d1d3a] outline-none transition-colors data-[highlighted]:bg-blue-50 data-[highlighted]:text-[#1d4ed8] data-[state=checked]:bg-blue-50/70 data-[state=checked]:text-[#2563eb]"
              >
                <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
                {o.count !== undefined && (
                  <span className="text-xs font-semibold text-slate-400">({o.count})</span>
                )}
                <SelectPrimitive.ItemIndicator className="ml-auto">
                  <Check size={16} className="text-[#2563eb]" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

const EMPTY_FILTERS = {
  q: "",
  category: "",
  city: "",
  openNow: false,
  minRating: 0,
  sort: "nearby",
};

const categoryOfBiz = (b: BusinessItem) => b.mainCategoryName || b.businessCategory || "";

function LatestListingsSection({
  query = "",
  category = "",
  location = "",
}: {
  query?: string;
  category?: string;
  location?: string;
}) {
  // When a search term/category/location is given, only matching listings are shown.
  // The backend's `q` already matches against city/area/locality/fullAddress, so the
  // location is folded into the free-text query rather than needing its own param.
  const filterParams = (() => {
    const p = new URLSearchParams();
    const q = [query.trim(), location.trim()].filter(Boolean).join(" ");
    if (q) p.set("q", q);
    if (category.trim()) p.set("category", category.trim());
    return p.toString();
  })();
  const isFiltered = filterParams.length > 0;
  const filterLabel = [query.trim(), location.trim()].filter(Boolean).join(" ") || category.trim();

  const PAGE_STEP = 12;
  const [businesses, setBusinesses] = useState<BusinessItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const user = useUserPosition();
  // keyword chips are reshuffled every 5 minutes (the listings themselves stay in distance order)
  const keywordSeed = useShuffleSeed();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const updateFilters = (patch: Partial<typeof EMPTY_FILTERS>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setVisibleCount(PAGE_STEP);
  };

  const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "https://api.digitalbookofindia.com/api"
  ).replace(/\/$/, "");
  const IMAGE_BASE = API_BASE.replace("/api", "");

  // Load every matching listing once; they are revealed page by page while scrolling
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setVisibleCount(PAGE_STEP);
    const fetchAll = async () => {
      try {
        const res = await fetch(`${API_BASE}/business/search${filterParams ? "?" + filterParams : ""}`);
        const data = await res.json();
        if (cancelled) return;
        if (data.success && Array.isArray(data.data)) {
          setBusinesses(data.data);
        } else if (Array.isArray(data.businesses)) {
          setBusinesses(data.businesses);
        } else {
          setBusinesses([]);
        }
      } catch (err) {
        if (!cancelled) setBusinesses([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchAll();
    return () => {
      cancelled = true;
    };
  }, [API_BASE, filterParams]);

  // Real review ratings for every loaded listing (needed to filter / sort by rating)
  const ratings = useBusinessRatings(businesses.map((b) => b._id).filter(Boolean));

  // Filter options built from the listings that exist
  const facets = useMemo(() => {
    const count = (vals: string[]) => {
      const m = new Map<string, number>();
      vals.filter(Boolean).forEach((v) => m.set(v, (m.get(v) || 0) + 1));
      return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
    };
    return {
      categories: count(businesses.map(categoryOfBiz)),
      cities: count(businesses.map((b) => b.city || "")),
    };
  }, [businesses]);

  // When the page was opened for a category / search term, that category is selected by default
  const preselectedFor = useRef<string>("");
  useEffect(() => {
    const wanted = (category || query || "").trim().toLowerCase();
    const key = `${wanted}|${businesses.length}`;
    if (!wanted || businesses.length === 0 || preselectedFor.current === key) return;
    preselectedFor.current = key;
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/(es|s)$/, "");
    const names = facets.categories.map(([n]) => n);
    const match =
      names.find((n) => norm(n) === norm(wanted)) ||
      names.find((n) => norm(n).includes(norm(wanted)) || norm(wanted).includes(norm(n))) ||
      (names.length === 1 ? names[0] : "");
    if (match) setFilters((prev) => (prev.category ? prev : { ...prev, category: match }));
  }, [businesses, category, query, facets.categories]);

  const activeFilterCount =
    (filters.q.trim() ? 1 : 0) +
    (filters.category ? 1 : 0) +
    (filters.city ? 1 : 0) +
    (filters.openNow ? 1 : 0) +
    (filters.minRating ? 1 : 0) +
    0;

  const filteredBusinesses = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return businesses.filter((b) => {
      if (q) {
        const hay = [
          b.brandName,
          b.businessName,
          categoryOfBiz(b),
          b.city,
          b.area,
          b.locality,
          b.description,
          ...(Array.isArray(b.keywords) ? b.keywords : []),
          ...(Array.isArray(b.subcategory) ? b.subcategory : []),
          ...(Array.isArray(b.natureOfBusiness) ? b.natureOfBusiness : []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        // every word must appear somewhere in the name / category / keywords / place
        const words = q.split(/\s+/).filter((w) => w && !["in", "near", "me", "at", "the", "of", "and", "for", "best"].includes(w));
        if (!words.every((w) => hay.includes(w))) return false;
      }
      if (filters.category && categoryOfBiz(b) !== filters.category) return false;
      if (filters.city && (b.city || "") !== filters.city) return false;
      if (filters.openNow && !isOpenNow(b)) return false;
      if (filters.minRating && (ratings[b._id]?.average ?? 0) < filters.minRating) return false;
      return true;
    });
  }, [businesses, filters, ratings]);

  // Real distance + drive time from the visitor's GPS (Mappls), worked out for every listing
  // in the background; saved coordinates are used when a listing has them.
  const distances = useDistances(
    filteredBusinesses.map((b) => ({
      id: b._id,
      lat: b.gpsCoordinates?.lat ?? null,
      lng: b.gpsCoordinates?.lng ?? null,
      name: b.brandName || b.businessName,
      address: [b.landmark || b.fullAddress, b.city].filter(Boolean).join(", "),
    }))
  );

  // Order: nearest first (small km -> large km). Nothing is shuffled.
  const shuffledBusinesses = useMemo(() => {
    // Open ones first, businesses without a photo at the very bottom. The chosen sort
    // (nearest / rating / name / newest) is kept inside each group.
    const rank = (list: BusinessItem[]): BusinessItem[] =>
      list
        .map((b, i) => ({ b, i, g: (b.coverImage ? 0 : 2) + (isOpenNow(b) ? 0 : 1) }))
        .sort((x, y) => x.g - y.g || x.i - y.i)
        .map((k) => k.b);
    const byName = (a: BusinessItem, b: BusinessItem) =>
      String(a.brandName || a.businessName).localeCompare(String(b.brandName || b.businessName));
    if (filters.sort === "rating") {
      return rank([...filteredBusinesses].sort(
        (a, b) =>
          (ratings[b._id]?.average ?? 0) - (ratings[a._id]?.average ?? 0) ||
          (ratings[b._id]?.total ?? 0) - (ratings[a._id]?.total ?? 0) ||
          byName(a, b)
      ));
    }
    if (filters.sort === "name") return rank([...filteredBusinesses].sort(byName));
    if (filters.sort === "newest") {
      return rank([...filteredBusinesses].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      ));
    }
    // nearby (default): without the visitor's location there is nothing to measure, so A-Z
    if (!user) return rank([...filteredBusinesses].sort(byName));
    const km = (b: BusinessItem): number => {
      const la = b.gpsCoordinates?.lat;
      const ln = b.gpsCoordinates?.lng;
      if (la != null && ln != null) {
        const R = 6371;
        const dLat = ((la - user.lat) * Math.PI) / 180;
        const dLng = ((ln - user.lng) * Math.PI) / 180;
        const x = Math.sin(dLat / 2) ** 2 + Math.cos((user.lat * Math.PI) / 180) * Math.cos((la * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
      }
      return distances[b._id]?.km ?? Number.POSITIVE_INFINITY; // not measured yet: goes last
    };
    return rank([...filteredBusinesses].sort((a, b) => km(a) - km(b) || byName(a, b)));
  }, [filteredBusinesses, filters.sort, ratings, user, distances]);
  const displayedBusinesses = useMemo(
    () => shuffledBusinesses.slice(0, visibleCount),
    [shuffledBusinesses, visibleCount]
  );
  const hasMore = visibleCount < shuffledBusinesses.length;
  const router = useRouter();

  // Auto-load the next batch when the bottom of the list comes into view
  useEffect(() => {
    if (!hasMore) return;
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          setVisibleCount((c) => c + PAGE_STEP);
        }
      },
      { rootMargin: "600px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, visibleCount]);

  if (loading) {
    return (
      <div className="w-full py-16 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563eb]" />
        <p className="text-xs uppercase tracking-widest font-bold text-slate-400">
          Loading Latest Businesses...
        </p>
      </div>
    );
  }

  // no matching listings: show nothing (the empty-state card was removed on purpose)
  if (businesses.length === 0) return null;

  return (
    <section className="w-full py-12 px-4 sm:px-6 lg:px-10 max-w-[1440px] mx-auto font-sans">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#2563eb] text-xs font-bold mb-2">
            <Sparkles size={14} className="text-amber-500 fill-amber-400" />
            Verified On Pincode Partner Platform
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0d1d3a] tracking-tight">
            {isFiltered ? (
              <>
                <span className="text-[#2563eb]">{filterLabel}</span> Listings
              </>
            ) : (
              <>
                Latest Business{" "}
                <span className="text-[#2563eb]">Listings</span>
              </>
            )}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {`Showing ${displayedBusinesses.length} of ${shuffledBusinesses.length}${activeFilterCount ? ` matching (${businesses.length} total)` : ""} verified ${shuffledBusinesses.length === 1 ? "listing" : "listings"}${isFiltered ? ` for "${filterLabel}"` : " across Bharat"} · order refreshes every 5 minutes`}
          </p>
        </div>

      </div>

      {/* Filters */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-3">
          <p className="flex items-center gap-2 text-sm font-black text-[#0d1d3a]">
            <SlidersHorizontal size={16} className="text-[#2563eb]" /> Filters
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-[#2563eb] px-2 py-0.5 text-[10px] font-black text-white">{activeFilterCount}</span>
            )}
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => updateFilters(EMPTY_FILTERS)}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#2563eb] cursor-pointer"
            >
              <X size={13} /> Clear all
            </button>
          )}
        </div>

        <div className="relative mb-3">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={filters.q}
            onChange={(e) => updateFilters({ q: e.target.value })}
            placeholder="Search by name, category or area..."
            className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-[13px] font-semibold text-[#0d1d3a] placeholder:font-normal placeholder:text-slate-500 outline-none hover:border-blue-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
          />
        </div>

        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2.5">
          <FilterSelect
            label="Category"
            icon={Building2}
            value={filters.category}
            active={!!filters.category}
            onChange={(v) => updateFilters({ category: v })}
            options={[
              { value: "", label: "All categories" },
              ...facets.categories.map(([name, n]) => ({ value: name, label: name, count: n })),
            ]}
          />
          <FilterSelect
            label="City"
            icon={MapPin}
            value={filters.city}
            active={!!filters.city}
            onChange={(v) => updateFilters({ city: v })}
            options={[
              { value: "", label: "All cities" },
              ...facets.cities.map(([name, n]) => ({ value: name, label: name, count: n })),
            ]}
          />
          <FilterSelect
            label="Minimum rating"
            icon={Star}
            value={String(filters.minRating)}
            active={filters.minRating > 0}
            onChange={(v) => updateFilters({ minRating: Number(v) })}
            options={[
              { value: "0", label: "Any rating" },
              { value: "4.5", label: "4.5 & above" },
              { value: "4", label: "4.0 & above" },
              { value: "3", label: "3.0 & above" },
            ]}
          />
          <FilterSelect
            label="Sort by"
            icon={ArrowUpDown}
            value={filters.sort}
            onChange={(v) => updateFilters({ sort: v })}
            options={[
              { value: "nearby", label: "Sort: Nearest first" },
              { value: "rating", label: "Sort: Top rated" },
              { value: "newest", label: "Sort: Newest" },
              { value: "name", label: "Sort: Name A-Z" },
            ]}
          />
          <button
            type="button"
            onClick={() => updateFilters({ openNow: !filters.openNow })}
            aria-pressed={filters.openNow}
            className={`h-11 inline-flex items-center justify-center gap-2 rounded-xl border px-4 text-[13px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 ${
              filters.openNow
                ? "bg-[#2563eb] border-[#2563eb] text-white"
                : "bg-white border-slate-200 text-[#0d1d3a] hover:border-blue-200"
            }`}
          >
            <Clock size={16} className={filters.openNow ? "text-white" : "text-slate-400"} /> Open now
          </button>
        </div>

        {filters.sort === "nearby" && (
          <p className="mt-3 text-xs font-semibold text-slate-500">
            {user
              ? "Nearest listings first, by road distance from your location."
              : "Allow location access to see the nearest listings first."}
          </p>
        )}

        {/* Keywords for the chosen category */}
        {filters.category && (
          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="mb-2 text-[11px] font-black uppercase tracking-widest text-slate-400">
              Popular in {filters.category}
            </p>
            <div className="flex flex-wrap gap-2">
              {seededShuffle(keywordsForCategory(filters.category), keywordSeed).map((kw) => {
                const active = filters.q.trim().toLowerCase() === kw.toLowerCase();
                return (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => updateFilters({ q: active ? "" : kw })}
                    className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#2563eb] border-[#2563eb] text-white"
                        : "bg-blue-50/70 border-blue-100 text-[#1d4ed8] hover:bg-[#2563eb] hover:text-white"
                    }`}
                  >
                    {kw}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {shuffledBusinesses.length === 0 && (
        <div className="mb-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
          <p className="text-sm font-black text-[#0d1d3a]">No listings match these filters</p>
          <button
            type="button"
            onClick={() => updateFilters(EMPTY_FILTERS)}
            className="mt-3 text-sm font-bold text-[#2563eb] underline cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Grid: 10 items (or all items when expanded) */}
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
      >
        <AnimatePresence>
          {displayedBusinesses.map((biz, idx) => {
            const name = biz.brandName || biz.businessName;
            const category =
              biz.mainCategoryName || biz.businessCategory || "Business";
            const location =
              [biz.area || biz.locality, biz.city].filter(Boolean).join(", ") ||
              "India";
            const ratingInfo = ratings[biz._id];
            const rating = ratingInfo?.average ?? 0;
            const reviewTotal = ratingInfo?.total ?? 0;

            const imageUrl = biz.coverImage
              ? biz.coverImage.startsWith("http")
                ? biz.coverImage
                : `${IMAGE_BASE}/${biz.coverImage}`
              : null;

            return (
              <motion.article
                layout
                key={biz._id || idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.02, 0.4) }}
                onClick={() => router.push(`/business/${biz._id}`)}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 shadow-xs hover:shadow-[0_12px_28px_-10px_rgba(37,99,235,0.25)] transition-all duration-300 flex flex-col overflow-hidden group cursor-pointer"
              >
                {/* Image Preview */}
                <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "/assets/icon-square-512.png";
                      }}
                    />
                  ) : (
                    <Image
                      src="/assets/default-cover.webp"
                      alt={name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-xs text-[10px] font-bold text-slate-700 shadow-2xs">
                    {category}
                  </span>
                </div>

                {/* Info Container */}
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <h3
                        className="text-sm font-black text-[#0d1d3a] truncate group-hover:text-[#2563eb] transition-colors"
                        title={name}
                      >
                        {name}
                      </h3>
                      <span
                        className={`ml-auto shrink-0 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold border ${
                          isOpenNow(biz)
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-red-50 border-red-200 text-red-600"
                        }`}
                        title={isOpenNow(biz) ? "Open now" : "Closed now"}
                      >
                        <Clock size={11} />
                        {isOpenNow(biz) ? "Open" : "Closed"}
                      </span>
                    </div>

                    <p className="flex items-center gap-1.5 text-xs text-slate-500 mb-2 truncate">
                      <MapPin size={12} className="text-slate-400 shrink-0" />
                      <span className="truncate">{location}</span>
                    </p>
                    {distances[biz._id] && (
                      <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-100 px-2 py-0.5 text-[11px] font-bold text-[#2563eb]">
                        <Navigation size={11} /> {formatDistance(distances[biz._id])} away
                      </p>
                    )}

                    <div className="flex items-center gap-1 text-xs">
                      <Star size={13} className="fill-amber-400 text-amber-400" />
                      <span className="font-bold text-[#0d1d3a]">
                        {rating.toFixed(1)}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        ({reviewTotal})
                      </span>
                    </div>
                  </div>

                  {/* Card CTA */}
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5">
                    <Link
                      href={`/business/${biz._id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-blue-50 hover:bg-[#2563eb] text-[#2563eb] hover:text-white text-xs font-bold text-center transition-colors cursor-pointer"
                    >
                      View Details
                    </Link>
                    <a
                      href={biz.primaryContactNumber ? `tel:${biz.primaryContactNumber}` : `/business/${biz._id}#enquiry`}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={biz.primaryContactNumber ? "Call business" : "Send enquiry"}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Phone size={13} /> {biz.primaryContactNumber ? "Call" : "Enquire"}
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Infinite scroll: more listings load automatically */}
      <div ref={sentinelRef} className="mt-8 flex flex-col items-center justify-center gap-2 min-h-[48px]">
        {hasMore ? (
          <Loader2 className="w-6 h-6 animate-spin text-[#2563eb]" />
        ) : (
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
            Over 4,000+ Categories Available
          </p>
        )}
      </div>
    </section>
  );
}

// Props are plain strings, so while the visitor types in the search box (which re-renders
// the page) this whole list is skipped instead of being re-computed on every keystroke.
export default memo(LatestListingsSection);
