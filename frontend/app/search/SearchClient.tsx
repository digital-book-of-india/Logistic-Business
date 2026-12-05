




// "use client";

// import {
//   setEncryptedItem,
//   getDecryptedItem,
//   getDecryptedJSON,
//   removeEncryptedItem,
// } from "@/lib/storage";
// import { useState, useEffect, useMemo, useRef, Suspense } from "react";
// import { useSearchParams, useRouter } from "next/navigation";
// import Image from "next/image";
// import Navbar from "@/components/Navbar";
// import Footer from "@/components/Footer";
// import {
//   Search,
//   MapPin,
//   Star,
//   Phone,
//   Loader2,
//   BadgeCheck,
//   MessageCircle,
//   Navigation,
//   Share2,
//   Heart,
//   ChevronDown,
//   ChevronLeft,
//   ChevronRight,
//   LayoutGrid,
//   List,
//   MoreVertical,
//   Store,
//   Building2,
//   SlidersHorizontal,
//   X,
//   Crown,
//   ExternalLink,
//   Utensils,
//   Map as MapIcon,
// } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import Link from "next/link";
// import EmptyState from "@/components/EmptyState";

// const IMAGE_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");
// const PAGE_SIZE = 8;
// const POPULAR_SEARCHES = [
//   "Restaurant",
//   "Hospital",
//   "Hotel",
//   "Salon",
//   "Gym",
//   "Electronics",
//   "CA",
//   "Hospitality",
//   "Real Estate",
// ];
// const MORE_SEARCHES = [
//   "Cafe",
//   "School",
//   "Dentist",
//   "Pharmacy",
//   "Bakery",
//   "Travel Agency",
//   "Plumber",
//   "Electrician",
// ];
// const RATING_OPTIONS = [4.5, 4.0, 3.5, 3.0];
// const DAY_KEYS = [
//   "sunday",
//   "monday",
//   "tuesday",
//   "wednesday",
//   "thursday",
//   "friday",
//   "saturday",
// ];

// type Filters = {
//   categories: string[];
//   city: string;
//   area: string;
//   minRating: number | null;
//   verified: boolean;
//   premium: boolean;
//   openNow: boolean;
//   minPrice: string;
//   maxPrice: string;
// };

// const EMPTY_FILTERS: Filters = {
//   categories: [],
//   city: "",
//   area: "",
//   minRating: null,
//   verified: false,
//   premium: false,
//   openNow: false,
//   minPrice: "",
//   maxPrice: "",
// };

// // ─── Helpers derived from the business record ───
// const fmt12 = (t?: string) => {
//   if (!t) return "";
//   if (/am|pm/i.test(t)) return t.toUpperCase();
//   const [hStr, m = "00"] = t.split(":");
//   const h = parseInt(hStr, 10);
//   if (isNaN(h)) return t;
//   return `${h % 12 || 12}:${m.padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
// };

// const toMin = (t: string) => {
//   const [h, m] = (t || "0:0").split(":").map((n) => parseInt(n, 10) || 0);
//   return h * 60 + m;
// };

// const parseHours = (item: any) => {
//   let hours = item.businessHours;
//   if (typeof hours === "string") {
//     try {
//       hours = JSON.parse(hours);
//     } catch {
//       hours = null;
//     }
//   }
//   return hours && typeof hours === "object" ? hours : null;
// };

// const todayInfo = (item: any): { open: boolean | null; label: string } => {
//   const hours = parseHours(item);
//   const now = new Date();
//   if (hours) {
//     const today = hours[DAY_KEYS[now.getDay()]];
//     if (!today?.isOpen || !today.slots?.length)
//       return { open: false, label: "Closed today" };
//     const mins = now.getHours() * 60 + now.getMinutes();
//     const open = today.slots.some((s: any) => {
//       const o = toMin(s.open),
//         c = toMin(s.close);
//       return c > o ? mins >= o && mins < c : mins >= o || mins < c;
//     });
//     const first = today.slots[0],
//       last = today.slots[today.slots.length - 1];
//     return { open, label: `${fmt12(first.open)} - ${fmt12(last.close)}` };
//   }
//   if (item.openingTime || item.closingTime) {
//     return {
//       open: null,
//       label: `${fmt12(item.openingTime) || "09:00 AM"} - ${
//         fmt12(item.closingTime) || "07:00 PM"
//       }`,
//     };
//   }
//   return { open: null, label: "" };
// };

// const isVerifiedBiz = (item: any) =>
//   !!(item.isVerified || item.aadhaarVerified || item.approvalStatus === "approved");
// const isPremiumBiz = (item: any) => item.subscriptionStatus === "active";
// const ratingOf = (item: any): number =>
//   Number(item.rating ?? item.averageRating ?? 0) || 0;
// const reviewCountOf = (item: any): number =>
//   Number(item.reviewCount ?? item.totalReviews ?? 0) || 0;
// const categoryOf = (item: any): string =>
//   item.mainCategoryName || item.businessCategory || "Other";
// const pricesOf = (item: any): number[] =>
//   [...(item.services || []), ...(item.products || [])]
//     .map((x: any) =>
//       parseFloat(String(x?.price ?? "").replace(/[^\d.]/g, ""))
//     )
//     .filter((n: number) => !isNaN(n));
// const compactNum = (n: number) =>
//   n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K` : String(n);

// function CardImageSlider({ item }: { item: any }) {
//   const images = [item.coverImage, ...(item.gallery || [])].filter(Boolean);
//   const hasImages = images.length > 0;
//   const [currentIndex, setCurrentIndex] = useState(0);

//   useEffect(() => {
//     if (images.length > 1) {
//       const timer = setInterval(() => {
//         setCurrentIndex((prev) => (prev + 1) % images.length);
//       }, 3000);
//       return () => clearInterval(timer);
//     }
//   }, [images.length]);

//   if (!hasImages) {
//     return (
//       <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-sky-100">
//         <Image
//           src="/assets/icon-square-512.png"
//           alt={item.businessName || "Business"}
//           width={96}
//           height={96}
//           className="w-20 h-20 object-contain opacity-80 group-hover:scale-110 transition-transform duration-700"
//         />
//       </div>
//     );
//   }

//   return (
//     <div className="w-full h-full relative overflow-hidden">
//       {images.map((img, index) => (
//         <Image
//           key={`${index}-${img}`}
//           src={`${IMAGE_BASE}/${img}`}
//           alt={item.businessName || "Business Image"}
//           fill
//           sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 300px"
//           className={`object-cover transition-all duration-1000 group-hover:scale-105 ${
//             index === currentIndex ? "opacity-100" : "opacity-0"
//           }`}
//           onError={(e) => {
//             (e.target as HTMLImageElement).src = "/assets/icon-square-512.png";
//           }}
//         />
//       ))}
//     </div>
//   );
// }

// function RatingLine({ item, size = 15 }: { item: any; size?: number }) {
//   const rating = ratingOf(item);
//   const count = reviewCountOf(item);
//   if (!rating) {
//     return (
//       <div className="flex items-center gap-1.5 text-[13px] text-slate-400 font-medium">
//         <Star size={size} className="fill-slate-200 text-slate-200" /> New · No reviews yet
//       </div>
//     );
//   }
//   return (
//     <div className="flex items-center gap-1.5 text-[13px]">
//       <Star size={size} className="fill-amber-400 text-amber-400" />
//       <span className="font-bold text-[#0d1d3a]">{rating.toFixed(1)}</span>
//       <span className="text-slate-500">({compactNum(count)} reviews)</span>
//     </div>
//   );
// }

// function CardMenu({ item }: { item: any }) {
//   const [open, setOpen] = useState(false);
//   const ref = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (!open) return;
//     const close = (e: MouseEvent) => {
//       if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
//     };
//     document.addEventListener("mousedown", close);
//     return () => document.removeEventListener("mousedown", close);
//   }, [open]);

//   const share = () => {
//     const url = `${window.location.origin}/business/${item._id}`;
//     if (navigator.share) {
//       navigator.share({ title: item.brandName || item.businessName, url }).catch(() => {});
//     } else {
//       navigator.clipboard.writeText(url);
//       alert("Link copied!");
//     }
//     setOpen(false);
//   };

//   const whatsapp = String(
//     item.officialWhatsAppNumber || item.primaryContactNumber || ""
//   ).replace(/\D/g, "");

//   return (
//     <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
//       <button
//         type="button"
//         onClick={() => setOpen((o) => !o)}
//         aria-label="More actions"
//         className="w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#2563eb] hover:border-blue-200 flex items-center justify-center transition-colors cursor-pointer"
//       >
//         <MoreVertical size={16} />
//       </button>

//       <AnimatePresence>
//         {open && (
//           <motion.div
//             initial={{ opacity: 0, y: 6, scale: 0.97 }}
//             animate={{ opacity: 1, y: 0, scale: 1 }}
//             exit={{ opacity: 0, y: 6, scale: 0.97 }}
//             transition={{ duration: 0.15 }}
//             className="absolute right-0 bottom-11 z-30 w-44 rounded-xl border border-slate-200 bg-white shadow-[0_18px_40px_-14px_rgba(13,29,58,0.35)] p-1.5"
//           >
//             {whatsapp && (
//               <a
//                 href={`https://wa.me/${whatsapp}`}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
//               >
//                 <MessageCircle size={15} /> WhatsApp
//               </a>
//             )}
//             <Link
//               href={`/nearby-map?lat=${item.gpsCoordinates?.lat || ""}&lng=${
//                 item.gpsCoordinates?.lng || ""
//               }&id=${item._id}`}
//               className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#2563eb]"
//             >
//               <MapIcon size={15} /> View on Map
//             </Link>
//             <button
//               type="button"
//               onClick={share}
//               className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#2563eb] cursor-pointer"
//             >
//               <Share2 size={15} /> Share
//             </button>
//             <Link
//               href={`/business/${item._id}`}
//               className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#2563eb]"
//             >
//               <ExternalLink size={15} /> View Details
//             </Link>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

// function BusinessCard({
//   item,
//   idx,
//   view,
//   isFav,
//   onToggleFav,
//   onOpen,
// }: {
//   item: any;
//   idx: number;
//   view: "grid" | "list";
//   isFav: boolean;
//   onToggleFav: () => void;
//   onOpen: () => void;
// }) {
//   const name = item.brandName || item.businessName;
//   const t = todayInfo(item);
//   const sub =
//     Array.isArray(item.subcategory) && item.subcategory.length
//       ? item.subcategory.slice(0, 2).join(", ")
//       : "";
//   const place =
//     [item.area || item.locality, item.city].filter(Boolean).join(", ") ||
//     item.registeredOfficeAddress ||
//     "Address not provided";
//   const directions =
//     item.gpsCoordinates?.lat && item.gpsCoordinates?.lng
//       ? `https://www.google.com/maps/dir/?api=1&destination=${item.gpsCoordinates.lat},${item.gpsCoordinates.lng}`
//       : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
//           item.registeredOfficeAddress || name
//         )}`;
//   const badge = isPremiumBiz(item)
//     ? { text: "Featured", cls: "bg-amber-400 text-[#0d1d3a]" }
//     : null;
//   const isList = view === "list";

//   return (
//     <motion.article
//       layout
//       initial={{ opacity: 0, y: 18 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.35, delay: Math.min(idx, 8) * 0.04 }}
//       onClick={onOpen}
//       className={`group relative flex ${
//         isList ? "flex-col sm:flex-row" : "flex-col"
//       } rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.2)] hover:shadow-[0_18px_40px_-16px_rgba(37,99,235,0.35)] hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 cursor-pointer`}
//     >
//       {/* Image */}
//       <div
//         className={`relative overflow-hidden bg-slate-100 ${
//           isList
//             ? "aspect-[16/10] sm:aspect-auto sm:w-64 shrink-0"
//             : "aspect-[16/10]"
//         } m-2 mb-0 ${isList ? "sm:mb-2" : ""} rounded-xl`}
//       >
//         <CardImageSlider item={item} />
//         <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
//         {badge && (
//           <span
//             className={`absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-md text-[11px] font-bold shadow-sm ${badge.cls}`}
//           >
//             {badge.text}
//           </span>
//         )}
//         <button
//           type="button"
//           onClick={(e) => {
//             e.stopPropagation();
//             onToggleFav();
//           }}
//           aria-label={isFav ? "Remove from saved" : "Save business"}
//           className="absolute top-2 right-2 z-10 w-9 h-9 rounded-full flex items-center justify-center bg-black/10 backdrop-blur-[2px] hover:bg-black/25 transition-colors cursor-pointer"
//         >
//           <Heart
//             size={20}
//             className={
//               isFav ? "fill-red-500 text-red-500" : "text-white drop-shadow"
//             }
//           />
//         </button>
//       </div>

//       {/* Body */}
//       <div className="p-3.5 sm:p-4 flex-1 flex flex-col gap-2 min-w-0">
//         <div className="flex items-center gap-1.5 min-w-0">
//           <h3 className="text-[17px] font-black tracking-tight text-[#0d1d3a] truncate group-hover:text-[#2563eb] transition-colors">
//             {name}
//           </h3>
//           {isVerifiedBiz(item) && (
//             <BadgeCheck
//               size={18}
//               className="shrink-0 fill-[#2563eb] text-white"
//             />
//           )}
//         </div>

//         <RatingLine item={item} />

//         <div className="space-y-1.5 text-[13px] text-slate-600">
//           <p className="flex items-center gap-2 min-w-0">
//             <Store size={14} className="text-slate-400 shrink-0" />
//             <span className="truncate">
//               {categoryOf(item)}
//               {sub ? ` · ${sub}` : ""}
//             </span>
//           </p>
//           <p className="flex items-center gap-2 min-w-0">
//             <MapPin size={14} className="text-slate-400 shrink-0" />
//             <span className="truncate">{place}</span>
//           </p>
//           {t.label && (
//             <p className="flex items-center gap-2 min-w-0">
//               <span
//                 className={`w-2.5 h-2.5 rounded-full shrink-0 ${
//                   t.open === false ? "bg-red-500" : "bg-emerald-500"
//                 }`}
//               />
//               <span className="truncate">
//                 {t.open !== null && (
//                   <span
//                     className={`font-semibold ${
//                       t.open ? "text-emerald-600" : "text-red-500"
//                     }`}
//                   >
//                     {t.open ? "Open Now" : "Closed"} ·{" "}
//                   </span>
//                 )}
//                 {t.label}
//               </span>
//             </p>
//           )}
//         </div>

//         <div
//           className="mt-auto pt-2 flex items-center gap-2"
//           onClick={(e) => e.stopPropagation()}
//         >
//           <a
//             href={
//               item.primaryContactNumber
//                 ? `tel:${item.primaryContactNumber}`
//                 : undefined
//             }
//             className="flex-1 h-9 rounded-lg border border-slate-200 bg-white text-[#2563eb] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-blue-50 hover:border-blue-200 transition-colors"
//           >
//             <Phone size={15} className="fill-[#2563eb]/15" /> Call
//           </a>
//           <a
//             href={directions}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="flex-[1.4] h-9 rounded-lg border border-slate-200 bg-white text-[#2563eb] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-blue-50 hover:border-blue-200 transition-colors"
//           >
//             <MapPin size={15} className="fill-[#2563eb]/15" /> Direction
//           </a>
//           <CardMenu item={item} />
//         </div>
//       </div>
//     </motion.article>
//   );
// }

// function Checkbox({
//   checked,
//   onChange,
//   children,
// }: {
//   checked: boolean;
//   onChange: () => void;
//   children: React.ReactNode;
// }) {
//   return (
//     <label className="flex items-center gap-2.5 py-1 cursor-pointer group">
//       <input
//         type="checkbox"
//         checked={checked}
//         onChange={onChange}
//         className="sr-only peer"
//       />
//       <span
//         className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-blue-100 ${
//           checked
//             ? "bg-[#2563eb] border-[#2563eb]"
//             : "bg-white border-slate-300 group-hover:border-blue-400"
//         }`}
//       >
//         {checked && (
//           <svg viewBox="0 0 12 12" className="w-3 h-3 text-white">
//             <path
//               d="M2.5 6.2 5 8.5l4.5-5"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//             />
//           </svg>
//         )}
//       </span>
//       <span className="text-sm text-slate-700 flex items-center gap-1.5 min-w-0">
//         {children}
//       </span>
//     </label>
//   );
// }

// function SearchResults() {
//   const searchParams = useSearchParams();
//   const router = useRouter();
//   const [businessUser, setBusinessUser] = useState<any>(null);

//   useEffect(() => {
//     const fetchUser = async () => {
//       const timeoutId = setTimeout(() => setIsCheckingAuth(false), 3000);
//       try {
//         const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
//           credentials: "include",
//         });
//         const data = await res.json();
//         if (data.success) {
//           setBusinessUser(data.data);
//         }
//       } catch (err) {
//       } finally {
//         clearTimeout(timeoutId);
//         setIsCheckingAuth(false);
//       }
//     };
//     fetchUser();
//   }, []);

//   // URL params
//   const initialQuery = searchParams.get("q") || "";
//   const lat = searchParams.get("lat");
//   const lng = searchParams.get("lng");
//   const categoryParam =
//     searchParams.get("mainCategory") || searchParams.get("category") || "";
//   const locationParam = searchParams.get("location") || "";

//   // State
//   const [searchInput, setSearchInput] = useState(initialQuery);
//   const [categoryInput, setCategoryInput] = useState(categoryParam);
//   const [locationInput, setLocationInput] = useState(locationParam);
//   const [searchCoords, setSearchCoords] = useState<{
//     lat: string;
//     lng: string;
//   } | null>(lat && lng ? { lat, lng } : null);
//   const [results, setResults] = useState<any[] | null>(null);
//   const [mainSubcategories, setMainSubcategories] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [isCheckingAuth, setIsCheckingAuth] = useState(true);
//   const [error, setError] = useState("");
//   const [isLocating, setIsLocating] = useState(false);

//   // UI state
//   const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
//   const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS);
//   const [catQuery, setCatQuery] = useState("");
//   const [showAllCats, setShowAllCats] = useState(false);
//   const [showMoreSearches, setShowMoreSearches] = useState(false);
//   const [sortBy, setSortBy] = useState<
//     "relevance" | "distance" | "rating" | "name"
//   >("relevance");
//   const [view, setView] = useState<"grid" | "list">("grid");
//   const [page, setPage] = useState(1);
//   const [filtersOpen, setFiltersOpen] = useState(false);
//   const [favorites, setFavorites] = useState<string[]>([]);

//   useEffect(() => {
//     try {
//       const saved = JSON.parse(localStorage.getItem("dbi_favorites") || "[]");
//       if (Array.isArray(saved)) setFavorites(saved);
//     } catch {}
//   }, []);

//   const toggleFavorite = (id: string) => {
//     setFavorites((prev) => {
//       const next = prev.includes(id)
//         ? prev.filter((x) => x !== id)
//         : [...prev, id];
//       try {
//         localStorage.setItem("dbi_favorites", JSON.stringify(next));
//       } catch {}
//       return next;
//     });
//   };

//   const fetchMainSubcategories = async (catName: string) => {
//     try {
//       const res = await fetch(
//         `${
//           process.env.NEXT_PUBLIC_API_URL
//         }/main-subcategories?mainCategoryName=${encodeURIComponent(
//           catName
//         )}&limit=50`
//       );
//       const data = await res.json();
//       if (data.success) {
//         setMainSubcategories(data.data);
//       }
//     } catch (err) {}
//   };

//   const fetchResults = async (
//     q: string,
//     cat: string,
//     overrideCoords?: { lat: string; lng: string }
//   ) => {
//     setLoading(true);
//     try {
//       let url = `${process.env.NEXT_PUBLIC_API_URL}/business/search?`;
//       const params = new URLSearchParams();
//       if (q) params.append("q", q);
//       if (cat) params.append("category", cat);
//       const effectiveLat = overrideCoords?.lat || lat;
//       const effectiveLng = overrideCoords?.lng || lng;
//       if (effectiveLat && effectiveLng) {
//         params.append("lat", effectiveLat);
//         params.append("lng", effectiveLng);
//       }
//       const res = await fetch(url + params.toString(), {
//         credentials: "include",
//       });
//       const data = await res.json();
//       if (data.success) {
//         setResults(data.data);
//       } else {
//         setError(data.error || "Failed to fetch results");
//       }
//     } catch (err) {
//       setError("Something went wrong. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     setLoading(true);
//     const prepareSearch = async () => {
//       let overrideCoords = undefined;
//       if (locationParam && (!lat || !lng)) {
//         try {
//           const res = await fetch(
//             `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
//               locationParam
//             )}.json?access_token=${
//               process.env.NEXT_PUBLIC_MAPBOX_TOKEN
//             }&limit=1`
//           );
//           const data = await res.json();
//           if (data.features && data.features.length > 0) {
//             overrideCoords = {
//               lat: data.features[0].center[1].toString(),
//               lng: data.features[0].center[0].toString(),
//             };
//             setSearchCoords(overrideCoords);
//           }
//         } catch (err) {}
//       }
//       fetchResults(initialQuery, categoryParam, overrideCoords);
//     };

//     prepareSearch();

//     if (categoryParam) {
//       fetchMainSubcategories(categoryParam);
//     } else {
//       setMainSubcategories([]);
//     }

//     setSearchInput(initialQuery);
//     setCategoryInput(categoryParam);
//     setLocationInput(locationParam);
//     setPage(1);
//   }, [initialQuery, categoryParam, lat, lng, locationParam]);

//   const geocode = async (place: string) => {
//     try {
//       const res = await fetch(
//         `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
//           place
//         )}.json?access_token=${
//           process.env.NEXT_PUBLIC_MAPBOX_TOKEN
//         }&limit=1&types=region,postcode,district,place,locality,neighborhood`
//       );
//       const data = await res.json();
//       if (data.features && data.features.length > 0) {
//         const bestMatch = data.features[0];
//         if (bestMatch.relevance > 0.85) {
//           return {
//             lat: bestMatch.center[1].toString(),
//             lng: bestMatch.center[0].toString(),
//           };
//         }
//       }
//     } catch (err) {}
//     return null;
//   };

//   const runSearch = async (
//     rawQuery: string,
//     rawLocation: string,
//     overrideCategory?: string
//   ) => {
//     let query = rawQuery.trim();
//     let location = rawLocation.trim();

//     if (query.toLowerCase().includes(" in ")) {
//       const parts = query.toLowerCase().split(" in ");
//       if (parts.length >= 2) {
//         query = parts[0].trim();
//         location = parts[1].trim();
//       }
//     }

//     if (!query && !location && !overrideCategory) return;

//     const params = new URLSearchParams();
//     if (query) params.append("q", query);

//     const catToUse =
//       overrideCategory !== undefined ? overrideCategory : categoryInput;
//     if (catToUse) params.append("mainCategory", catToUse);

//     if (location) params.append("location", location);

//     const coords =
//       location && location.toLowerCase() !== locationParam.toLowerCase()
//         ? await geocode(location)
//         : null;

//     if (coords) {
//       params.append("lat", coords.lat);
//       params.append("lng", coords.lng);
//     } else if (
//       lat &&
//       lng &&
//       (!location || location.toLowerCase() === locationParam.toLowerCase())
//     ) {
//       params.append("lat", lat);
//       params.append("lng", lng);
//     }

//     router.push(`/search?${params.toString()}`);
//   };

//   const handleSearchSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     runSearch(searchInput, locationInput);
//   };

//   const handlePopularSearch = (term: string) => {
//     setSearchInput(term);
//     setCategoryInput("");
//     runSearch(term, locationInput, "");
//   };

//   const handleLocateMe = () => {
//     if (!navigator.geolocation) {
//       alert("Geolocation is not supported by your browser");
//       return;
//     }
//     setIsLocating(true);
//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const params = new URLSearchParams();
//         if (searchInput) params.append("q", searchInput);
//         if (categoryInput) params.append("mainCategory", categoryInput);
//         params.append("lat", position.coords.latitude.toString());
//         params.append("lng", position.coords.longitude.toString());
//         router.push(`/search?${params.toString()}`);
//         setIsLocating(false);
//       },
//       () => {
//         alert(
//           "Unable to retrieve your location. Please check browser permissions."
//         );
//         setIsLocating(false);
//       }
//     );
//   };

//   // Pre-launch visibility rule: only the signed-in business sees its own listing.
//   const visibleResults = useMemo(
//     () =>
//       (results || []).filter((item) => {
//         if (businessUser) {
//           return businessUser._id === item._id;
//         }
//         return false;
//       }),
//     [results, businessUser]
//   );

//   // Facets built from what's actually visible
//   const categoryFacets = useMemo(() => {
//     const counts: Record<string, number> = {};
//     visibleResults.forEach((item) => {
//       const c = categoryOf(item);
//       counts[c] = (counts[c] || 0) + 1;
//     });
//     return Object.entries(counts).sort((a, b) => b[1] - a[1]);
//   }, [visibleResults]);

//   const cityOptions = useMemo(
//     () =>
//       Array.from(
//         new Set([
//           ...(locationParam ? [locationParam] : []),
//           ...visibleResults.map((i) => i.city).filter(Boolean),
//         ])
//       ),
//     [visibleResults, locationParam]
//   );

//   const areaOptions = useMemo(
//     () =>
//       Array.from(
//         new Set(
//           visibleResults
//             .filter(
//               (i) =>
//                 !draft.city ||
//                 String(i.city || "").toLowerCase() === draft.city.toLowerCase()
//             )
//             .map((i) => i.area || i.locality || i.pincode)
//             .filter(Boolean)
//         )
//       ),
//     [visibleResults, draft.city]
//   );

//   const filteredResults = useMemo(() => {
//     const f = applied;
//     const min = parseFloat(f.minPrice),
//       max = parseFloat(f.maxPrice);
//     let list = visibleResults.filter((item) => {
//       if (f.categories.length && !f.categories.includes(categoryOf(item)))
//         return false;
//       if (
//         f.city &&
//         locationParam.toLowerCase() !== f.city.toLowerCase() &&
//         String(item.city || "").toLowerCase() !== f.city.toLowerCase()
//       )
//         return false;
//       if (
//         f.area &&
//         ![item.area, item.locality, item.pincode].some(
//           (v) => String(v || "") === f.area
//         )
//       )
//         return false;
//       if (f.minRating !== null && ratingOf(item) < f.minRating) return false;
//       if (f.verified && !isVerifiedBiz(item)) return false;
//       if (f.premium && !isPremiumBiz(item)) return false;
//       if (f.openNow && todayInfo(item).open !== true) return false;
//       if (!isNaN(min) || !isNaN(max)) {
//         const prices = pricesOf(item);
//         if (
//           !prices.some(
//             (p) => (isNaN(min) || p >= min) && (isNaN(max) || p <= max)
//           )
//         )
//           return false;
//       }
//       return true;
//     });
//     if (sortBy === "distance")
//       list = [...list].sort(
//         (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)
//       );
//     if (sortBy === "rating")
//       list = [...list].sort((a, b) => ratingOf(b) - ratingOf(a));
//     if (sortBy === "name")
//       list = [...list].sort((a, b) =>
//         String(a.brandName || a.businessName).localeCompare(
//           String(b.brandName || b.businessName)
//         )
//       );
//     return list;
//   }, [visibleResults, applied, sortBy, locationParam]);

//   const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
//   const currentPage = Math.min(page, totalPages);
//   const pageItems = filteredResults.slice(
//     (currentPage - 1) * PAGE_SIZE,
//     currentPage * PAGE_SIZE
//   );

//   const showEmptyState =
//     results !== null && visibleResults.length === 0 && !loading && !error;
//   const activeFilterCount =
//     applied.categories.length +
//     (applied.city ? 1 : 0) +
//     (applied.area ? 1 : 0) +
//     (applied.minRating !== null ? 1 : 0) +
//     (applied.verified ? 1 : 0) +
//     (applied.premium ? 1 : 0) +
//     (applied.openNow ? 1 : 0) +
//     (applied.minPrice || applied.maxPrice ? 1 : 0);

//   const applyFilters = () => {
//     setApplied(draft);
//     setPage(1);
//     setFiltersOpen(false);
//   };

//   const clearFilters = () => {
//     setDraft(EMPTY_FILTERS);
//     setApplied(EMPTY_FILTERS);
//     setPage(1);
//   };

//   const goToPage = (p: number) => {
//     setPage(p);
//     document
//       .getElementById("search-results")
//       ?.scrollIntoView({ behavior: "smooth", block: "start" });
//   };

//   const pageNumbers = (() => {
//     const pages: (number | "…")[] = [];
//     const add = (n: number) => {
//       if (!pages.includes(n)) pages.push(n);
//     };
//     for (let i = 1; i <= Math.min(5, totalPages); i++) add(i);
//     if (currentPage > 4 && currentPage < totalPages) {
//       if (currentPage > 6) pages.push("…");
//       add(currentPage - 1);
//       add(currentPage);
//       add(Math.min(currentPage + 1, totalPages));
//     }
//     if (totalPages > 5) {
//       if ((pages[pages.length - 1] as number) < totalPages - 1) pages.push("…");
//       add(totalPages);
//     }
//     return pages;
//   })();

//   const headingSubject = initialQuery || categoryParam || "businesses";
//   const headingPlace = locationParam || (lat && lng ? "your area" : "India");
//   const visibleCats = categoryFacets.filter(([c]) =>
//     c.toLowerCase().includes(catQuery.toLowerCase())
//   );

//   const FiltersPanel = (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <h2 className="text-lg font-black tracking-tight text-[#0d1d3a]">
//           Filters
//         </h2>
//         <button
//           type="button"
//           onClick={clearFilters}
//           className="text-sm font-semibold text-[#2563eb] hover:underline cursor-pointer"
//         >
//           Clear All
//         </button>
//       </div>

//       {/* Category */}
//       <section>
//         <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2.5">
//           Category
//         </h3>
//         <div className="relative mb-2.5">
//           <Search
//             size={14}
//             className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//           />
//           <input
//             value={catQuery}
//             onChange={(e) => setCatQuery(e.target.value)}
//             placeholder="Search category..."
//             className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 bg-white text-[13px] text-[#0d1d3a] placeholder:text-slate-400 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
//           />
//         </div>
//         {visibleCats.length === 0 ? (
//           <p className="text-xs text-slate-400 py-1">
//             No categories in these results.
//           </p>
//         ) : (
//           <>
//             {(showAllCats ? visibleCats : visibleCats.slice(0, 5)).map(
//               ([cat, count]) => (
//                 <Checkbox
//                   key={cat}
//                   checked={draft.categories.includes(cat)}
//                   onChange={() =>
//                     setDraft((d) => ({
//                       ...d,
//                       categories: d.categories.includes(cat)
//                         ? d.categories.filter((c) => c !== cat)
//                         : [...d.categories, cat],
//                     }))
//                   }
//                 >
//                   <span className="truncate">{cat}</span>
//                   <span className="text-slate-400">({count})</span>
//                 </Checkbox>
//               )
//             )}
//             {visibleCats.length > 5 && (
//               <button
//                 type="button"
//                 onClick={() => setShowAllCats((v) => !v)}
//                 className="mt-1.5 text-sm font-semibold text-[#2563eb] inline-flex items-center gap-1 cursor-pointer"
//               >
//                 {showAllCats ? "Show Less" : "Show More"}
//                 <ChevronDown
//                   size={15}
//                   className={`transition-transform ${
//                     showAllCats ? "rotate-180" : ""
//                   }`}
//                 />
//               </button>
//             )}
//           </>
//         )}
//       </section>

//       {/* Location */}
//       <section>
//         <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2.5">
//           Location
//         </h3>
//         <div className="grid grid-cols-2 gap-2.5">
//           <div className="relative">
//             <select
//               value={draft.city}
//               onChange={(e) =>
//                 setDraft((d) => ({ ...d, city: e.target.value, area: "" }))
//               }
//               className="w-full h-10 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[13px] text-[#0d1d3a] outline-none appearance-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
//               aria-label="City"
//             >
//               <option value="">Select City</option>
//               {cityOptions.map((c) => (
//                 <option key={c} value={c}>
//                   {c}
//                 </option>
//               ))}
//             </select>
//             <ChevronDown
//               size={15}
//               className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
//             />
//           </div>
//           <div className="relative">
//             <select
//               value={draft.area}
//               onChange={(e) =>
//                 setDraft((d) => ({ ...d, area: e.target.value }))
//               }
//               className="w-full h-10 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[13px] text-[#0d1d3a] outline-none appearance-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
//               aria-label="Area"
//             >
//               <option value="">Select Area</option>
//               {areaOptions.map((a) => (
//                 <option key={a} value={a}>
//                   {a}
//                 </option>
//               ))}
//             </select>
//             <ChevronDown
//               size={15}
//               className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
//             />
//           </div>
//         </div>
//       </section>

//       {/* Rating */}
//       <section>
//         <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2">Rating</h3>
//         {RATING_OPTIONS.map((r) => (
//           <Checkbox
//             key={r}
//             checked={draft.minRating === r}
//             onChange={() =>
//               setDraft((d) => ({
//                 ...d,
//                 minRating: d.minRating === r ? null : r,
//               }))
//             }
//           >
//             <span className="flex items-center gap-0.5">
//               {[1, 2, 3, 4, 5].map((s) => (
//                 <Star
//                   key={s}
//                   size={12}
//                   className={
//                     s <= Math.floor(r)
//                       ? "fill-amber-400 text-amber-400"
//                       : s - 0.5 <= r
//                       ? "fill-amber-200 text-amber-400"
//                       : "fill-slate-200 text-slate-200"
//                   }
//                 />
//               ))}
//             </span>
//             {r.toFixed(1)} &amp; above
//           </Checkbox>
//         ))}
//       </section>

//       {/* Business type */}
//       <section>
//         <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2">
//           Business Type
//         </h3>
//         <Checkbox
//           checked={draft.verified}
//           onChange={() => setDraft((d) => ({ ...d, verified: !d.verified }))}
//         >
//           Verified Business{" "}
//           <BadgeCheck size={16} className="fill-[#2563eb] text-white" />
//         </Checkbox>
//         <Checkbox
//           checked={draft.premium}
//           onChange={() => setDraft((d) => ({ ...d, premium: !d.premium }))}
//         >
//           Premium Listing{" "}
//           <Crown size={15} className="text-amber-500 fill-amber-400" />
//         </Checkbox>
//         <Checkbox
//           checked={draft.openNow}
//           onChange={() => setDraft((d) => ({ ...d, openNow: !d.openNow }))}
//         >
//           Open Now <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
//         </Checkbox>
//       </section>

//       {/* Price */}
//       <section>
//         <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2.5">
//           Price Range
//         </h3>
//         <div className="grid grid-cols-2 gap-2.5">
//           {(["minPrice", "maxPrice"] as const).map((key) => (
//             <div key={key} className="relative">
//               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
//                 ₹
//               </span>
//               <input
//                 inputMode="numeric"
//                 value={draft[key]}
//                 onChange={(e) =>
//                   setDraft((d) => ({
//                     ...d,
//                     [key]: e.target.value.replace(/\D/g, ""),
//                   }))
//                 }
//                 placeholder={key === "minPrice" ? "Min" : "Max"}
//                 className="w-full h-10 pl-7 pr-3 rounded-lg border border-slate-200 bg-white text-[13px] text-[#0d1d3a] placeholder:text-slate-400 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
//               />
//             </div>
//           ))}
//         </div>
//       </section>

//       <button
//         type="button"
//         onClick={applyFilters}
//         className="w-full h-11 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold shadow-[0_8px_18px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
//       >
//         Apply Filters
//       </button>
//     </div>
//   );

//   return (
//     <div className="min-h-screen relative overflow-hidden bg-[#f6f9fd] text-[#0d1d3a] font-sans antialiased">
//       <div className="relative z-10 flex flex-col min-h-screen">
//         {isCheckingAuth ? (
//           <div className="flex-1 flex flex-col items-center justify-center pt-32 px-4 text-center">
//             <Loader2 size={48} className="text-[#2563eb] animate-spin mb-4" />
//             <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 animate-pulse">
//               Syncing Secure Directory
//             </p>
//           </div>
//         ) : (
//           <>
//             <Navbar />

//             {/* ═══ Hero ═══ */}
//             <section className="relative pt-20 sm:pt-24 overflow-hidden border-b border-slate-200/70 bg-[#e9f2fb]">
//               {/* Hero photo: pointer-events-none ensures buttons are never blocked */}
//               <div className="absolute inset-y-0 right-0 hidden lg:block w-[58%] xl:w-[60%] pointer-events-none z-0">
//                 <Image
//                   src="/assets/search-hero.png"
//                   alt="India Gate with the message Support India Business"
//                   fill
//                   priority
//                   sizes="60vw"
//                   className="object-cover object-right"
//                 />
//                 <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-[#e9f2fb] to-transparent" />
//               </div>

//               {/* Mobile / tablet banner */}
//               <div className="relative lg:hidden h-36 sm:h-52 pointer-events-none z-0">
//                 <Image
//                   src="/assets/search-hero.png"
//                   alt="India Gate with the message Support India Business"
//                   fill
//                   priority
//                   sizes="100vw"
//                   className="object-cover object-right"
//                 />
//                 <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#e9f2fb] to-transparent" />
//               </div>

//               <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-8 lg:pt-10 pb-6 sm:pb-8 lg:min-h-[380px]">
//                 <div className="relative">
//                   <div className="lg:max-w-[45%] xl:max-w-[42%] 2xl:max-w-[640px] relative z-20">
//                     <motion.h1
//                       initial={{ opacity: 0, y: 12 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       className="text-[30px] sm:text-5xl lg:text-[46px] xl:text-[52px] font-black tracking-tight leading-[1.08] text-[#0d1d3a]"
//                     >
//                       Find the{" "}
//                       <span className="text-[#2563eb]">Right Business</span>{" "}
//                       Near You
//                     </motion.h1>
//                     <p className="mt-3 text-base sm:text-lg text-slate-600 font-medium">
//                       Search thousands of verified businesses across India
//                     </p>

//                     <form
//                       onSubmit={handleSearchSubmit}
//                       className="mt-6 p-2 rounded-2xl bg-white border border-slate-200 shadow-[0_14px_40px_-16px_rgba(13,29,58,0.3)] flex flex-col md:flex-row lg:flex-col xl:flex-row gap-2 relative z-30"
//                     >
//                       <label className="flex-1 flex items-center gap-3 px-3 h-14 rounded-xl border border-slate-200 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
//                         <Search
//                           size={20}
//                           className="text-slate-700 shrink-0"
//                         />
//                         <span className="flex-1 min-w-0">
//                           <span className="block text-[11px] text-slate-500 leading-none mb-1">
//                             Search for business, product or service...
//                           </span>
//                           <input
//                             value={searchInput}
//                             onChange={(e) => setSearchInput(e.target.value)}
//                             placeholder="e.g. restaurant"
//                             className="w-full bg-transparent text-[15px] font-semibold text-[#0d1d3a] placeholder:text-slate-300 outline-none"
//                             aria-label="Search for business, product or service"
//                           />
//                         </span>
//                       </label>

//                       <label className="flex-1 md:max-w-[300px] lg:max-w-none xl:max-w-[240px] flex items-center gap-3 px-3 h-14 rounded-xl border border-slate-200 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
//                         <MapPin
//                           size={20}
//                           className="text-slate-700 shrink-0"
//                         />
//                         <span className="flex-1 min-w-0">
//                           <span className="block text-[11px] text-slate-500 leading-none mb-1">
//                             Enter city, area or pincode
//                           </span>
//                           <input
//                             value={locationInput}
//                             onChange={(e) => setLocationInput(e.target.value)}
//                             placeholder={lat && lng ? "Near me" : "e.g. Delhi"}
//                             className="w-full bg-transparent text-[15px] font-semibold text-[#0d1d3a] placeholder:text-slate-300 outline-none"
//                             aria-label="City, area or pincode"
//                           />
//                         </span>
//                         <button
//                           type="button"
//                           onClick={handleLocateMe}
//                           title="Search Near Me"
//                           disabled={isLocating}
//                           className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
//                             lat && lng && !locationParam
//                               ? "text-[#2563eb] bg-blue-50"
//                               : "text-slate-400 hover:text-[#2563eb] hover:bg-blue-50"
//                           }`}
//                         >
//                           {isLocating ? (
//                             <Loader2 size={17} className="animate-spin" />
//                           ) : (
//                             <Navigation size={17} />
//                           )}
//                         </button>
//                       </label>

//                       <button
//                         type="submit"
//                         className="h-14 md:w-40 lg:w-full xl:w-36 rounded-xl bg-gradient-to-b from-[#3b82f6] to-[#2563eb] hover:to-[#1d4ed8] text-white text-base font-bold inline-flex items-center justify-center gap-2 shadow-[0_10px_22px_-8px_rgba(37,99,235,0.7),inset_0_1px_0_rgba(255,255,255,0.25)] active:scale-[0.98] transition-all cursor-pointer"
//                       >
//                         <Search size={19} /> Search
//                       </button>
//                     </form>

//                     {/* Popular searches row */}
//                     <div className="mt-4 flex items-center gap-2 overflow-x-auto sm:flex-wrap pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 relative z-30">
//                       <span className="text-sm font-semibold text-[#0d1d3a] whitespace-nowrap mr-1">
//                         Popular Searches:
//                       </span>
//                       {[
//                         ...POPULAR_SEARCHES,
//                         ...(showMoreSearches ? MORE_SEARCHES : []),
//                       ].map((term) => (
//                         <button
//                           key={term}
//                           type="button"
//                           onClick={() => handlePopularSearch(term)}
//                           className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap border transition-all cursor-pointer ${
//                             initialQuery.toLowerCase() === term.toLowerCase()
//                               ? "bg-[#2563eb] border-[#2563eb] text-white shadow-sm"
//                               : "bg-blue-50/80 border-blue-100 text-[#1d4ed8] hover:bg-[#2563eb] hover:text-white hover:border-[#2563eb]"
//                           }`}
//                         >
//                           {term}
//                         </button>
//                       ))}

//                       <button
//                         type="button"
//                         onClick={() => setShowMoreSearches((v) => !v)}
//                         className="px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap border border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
//                       >
//                         {showMoreSearches ? "Less" : "More"}
//                         <ChevronDown
//                           size={14}
//                           className={`transition-transform duration-200 ${
//                             showMoreSearches ? "rotate-180" : ""
//                           }`}
//                         />
//                       </button>
//                     </div>
//                   </div>

//                   {/* Stats pinned over the photo */}
//                   <div className="hidden xl:block absolute right-0 bottom-0 pointer-events-auto z-10">
//                     <div className="flex rounded-2xl bg-white/95 backdrop-blur border border-slate-200 shadow-[0_14px_36px_-16px_rgba(13,29,58,0.35)] divide-x divide-slate-100">
//                       {[
//                         {
//                           icon: Building2,
//                           value: "4,000+",
//                           label: "Business Categories",
//                         },
//                         {
//                           icon: BadgeCheck,
//                           value: "GST",
//                           label: "Verified Businesses",
//                         },
//                         {
//                           icon: MapPin,
//                           value: "All India",
//                           label: "Coverage",
//                         },
//                       ].map(({ icon: Icon, value, label }) => (
//                         <div
//                           key={label}
//                           className="flex items-center gap-3 px-4 py-3.5"
//                         >
//                           <span className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
//                             <Icon size={20} className="text-[#2563eb]" />
//                           </span>
//                           <div>
//                             <p className="text-lg font-black text-[#0d1d3a] leading-tight">
//                               {value}
//                             </p>
//                             <p className="text-xs text-slate-500 font-medium">
//                               {label}
//                             </p>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </section>

//             <main className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-16 flex-1">
//               {/* Subcategory Exploration */}
//               <AnimatePresence>
//                 {categoryParam && mainSubcategories.length > 0 && (
//                   <motion.div
//                     initial={{ opacity: 0, y: -10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, y: -10 }}
//                     className="mb-6"
//                   >
//                     <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
//                       <h3 className="text-sm font-bold text-[#0d1d3a]">
//                         Explore {categoryParam} Specialties
//                       </h3>
//                       <span className="text-xs text-slate-500 font-semibold">
//                         {mainSubcategories.length} options
//                       </span>
//                     </div>
//                     <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
//                       {mainSubcategories.map((sub) => (
//                         <button
//                           key={sub._id}
//                           type="button"
//                           onClick={() => {
//                             setSearchInput(sub.name);
//                             const params = new URLSearchParams(
//                               searchParams.toString()
//                             );
//                             params.set("q", sub.name);
//                             router.push(`/search?${params.toString()}`);
//                           }}
//                           className={`flex-shrink-0 px-4 py-2 rounded-full border text-[13px] font-semibold transition-all cursor-pointer ${
//                             searchInput.toLowerCase() ===
//                             sub.name.toLowerCase()
//                               ? "bg-[#2563eb] border-[#2563eb] text-white"
//                               : "bg-white border-slate-200 text-slate-600 hover:border-blue-200 hover:text-[#2563eb]"
//                           }`}
//                         >
//                           {sub.name}
//                         </button>
//                       ))}
//                     </div>
//                   </motion.div>
//                 )}
//               </AnimatePresence>

//               {loading ? (
//                 <div className="flex flex-col items-center justify-center py-24 gap-4">
//                   <Loader2 size={44} className="text-[#2563eb] animate-spin" />
//                   <p className="text-slate-500 animate-pulse font-medium">
//                     Fetching verified listings...
//                   </p>
//                 </div>
//               ) : error ? (
//                 <div className="text-center py-16 px-6 rounded-3xl bg-red-50 border border-red-200">
//                   <p className="text-red-600 mb-6 font-medium">{error}</p>
//                   <button
//                     type="button"
//                     onClick={() => window.location.reload()}
//                     className="h-11 px-8 rounded-xl bg-[#2563eb] text-white font-bold hover:bg-[#1d4ed8] cursor-pointer"
//                   >
//                     Try Again
//                   </button>
//                 </div>
//               ) : showEmptyState ? (
//                 <div className="flex justify-center">
//                   <EmptyState categoryName={categoryParam || searchInput} />
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] gap-6 items-start">
//                   {/* Filters (desktop) */}
//                   <aside className="hidden lg:block sticky top-24 rounded-2xl bg-white border border-slate-200/80 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.2)] p-5">
//                     {FiltersPanel}
//                   </aside>

//                   {/* Results */}
//                   <div id="search-results" className="min-w-0 scroll-mt-24">
//                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
//                       <h2 className="text-lg sm:text-xl text-[#0d1d3a]">
//                         Showing{" "}
//                         <span className="font-black text-[#2563eb]">
//                           {filteredResults.length}{" "}
//                           {filteredResults.length === 1 ? "result" : "results"}
//                         </span>{" "}
//                         for{" "}
//                         <span className="font-bold">
//                           &ldquo;{headingSubject}&rdquo;
//                         </span>{" "}
//                         in <span className="font-bold">{headingPlace}</span>
//                       </h2>

//                       <div className="flex items-center gap-2">
//                         <button
//                           type="button"
//                           onClick={() => setFiltersOpen(true)}
//                           className="lg:hidden h-10 px-3.5 rounded-lg border border-slate-200 bg-white text-sm font-bold text-[#0d1d3a] inline-flex items-center gap-2 cursor-pointer"
//                         >
//                           <SlidersHorizontal size={16} /> Filters{" "}
//                           {activeFilterCount > 0 && (
//                             <span className="min-w-5 h-5 px-1 rounded-full bg-[#2563eb] text-white text-[11px] flex items-center justify-center">
//                               {activeFilterCount}
//                             </span>
//                           )}
//                         </button>

//                         <span className="hidden sm:inline text-sm text-slate-500">
//                           Sort by
//                         </span>
//                         <div className="relative">
//                           <select
//                             value={sortBy}
//                             onChange={(e) => {
//                               setSortBy(e.target.value as any);
//                               setPage(1);
//                             }}
//                             className="h-10 pl-3 pr-9 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-[#0d1d3a] outline-none appearance-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
//                             aria-label="Sort by"
//                           >
//                             <option value="relevance">Relevance</option>
//                             <option value="distance">Distance</option>
//                             <option value="rating">Rating</option>
//                             <option value="name">Name (A–Z)</option>
//                           </select>
//                           <ChevronDown
//                             size={16}
//                             className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
//                           />
//                         </div>

//                         <div className="hidden sm:flex rounded-lg border border-slate-200 bg-white p-0.5">
//                           {(
//                             [
//                               ["grid", LayoutGrid, "Grid"],
//                               ["list", List, "List"],
//                             ] as const
//                           ).map(([v, Icon, label]) => (
//                             <button
//                               key={v}
//                               type="button"
//                               onClick={() => setView(v)}
//                               className={`h-9 px-3 rounded-md text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
//                                 view === v
//                                   ? "bg-[#2563eb] text-white"
//                                   : "text-slate-600 hover:text-[#2563eb]"
//                               }`}
//                             >
//                               <Icon size={16} /> {label}
//                             </button>
//                           ))}
//                         </div>
//                       </div>
//                     </div>

//                     {filteredResults.length === 0 ? (
//                       <div className="rounded-2xl bg-white border border-dashed border-slate-300 py-16 px-6 text-center">
//                         <Utensils
//                           size={34}
//                           className="mx-auto text-slate-300 mb-3"
//                         />
//                         <p className="text-base font-black text-[#0d1d3a]">
//                           No businesses match these filters
//                         </p>
//                         <p className="text-sm text-slate-500 mt-1 mb-5">
//                           Try removing a filter or widening your search.
//                         </p>
//                         <button
//                           type="button"
//                           onClick={clearFilters}
//                           className="h-10 px-5 rounded-lg bg-[#2563eb] text-white text-sm font-bold hover:bg-[#1d4ed8] cursor-pointer"
//                         >
//                           Clear Filters
//                         </button>
//                       </div>
//                     ) : (
//                       <motion.div
//                         layout
//                         className={
//                           view === "grid"
//                             ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4"
//                             : "grid grid-cols-1 gap-4"
//                         }
//                       >
//                         {pageItems.map((item, idx) => (
//                           <BusinessCard
//                             key={item._id}
//                             item={item}
//                             idx={idx}
//                             view={view}
//                             isFav={favorites.includes(item._id)}
//                             onToggleFav={() => toggleFavorite(item._id)}
//                             onOpen={() => router.push(`/business/${item._id}`)}
//                           />
//                         ))}
//                       </motion.div>
//                     )}

//                     {/* Pagination */}
//                     {filteredResults.length > 0 && (
//                       <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
//                         <span className="hidden sm:block w-40" />
//                         {totalPages > 1 ? (
//                           <nav
//                             className="flex items-center gap-1.5"
//                             aria-label="Pagination"
//                           >
//                             <button
//                               type="button"
//                               disabled={currentPage === 1}
//                               onClick={() => goToPage(currentPage - 1)}
//                               aria-label="Previous page"
//                               className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-[#0d1d3a] disabled:opacity-40 hover:border-blue-200 cursor-pointer"
//                             >
//                               <ChevronLeft size={17} />
//                             </button>
//                             {pageNumbers.map((p, i) =>
//                               p === "…" ? (
//                                 <span
//                                   key={`e${i}`}
//                                   className="w-9 text-center text-slate-400"
//                                 >
//                                   …
//                                 </span>
//                               ) : (
//                                 <button
//                                   key={p}
//                                   type="button"
//                                   onClick={() => goToPage(p)}
//                                   className={`w-9 h-9 rounded-lg text-sm font-bold border transition-colors cursor-pointer ${
//                                     p === currentPage
//                                       ? "bg-[#2563eb] border-[#2563eb] text-white shadow-[0_6px_14px_-6px_rgba(37,99,235,0.7)]"
//                                       : "bg-white border-slate-200 text-[#0d1d3a] hover:border-blue-200"
//                                   }`}
//                                 >
//                                   {p}
//                                 </button>
//                               )
//                             )}
//                             <button
//                               type="button"
//                               disabled={currentPage === totalPages}
//                               onClick={() => goToPage(currentPage + 1)}
//                               aria-label="Next page"
//                               className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-[#0d1d3a] disabled:opacity-40 hover:border-blue-200 cursor-pointer"
//                             >
//                               <ChevronRight size={17} />
//                             </button>
//                           </nav>
//                         ) : (
//                           <span />
//                         )}
//                         <p className="text-sm text-slate-500 sm:w-40 sm:text-right">
//                           Showing {(currentPage - 1) * PAGE_SIZE + 1} -{" "}
//                           {Math.min(
//                             currentPage * PAGE_SIZE,
//                             filteredResults.length
//                           )}{" "}
//                           of {filteredResults.length}
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}
//             </main>

//             {/* Mobile filters drawer */}
//             <AnimatePresence>
//               {filtersOpen && (
//                 <div className="fixed inset-0 z-[120] lg:hidden">
//                   <motion.div
//                     initial={{ opacity: 0 }}
//                     animate={{ opacity: 1 }}
//                     exit={{ opacity: 0 }}
//                     onClick={() => setFiltersOpen(false)}
//                     className="absolute inset-0 bg-[#0d1d3a]/40 backdrop-blur-sm"
//                   />
//                   <motion.div
//                     initial={{ x: "-100%" }}
//                     animate={{ x: 0 }}
//                     exit={{ x: "-100%" }}
//                     transition={{
//                       type: "spring",
//                       damping: 30,
//                       stiffness: 300,
//                     }}
//                     className="absolute inset-y-0 left-0 w-[88%] max-w-sm bg-white shadow-2xl overflow-y-auto p-5"
//                     role="dialog"
//                     aria-modal="true"
//                     aria-label="Filters"
//                   >
//                     <button
//                       type="button"
//                       onClick={() => setFiltersOpen(false)}
//                       aria-label="Close filters"
//                       className="absolute top-4 right-4 p-2 rounded-lg text-slate-500 hover:bg-slate-100 z-10 cursor-pointer"
//                     >
//                       <X size={20} />
//                     </button>
//                     <div className="pr-8">{FiltersPanel}</div>
//                   </motion.div>
//                 </div>
//               )}
//             </AnimatePresence>

//             <Footer />
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// export default function SearchClient() {
//   return (
//     <Suspense
//       fallback={
//         <div className="min-h-screen bg-white flex items-center justify-center">
//           <Loader2 size={40} className="text-[#2563eb] animate-spin" />
//         </div>
//       }
//     >
//       <SearchResults />
//     </Suspense>
//   );
// }





"use client";

import {
  setEncryptedItem,
  getDecryptedItem,
  getDecryptedJSON,
  removeEncryptedItem,
} from "@/lib/storage";
import { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import LogisticsExtras, { isLogisticsCategory } from "@/components/logistics/LogisticsExtras";
import { useAuth } from "@/hooks/useAuth";
import Image from "next/image";
import { getImageUrl } from "@/lib/image-utils";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Search,
  MapPin,
  Star,
  Phone,
  Loader2,
  BadgeCheck,
  MessageCircle,
  Navigation,
  Share2,
  Heart,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  MoreVertical,
  Store,
  Building2,
  SlidersHorizontal,
  X,
  Crown,
  ExternalLink,
  Utensils,
  Map as MapIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import LatestListingsSection from "@/components/LatestListingsSection";
import MapplsPlaces from "@/components/MapplsPlaces";
import { useMapplsSuggest, type MapplsPlace } from "@/lib/useMapplsSuggest";
import { seededShuffle, useShuffleSeed } from "@/lib/shuffle";
import { reverseGeocode, geocodeToCoords } from "@/lib/mappls-client";
import { isLocationGranted } from "@/lib/geoPermission";
import { isAllDaySlot } from "@/lib/openStatus";

const IMAGE_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");
const PAGE_SIZE = 12;
// This site lists only logistics & transportation businesses, so the quick-search
// chips are the real subcategories logistics companies on this directory use.
const POPULAR_CATEGORIES: string[] = [
  "Packers & Movers", "Truck Transportation", "Full Truck Load (FTL)", "LTL",
  "Supply Chain Management", "Multimodal Logistics", "Road Cargo Transportation",
  "Freight Forwarding", "International Shipping", "Cold Storage", "Warehouse & Storage",
  "Mini Truck Rental", "Industrial Goods Transportation", "Courier & Parcel",
  "Express Delivery", "Air Cargo", "Customs Clearance", "Railway Freight",
  "Container Transportation", "Last-Mile Delivery", "E-commerce Logistics",
  "Loading & Unloading", "Fleet Management",
];
const POPULAR_SEARCHES = POPULAR_CATEGORIES.slice(0, 10);
const MORE_SEARCHES = POPULAR_CATEGORIES.slice(10, 34);
const RATING_OPTIONS = [4.5, 4.0, 3.5, 3.0];
const DAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

type Filters = {
  categories: string[];
  city: string;
  area: string;
  minRating: number | null;
  verified: boolean;
  premium: boolean;
  openNow: boolean;
  turnover: string[];
  minPrice: string;
  maxPrice: string;
};

const EMPTY_FILTERS: Filters = {
  categories: [],
  city: "",
  area: "",
  minRating: null,
  verified: false,
  premium: false,
  openNow: false,
  turnover: [],
  minPrice: "",
  maxPrice: "",
};

// The annual-turnover bands a business picks when it registers (same words as the registration form).
const TURNOVER_OPTIONS = [
  "Up to ₹20 lakh",
  "₹20 lakh to ₹40 lakh",
  "₹40 lakh to ₹10 crore",
  "₹10 crore to ₹100 crore",
  "₹100 crore to ₹500 crore",
  "Above ₹500 crore",
  "Not applicable (utility)",
];

// ─── Helpers derived from the business record ───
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

const parseHours = (item: any) => {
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

const todayInfo = (item: any): { open: boolean | null; label: string } => {
  const hours = parseHours(item);
  const now = new Date();
  if (hours) {
    const today = hours[DAY_KEYS[now.getDay()]];
    if (!today?.isOpen || !today.slots?.length)
      return { open: false, label: "Closed today" };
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
      label: `${fmt12(item.openingTime) || "09:00 AM"} - ${
        fmt12(item.closingTime) || "07:00 PM"
      }`,
    };
  }
  return { open: null, label: "" };
};

const isVerifiedBiz = (item: any) =>
  !!(item.isVerified || item.aadhaarVerified || item.approvalStatus === "approved");
const isPremiumBiz = (item: any) => item.subscriptionStatus === "active";
const ratingOf = (item: any): number =>
  Number(item.rating ?? item.averageRating ?? 0) || 0;
const reviewCountOf = (item: any): number =>
  Number(item.reviewCount ?? item.totalReviews ?? 0) || 0;
const categoryOf = (item: any): string =>
  item.mainCategoryName || item.businessCategory || "Other";
const pricesOf = (item: any): number[] =>
  [...(item.services || []), ...(item.products || [])]
    .map((x: any) =>
      parseFloat(String(x?.price ?? "").replace(/[^\d.]/g, ""))
    )
    .filter((n: number) => !isNaN(n));
const compactNum = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K` : String(n);

function CardImageSlider({ item }: { item: any }) {
  const images = [item.coverImage, ...(item.gallery || [])].filter(Boolean);
  const hasImages = images.length > 0;
  const [currentIndex, setCurrentIndex] = useState(0);
  // Only photos the slider has reached are loaded. Mounting every gallery photo up front
  // meant 12 cards x up to 10 photos = 100+ image requests, which made the page slow.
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
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/assets/icon-square-512.png";
          }}
        />
      ))}
    </div>
  );
}

function RatingLine({ item, size = 15 }: { item: any; size?: number }) {
  const rating = ratingOf(item);
  const count = reviewCountOf(item);
  if (!rating) {
    return (
      <div className="flex items-center gap-1.5 text-[13px] text-slate-400 font-medium">
        <Star size={size} className="fill-slate-200 text-slate-200" /> New · No reviews yet
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5 text-[13px]">
      <Star size={size} className="fill-amber-400 text-amber-400" />
      <span className="font-bold text-[#0d1d3a]">{rating.toFixed(1)}</span>
      <span className="text-slate-500">({compactNum(count)} reviews)</span>
    </div>
  );
}

function CardMenu({ item }: { item: any }) {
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
    const url = `${window.location.origin}/business/${item._id}`;
    if (navigator.share) {
      navigator.share({ title: item.brandName || item.businessName, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      alert("Link copied!");
    }
    setOpen(false);
  };

  const whatsapp = String(
    item.officialWhatsAppNumber || item.primaryContactNumber || ""
  ).replace(/\D/g, "");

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
              href={`/nearby-map?lat=${item.gpsCoordinates?.lat || ""}&lng=${
                item.gpsCoordinates?.lng || ""
              }&id=${item._id}`}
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
              href={`/business/${item._id}`}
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

function BusinessCard({
  item,
  idx,
  view,
  isFav,
  onToggleFav,
  onOpen,
}: {
  item: any;
  idx: number;
  view: "grid" | "list";
  isFav: boolean;
  onToggleFav: () => void;
  onOpen: () => void;
}) {
  const name = item.brandName || item.businessName;
  const t = todayInfo(item);
  const sub =
    Array.isArray(item.subcategory) && item.subcategory.length
      ? item.subcategory.slice(0, 2).join(", ")
      : "";
  const place =
    [item.area || item.locality, item.city].filter(Boolean).join(", ") ||
    item.registeredOfficeAddress ||
    "Address not provided";
  // the site's own map (a listing without a GPS pin is placed there from its address)
  const directions = `/nearby-map?id=${item._id}`;
  const badge = isPremiumBiz(item)
    ? { text: "Featured", cls: "bg-amber-400 text-[#0d1d3a]" }
    : null;
  const isList = view === "list";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(idx, 8) * 0.04 }}
      onClick={onOpen}
      className={`group relative flex ${
        isList ? "flex-col sm:flex-row" : "flex-col"
      } rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.2)] hover:shadow-[0_18px_40px_-16px_rgba(37,99,235,0.35)] hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 cursor-pointer`}
    >
      {/* Image */}
      <div
        className={`relative overflow-hidden bg-slate-100 ${
          isList
            ? "aspect-[16/10] sm:aspect-auto sm:w-64 shrink-0"
            : "aspect-[16/10]"
        } m-2 mb-0 ${isList ? "sm:mb-2" : ""} rounded-xl`}
      >
        <CardImageSlider item={item} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
        {badge && (
          <span
            className={`absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-md text-[11px] font-bold shadow-sm ${badge.cls}`}
          >
            {badge.text}
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFav();
          }}
          aria-label={isFav ? "Remove from saved" : "Save business"}
          className="absolute top-2 right-2 z-10 w-9 h-9 rounded-full flex items-center justify-center bg-black/10 backdrop-blur-[2px] hover:bg-black/25 transition-colors cursor-pointer"
        >
          <Heart
            size={20}
            className={
              isFav ? "fill-red-500 text-red-500" : "text-white drop-shadow"
            }
          />
        </button>
      </div>

      {/* Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col gap-2 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <h3 className="text-[17px] font-black tracking-tight text-[#0d1d3a] truncate group-hover:text-[#2563eb] transition-colors">
            {name}
          </h3>
        </div>

        <RatingLine item={item} />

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
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  t.open === false ? "bg-red-500" : "bg-emerald-500"
                }`}
              />
              <span className="truncate">
                {t.open !== null && (
                  <span
                    className={`font-semibold ${
                      t.open ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {t.open ? "Open Now" : "Closed"} ·{" "}
                  </span>
                )}
                {t.label}
              </span>
            </p>
          )}
        </div>

        {isLogisticsCategory(item.businessCategory) && (
          <div onClick={(e) => e.stopPropagation()}>
            <LogisticsExtras id={item._id} />
          </div>
        )}

        <div
          className="mt-auto pt-2 flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <a
            href={
              item.primaryContactNumber
                ? `tel:${item.primaryContactNumber}`
                : `/business/${item._id}#enquiry`
            }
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
          {/* List view has room, so Share and View are shown right on the card */}
          {isList && (
            <>
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/business/${item._id}`;
                  if (navigator.share) {
                    navigator
                      .share({ title: item.brandName || item.businessName, url })
                      .catch(() => {});
                  } else {
                    navigator.clipboard.writeText(url);
                    alert("Link copied!");
                  }
                }}
                className="flex-1 h-9 rounded-lg border border-slate-200 bg-white text-[#2563eb] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-blue-50 hover:border-blue-200 transition-colors cursor-pointer"
              >
                <Share2 size={15} /> Share
              </button>
              <Link
                href={`/business/${item._id}`}
                className="flex-1 h-9 rounded-lg bg-[#2563eb] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#1d4ed8] transition-colors"
              >
                <ExternalLink size={15} /> View
              </Link>
            </>
          )}
          <CardMenu item={item} />
        </div>
      </div>
    </motion.article>
  );
}

function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-2.5 py-1 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="sr-only peer"
      />
      <span
        className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-blue-100 ${
          checked
            ? "bg-[#2563eb] border-[#2563eb]"
            : "bg-white border-slate-300 group-hover:border-blue-400"
        }`}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="w-3 h-3 text-white">
            <path
              d="M2.5 6.2 5 8.5l4.5-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <span className="text-sm text-slate-700 flex items-center gap-1.5 min-w-0">
        {children}
      </span>
    </label>
  );
}

// The search box keeps its own draft text. Typing only re-renders this small component;
// the page (navbar, hero, listings) is touched when the visitor actually submits.
function HeroSearchForm({
  query,
  location,
  syncKey,
  examples,
  hasCoords,
  locateActive,
  isLocating,
  onSubmit,
  onLocate,
}: {
  query: string;
  location: string;
  syncKey: number;
  examples: string[];
  hasCoords: boolean;
  locateActive: boolean;
  isLocating: boolean;
  onSubmit: (query: string, location: string) => void;
  onLocate: (query: string) => void;
}) {
  const [q, setQ] = useState(query);
  const [l, setL] = useState(location);

  // Mappls place suggestions for whichever box has focus (so a place that isn't a registered business is findable too)
  const [focus, setFocus] = useState<"q" | "l" | null>(null);
  const { places: suggestions } = useMapplsSuggest(focus === "q" ? q : focus === "l" ? l : "", null, focus !== null);
  const blurSoon = (which: "q" | "l") => setTimeout(() => setFocus((f) => (f === which ? null : f)), 150);
  const pickSuggestion = (p: MapplsPlace) => {
    if (focus === "l") {
      setL(p.name);
      setFocus(null);
    } else {
      setQ(p.name);
      setFocus(null);
      onSubmit(p.name, l);
    }
  };

  // the "e.g." hint cycles through the same categories as the Popular Searches chips
  const [exampleIdx, setExampleIdx] = useState(0);
  useEffect(() => {
    if (examples.length < 2) return;
    const t = setInterval(() => setExampleIdx((n) => (n + 1) % examples.length), 2500);
    return () => clearInterval(t);
  }, [examples]);
  const example = examples.length ? examples[exampleIdx % examples.length] : "restaurant";

  // pick up values set from outside (URL change, popular chip, GPS city)
  useEffect(() => setQ(query), [query, syncKey]);
  useEffect(() => setL(location), [location, syncKey]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(q, l);
  };

  return (
        <form
          onSubmit={submit}
          role="search"
          className="mt-5 sm:mt-6 lg:w-[600px] xl:w-[720px] p-3 md:p-1.5 rounded-2xl bg-white border border-slate-200 shadow-[0_14px_40px_-16px_rgba(13,29,58,0.3)] flex flex-col md:flex-row md:items-stretch gap-2.5 md:gap-1.5 relative z-30"
        >
          {/* What */}
          <label className="group flex md:flex-1 min-w-0 items-center gap-3 pl-3.5 pr-1.5 h-12 md:h-14 rounded-xl border border-slate-200 bg-slate-50/70 md:border-transparent md:bg-transparent transition-colors focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 md:focus-within:ring-0 md:focus-within:bg-blue-50/60 ">
            <Search
              size={20}
              className="text-slate-400 group-focus-within:text-[#2563eb] shrink-0 transition-colors"
            />
            <span className="sr-only">
              Search for business, product or service
            </span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setFocus("q")}
              onBlur={() => blurSoon("q")}
              onKeyDown={(e) => e.key === "Escape" && setFocus(null)}
              placeholder={`e.g. ${example}`}
              autoComplete="off"
              enterKeyHint="search"
              className="flex-1 min-w-0 bg-transparent text-base md:text-[15px] font-medium text-[#0d1d3a] placeholder:text-slate-500 placeholder:font-normal outline-none truncate"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear search"
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={15} />
              </button>
            )}
          </label>

          {/* Divider: horizontal when stacked, vertical when in a row */}
          <span
            aria-hidden="true"
            className="hidden md:block md:my-2.5 md:w-px bg-slate-200"
          />

          {/* Where */}
          <label className="group flex md:flex-1 min-w-0 items-center gap-3 pl-3.5 pr-1.5 h-12 md:h-14 rounded-xl border border-slate-200 bg-slate-50/70 md:border-transparent md:bg-transparent transition-colors focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 md:focus-within:ring-0 md:focus-within:bg-blue-50/60 ">
            <MapPin
              size={20}
              className="text-slate-400 group-focus-within:text-[#2563eb] shrink-0 transition-colors"
            />
            <span className="sr-only">City, area or pincode</span>
            <input
              value={l}
              onChange={(e) => setL(e.target.value)}
              onFocus={() => setFocus("l")}
              onBlur={() => blurSoon("l")}
              onKeyDown={(e) => e.key === "Escape" && setFocus(null)}
              placeholder={hasCoords ? "Near me" : "City, area or pincode"}
              autoComplete="off"
              enterKeyHint="search"
              className="flex-1 min-w-0 bg-transparent text-base md:text-[15px] font-medium text-[#0d1d3a] placeholder:text-slate-500 placeholder:font-normal outline-none truncate"
            />
            <button
              type="button"
              onClick={() => onLocate(q)}
              title="Use my current location"
              aria-label="Use my current location"
              disabled={isLocating}
              className={`shrink-0 w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                locateActive
                  ? "text-[#2563eb] bg-blue-50"
                  : "text-slate-400 hover:text-[#2563eb] hover:bg-blue-50"
              }`}
            >
              {isLocating ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Navigation size={18} />
              )}
            </button>
          </label>

          <button
            type="submit"
            className="h-12 md:h-14 md:w-40 shrink-0 rounded-xl bg-gradient-to-b from-[#3b82f6] to-[#2563eb] hover:to-[#1d4ed8] text-white text-base font-bold inline-flex items-center justify-center gap-2 shadow-[0_10px_22px_-8px_rgba(37,99,235,0.7),inset_0_1px_0_rgba(255,255,255,0.25)] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Search size={19} /> Search
          </button>

          {/* Mappls place suggestions */}
          {focus && suggestions.length > 0 && (
            <ul
              role="listbox"
              aria-label="Place suggestions"
              className="absolute left-0 right-0 top-full mt-2 z-40 max-h-80 overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-[0_18px_44px_-18px_rgba(13,29,58,0.4)] py-1.5 text-left"
            >
              {suggestions.map((p) => (
                <li key={`${p.eLoc}-${p.name}`} role="option" aria-selected="false">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pickSuggestion(p)}
                    className="w-full flex items-start gap-3 px-4 py-2.5 text-left hover:bg-blue-50/70 cursor-pointer"
                  >
                    <MapPin size={16} className="mt-1 shrink-0 text-[#2563eb]" />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-[#0d1d3a] truncate">{p.name}</span>
                      {p.address && <span className="block text-xs text-slate-500 truncate">{p.address}</span>}
                    </span>
                  </button>
                </li>
              ))}
              <li className="px-4 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Places from Mappls</li>
            </ul>
          )}
        </form>
  );
}

function SearchResults() {
  const searchParams = useSearchParams();
  const router = useRouter();
  // URL params
  const initialQuery = searchParams.get("q") || "";
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const categoryParam =
    searchParams.get("mainCategory") || searchParams.get("category") || "";
  const locationParam = searchParams.get("location") || "";

  // State
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [formSyncKey, setFormSyncKey] = useState(0); // bumps when the box must be reset from outside
  const [categoryInput, setCategoryInput] = useState(categoryParam);
  const [locationInput, setLocationInput] = useState(locationParam);
  const [searchCoords, setSearchCoords] = useState<{
    lat: string;
    lng: string;
  } | null>(lat && lng ? { lat, lng } : null);
  // where Mappls place results should be ranked from (the searched / current location, when known)
  const mapplsNear =
    searchCoords && Number.isFinite(Number(searchCoords.lat)) && Number.isFinite(Number(searchCoords.lng))
      ? { lat: Number(searchCoords.lat), lng: Number(searchCoords.lng) }
      : null;
  const [results, setResults] = useState<any[] | null>(null);
  const latestRequest = useRef(0);
  const [mainSubcategories, setMainSubcategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  // UI state
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS);
  const [catQuery, setCatQuery] = useState("");
  const [showAllCats, setShowAllCats] = useState(false);
  const [showMoreSearches, setShowMoreSearches] = useState(false);
  const shuffleSeed = useShuffleSeed();
  const shuffledPopular = useMemo(() => seededShuffle(POPULAR_CATEGORIES.slice(0, 34), shuffleSeed), [shuffleSeed]);
  // Visitor's place (from GPS, or the typed location): listings of this place come first,
  // then the same state, then everywhere else.
  const [userPlace, setUserPlace] = useState<{ city: string; state: string } | null>(
    locationParam ? { city: locationParam, state: "" } : null
  );
  useEffect(() => {
    if (locationParam) {
      setUserPlace({ city: locationParam, state: "" });
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    let cancelled = false;
    // ordering by place is a bonus: use GPS only if the visitor already allowed it, never prompt here
    isLocationGranted().then((granted) => {
      if (!granted || cancelled) return;
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const place = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
            const city = place?.city || "";
            const state = place?.state || "";
            if (cancelled || (!city && !state)) return;
            setUserPlace({ city, state });
            if (city) setLocationInput((prev) => prev || city);
          } catch {
            /* ordering just stays as it was */
          }
        },
        () => {},
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
      );
    });
    return () => {
      cancelled = true;
    };
  }, [locationParam]);
  const [sortBy, setSortBy] = useState<
    "relevance" | "distance" | "rating" | "name"
  >("relevance");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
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
      router.push(
        `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`
      );
      return;
    }
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("dbi_favorites", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const fetchMainSubcategories = async (catName: string) => {
    try {
      const res = await fetch(
        `${
          process.env.NEXT_PUBLIC_API_URL
        }/main-subcategories?mainCategoryName=${encodeURIComponent(
          catName
        )}&limit=50`
      );
      const data = await res.json();
      if (data.success) {
        setMainSubcategories(data.data);
      }
    } catch (err) {}
  };

  const fetchResults = async (
    q: string,
    cat: string,
    overrideCoords?: { lat: string; lng: string }
  ) => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    setError("");
    try {
      let url = `${process.env.NEXT_PUBLIC_API_URL}/business/search?`;
      const params = new URLSearchParams();
      if (q) params.append("q", q);
      if (cat) params.append("category", cat);
      const effectiveLat = overrideCoords?.lat || lat;
      const effectiveLng = overrideCoords?.lng || lng;
      if (effectiveLat && effectiveLng) {
        params.append("lat", effectiveLat);
        params.append("lng", effectiveLng);
      }
      const res = await fetch(url + params.toString(), {
        credentials: "include",
      });
      let data = await res.json();
      // Listings without a GPS pin are dropped by the location filter. For a name/keyword search
      // using the visitor's own (silent) location, search again without it so they still show -
      // but never do this when the visitor explicitly typed a place to search in, or a "no match
      // here" result would get replaced with businesses from anywhere else in the country.
      if (data.success && !data.data?.length && q && effectiveLat && effectiveLng && !locationParam) {
        params.delete("lat");
        params.delete("lng");
        const retry = await fetch(url + params.toString(), { credentials: "include" });
        data = await retry.json();
      }
      if (requestId !== latestRequest.current) return; // a newer search has started
      if (data.success) {
        setResults(data.data);
      } else {
        setError(data.error || "Failed to fetch results");
      }
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setError("Something went wrong. Please try again.");
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    const prepareSearch = async () => {
      let overrideCoords = undefined;
      if (locationParam && (!lat || !lng)) {
        try {
          const hit = await geocodeToCoords(locationParam);
          if (hit) {
            overrideCoords = { lat: hit.lat.toString(), lng: hit.lng.toString() };
            setSearchCoords(overrideCoords);
          }
        } catch (err) {}
      }
      fetchResults(initialQuery, categoryParam, overrideCoords);
    };

    prepareSearch();

    if (categoryParam) {
      fetchMainSubcategories(categoryParam);
    } else {
      setMainSubcategories([]);
    }

    setSearchInput(initialQuery);
    setCategoryInput(categoryParam);
    setLocationInput(locationParam);
    setPage(1);
  }, [initialQuery, categoryParam, lat, lng, locationParam]);

  const geocode = async (place: string) => {
    const hit = await geocodeToCoords(place, 0.85);
    return hit ? { lat: hit.lat.toString(), lng: hit.lng.toString() } : null;
  };

  const runSearch = async (
    rawQuery: string,
    rawLocation: string,
    overrideCategory?: string
  ) => {
    let query = rawQuery.trim();
    let location = rawLocation.trim();

    const inMatch = query.match(/^(.+?)\s+in\s+(.+)$/i);
    if (inMatch) {
      query = inMatch[1].trim();
      location = inMatch[2].trim();
    }

    if (!query && !location && !overrideCategory) return;

    const params = new URLSearchParams();
    if (query) params.append("q", query);

    const catToUse =
      overrideCategory !== undefined ? overrideCategory : categoryInput;
    if (catToUse) params.append("mainCategory", catToUse);

    if (location) params.append("location", location);

    const coords =
      location && location.toLowerCase() !== locationParam.toLowerCase()
        ? await geocode(location)
        : null;

    if (coords) {
      params.append("lat", coords.lat);
      params.append("lng", coords.lng);
    } else if (
      lat &&
      lng &&
      (!location || location.toLowerCase() === locationParam.toLowerCase())
    ) {
      params.append("lat", lat);
      params.append("lng", lng);
    }

    router.push(`/search?${params.toString()}`);
  };

  const handleSearchSubmit = (typedQuery: string, typedLocation: string) => {
    setSearchInput(typedQuery);
    setLocationInput(typedLocation);
    runSearch(typedQuery, typedLocation);
  };

  const handlePopularSearch = (term: string) => {
    setSearchInput(term);
    setFormSyncKey((k) => k + 1);
    setCategoryInput("");
    runSearch(term, locationInput, "");
  };

  const handleLocateMe = (typedQuery: string = searchInput) => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const params = new URLSearchParams();
        if (typedQuery) params.append("q", typedQuery);
        if (categoryInput) params.append("mainCategory", categoryInput);
        params.append("lat", position.coords.latitude.toString());
        params.append("lng", position.coords.longitude.toString());
        router.push(`/search?${params.toString()}`);
        setIsLocating(false);
      },
      () => {
        alert(
          "Unable to retrieve your location. Please check browser permissions."
        );
        setIsLocating(false);
      }
    );
  };

  // The API only returns approved, active listings (plus the owner's own pending one),
  // so everything it sends is shown.
  const visibleResults = useMemo(() => results || [], [results]);

  // Facets built from what's actually visible
  const categoryFacets = useMemo(() => {
    const counts: Record<string, number> = {};
    visibleResults.forEach((item) => {
      const c = categoryOf(item);
      counts[c] = (counts[c] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [visibleResults]);

  const cityOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...(locationParam ? [locationParam] : []),
          ...visibleResults.map((i) => i.city).filter(Boolean),
        ])
      ),
    [visibleResults, locationParam]
  );

  const areaOptions = useMemo(
    () =>
      Array.from(
        new Set(
          visibleResults
            .filter(
              (i) =>
                !draft.city ||
                String(i.city || "").toLowerCase() === draft.city.toLowerCase()
            )
            .map((i) => i.area || i.locality || i.pincode)
            .filter(Boolean)
        )
      ),
    [visibleResults, draft.city]
  );

  const filteredResults = useMemo(() => {
    const f = applied;
    const min = parseFloat(f.minPrice),
      max = parseFloat(f.maxPrice);
    let list = visibleResults.filter((item) => {
      if (f.categories.length && !f.categories.includes(categoryOf(item)))
        return false;
      if (
        f.city &&
        locationParam.toLowerCase() !== f.city.toLowerCase() &&
        String(item.city || "").toLowerCase() !== f.city.toLowerCase()
      )
        return false;
      if (
        f.area &&
        ![item.area, item.locality, item.pincode].some(
          (v) => String(v || "") === f.area
        )
      )
        return false;
      if (f.minRating !== null && ratingOf(item) < f.minRating) return false;
      if (f.verified && !isVerifiedBiz(item)) return false;
      if (f.premium && !isPremiumBiz(item)) return false;
      if (f.openNow && todayInfo(item).open !== true) return false;
      if (f.turnover.length && !f.turnover.includes(String(item.annualTurnover || ""))) return false;
      if (!isNaN(min) || !isNaN(max)) {
        const prices = pricesOf(item);
        if (
          !prices.some(
            (p) => (isNaN(min) || p >= min) && (isNaN(max) || p <= max)
          )
        )
          return false;
      }
      return true;
    });
    if (sortBy === "distance")
      list = [...list].sort(
        (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)
      );
    if (sortBy === "rating")
      list = [...list].sort((a, b) => ratingOf(b) - ratingOf(a));
    if (sortBy === "name")
      list = [...list].sort((a, b) =>
        String(a.brandName || a.businessName).localeCompare(
          String(b.brandName || b.businessName)
        )
      );
    // Default ordering is reshuffled every 5 minutes so every listing gets a chance at the top
    if (sortBy === "relevance") {
      list = seededShuffle(list, shuffleSeed);
      if (userPlace) {
        const norm = (s?: string) => String(s || "").toLowerCase().trim();
        const rank = (item: any) => {
          const a = norm(item.city);
          const b = norm(userPlace.city);
          if (b && a && (a === b || a.includes(b) || b.includes(a))) return 0;
          if (userPlace.state && norm(item.state) === norm(userPlace.state)) return 1;
          return 2;
        };
        list = [...list].sort((a, b) => rank(a) - rank(b)); // stable: keeps the shuffle inside each group
      }
    }
    // Listings that are closed right now go to the end; open (or unknown-hours) ones come first.
    // Stable, so the chosen order (distance / rating / name / shuffle) is kept inside each group.
    const isClosedNow = (item: any) => todayInfo(item).open === false;
    list = [...list.filter((i) => !isClosedNow(i)), ...list.filter(isClosedNow)];
    return list;
  }, [visibleResults, applied, sortBy, locationParam, shuffleSeed, userPlace]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredResults.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const showEmptyState =
    results !== null && visibleResults.length === 0 && !loading && !error;
  const activeFilterCount =
    applied.categories.length +
    (applied.city ? 1 : 0) +
    (applied.area ? 1 : 0) +
    (applied.minRating !== null ? 1 : 0) +
    (applied.verified ? 1 : 0) +
    (applied.premium ? 1 : 0) +
    (applied.openNow ? 1 : 0) +
    applied.turnover.length +
    (applied.minPrice || applied.maxPrice ? 1 : 0);

  const applyFilters = () => {
    setApplied(draft);
    setPage(1);
    setFiltersOpen(false);
  };

  const clearFilters = () => {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setPage(1);
  };

  const goToPage = (p: number) => {
    setPage(p);
    document
      .getElementById("search-results")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const pageNumbers = (() => {
    const pages: (number | "…")[] = [];
    const add = (n: number) => {
      if (!pages.includes(n)) pages.push(n);
    };
    for (let i = 1; i <= Math.min(5, totalPages); i++) add(i);
    if (currentPage > 4 && currentPage < totalPages) {
      if (currentPage > 6) pages.push("…");
      add(currentPage - 1);
      add(currentPage);
      add(Math.min(currentPage + 1, totalPages));
    }
    if (totalPages > 5) {
      if ((pages[pages.length - 1] as number) < totalPages - 1) pages.push("…");
      add(totalPages);
    }
    return pages;
  })();

  const headingSubject = initialQuery || categoryParam || "businesses";
  const headingPlace = locationParam || (lat && lng ? "your area" : "India");
  const visibleCats = categoryFacets.filter(([c]) =>
    c.toLowerCase().includes(catQuery.toLowerCase())
  );

  const FiltersPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black tracking-tight text-[#0d1d3a]">
          Filters
        </h2>
        <button
          type="button"
          onClick={clearFilters}
          className="text-sm font-semibold text-[#2563eb] hover:underline cursor-pointer"
        >
          Clear All
        </button>
      </div>

      {/* Category */}
      <section>
        <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2.5">
          Category
        </h3>
        <div className="relative mb-2.5">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={catQuery}
            onChange={(e) => setCatQuery(e.target.value)}
            placeholder="Search category..."
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 bg-white text-[13px] text-[#0d1d3a] placeholder:text-slate-400 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
          />
        </div>
        {visibleCats.length === 0 ? (
          <p className="text-xs text-slate-400 py-1">
            No categories in these results.
          </p>
        ) : (
          <>
            {(showAllCats ? visibleCats : visibleCats.slice(0, 5)).map(
              ([cat, count]) => (
                <Checkbox
                  key={cat}
                  checked={draft.categories.includes(cat)}
                  onChange={() =>
                    setDraft((d) => ({
                      ...d,
                      categories: d.categories.includes(cat)
                        ? d.categories.filter((c) => c !== cat)
                        : [...d.categories, cat],
                    }))
                  }
                >
                  <span className="truncate">{cat}</span>
                  <span className="text-slate-400">({count})</span>
                </Checkbox>
              )
            )}
            {visibleCats.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllCats((v) => !v)}
                className="mt-1.5 text-sm font-semibold text-[#2563eb] inline-flex items-center gap-1 cursor-pointer"
              >
                {showAllCats ? "Show Less" : "Show More"}
                <ChevronDown
                  size={15}
                  className={`transition-transform ${
                    showAllCats ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}
          </>
        )}
      </section>

      {/* Location */}
      <section>
        <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2.5">
          Location
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="relative">
            <select
              value={draft.city}
              onChange={(e) =>
                setDraft((d) => ({ ...d, city: e.target.value, area: "" }))
              }
              className="w-full h-10 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[13px] text-[#0d1d3a] outline-none appearance-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              aria-label="City"
            >
              <option value="">Select City</option>
              {cityOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
          </div>
          <div className="relative">
            <select
              value={draft.area}
              onChange={(e) =>
                setDraft((d) => ({ ...d, area: e.target.value }))
              }
              className="w-full h-10 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[13px] text-[#0d1d3a] outline-none appearance-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              aria-label="Area"
            >
              <option value="">Select Area</option>
              {areaOptions.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
          </div>
        </div>
      </section>

      {/* Rating */}
      <section>
        <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2">Rating</h3>
        {RATING_OPTIONS.map((r) => (
          <Checkbox
            key={r}
            checked={draft.minRating === r}
            onChange={() =>
              setDraft((d) => ({
                ...d,
                minRating: d.minRating === r ? null : r,
              }))
            }
          >
            <span className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={12}
                  className={
                    s <= Math.floor(r)
                      ? "fill-amber-400 text-amber-400"
                      : s - 0.5 <= r
                      ? "fill-amber-200 text-amber-400"
                      : "fill-slate-200 text-slate-200"
                  }
                />
              ))}
            </span>
            {r.toFixed(1)} &amp; above
          </Checkbox>
        ))}
      </section>

      {/* Annual turnover (which size category the business is in) */}
      <section>
        <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2">
          Annual Turnover
        </h3>
        {TURNOVER_OPTIONS.map((t) => (
          <Checkbox
            key={t}
            checked={draft.turnover.includes(t)}
            onChange={() =>
              setDraft((d) => ({
                ...d,
                turnover: d.turnover.includes(t)
                  ? d.turnover.filter((x) => x !== t)
                  : [...d.turnover, t],
              }))
            }
          >
            {t}
          </Checkbox>
        ))}
      </section>

      {/* Business type */}
      <section>
        <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2">
          Business Type
        </h3>
        <Checkbox
          checked={draft.verified}
          onChange={() => setDraft((d) => ({ ...d, verified: !d.verified }))}
        >
          Verified Business{" "}
          <BadgeCheck size={16} className="fill-emerald-500 text-white" />
        </Checkbox>
        <Checkbox
          checked={draft.premium}
          onChange={() => setDraft((d) => ({ ...d, premium: !d.premium }))}
        >
          Premium Listing{" "}
          <Crown size={15} className="text-amber-500 fill-amber-400" />
        </Checkbox>
        <Checkbox
          checked={draft.openNow}
          onChange={() => setDraft((d) => ({ ...d, openNow: !d.openNow }))}
        >
          Open Now <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
        </Checkbox>
      </section>

      {/* Price */}
      <section>
        <h3 className="text-[15px] font-bold text-[#0d1d3a] mb-2.5">
          Price Range
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {(["minPrice", "maxPrice"] as const).map((key) => (
            <div key={key} className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                ₹
              </span>
              <input
                inputMode="numeric"
                value={draft[key]}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    [key]: e.target.value.replace(/\D/g, ""),
                  }))
                }
                placeholder={key === "minPrice" ? "Min" : "Max"}
                className="w-full h-10 pl-7 pr-3 rounded-lg border border-slate-200 bg-white text-[13px] text-[#0d1d3a] placeholder:text-slate-400 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={applyFilters}
        className="w-full h-11 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold shadow-[0_8px_18px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
      >
        Apply Filters
      </button>
    </div>
  );

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#f6f9fd] text-[#0d1d3a] font-sans antialiased">
      <div className="relative z-10 flex flex-col min-h-screen">
        {(
          <>
            <Navbar />

            {/* ═══ Hero ═══ */}
            <section className="relative pt-20 sm:pt-24 overflow-hidden border-b border-slate-200/70 bg-[#e9f2fb]">
              {/* Hero photo: pointer-events-none ensures buttons are never blocked */}
              <div className="absolute inset-y-0 right-0 hidden lg:block w-[58%] xl:w-[60%] pointer-events-none z-0">
                <Image
                  src="/assets/search-hero.png"
                  alt="India Gate with the message Support India Business"
                  fill
                  priority
                  sizes="60vw"
                  className="object-cover object-right"
                />
                <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-[#e9f2fb] to-transparent" />
              </div>

              {/* Mobile / tablet banner */}
              <div className="relative lg:hidden h-36 sm:h-52 pointer-events-none z-0">
                <Image
                  src="/assets/search-hero.png"
                  alt="India Gate with the message Support India Business"
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover object-right"
                />
                <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#e9f2fb] to-transparent" />
              </div>

              <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-8 lg:pt-10 pb-6 sm:pb-8 lg:min-h-[380px]">
                <div className="relative">
                  <div className="lg:max-w-[45%] xl:max-w-[42%] 2xl:max-w-[640px] relative z-20">
                    <motion.h1
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-[30px] sm:text-5xl lg:text-[46px] xl:text-[52px] font-black tracking-tight leading-[1.08] text-[#0d1d3a]"
                    >
                      Find the{" "}
                      <span className="text-[#2563eb]">Right Logistics Partner</span>{" "}
                      Near You
                    </motion.h1>
                    <p className="mt-3 text-base sm:text-lg text-slate-600 font-medium">
                      Search thousands of verified transporters, courier partners, and logistics businesses across India
                    </p>

                    <HeroSearchForm
                      query={searchInput}
                      location={locationInput}
                      syncKey={formSyncKey}
                      examples={shuffledPopular.slice(0, POPULAR_SEARCHES.length)}
                      hasCoords={!!(lat && lng)}
                      locateActive={!!(lat && lng && !locationParam)}
                      isLocating={isLocating}
                      onSubmit={handleSearchSubmit}
                      onLocate={handleLocateMe}
                    />

                    {/* Popular searches row */}
                    <div className="mt-4 flex items-center gap-2 overflow-x-auto scrollbar-hide sm:flex-wrap pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 relative z-30">
                      <span className="text-sm font-semibold text-[#0d1d3a] whitespace-nowrap mr-1">
                        Popular Searches:
                      </span>
                      {[
                        ...shuffledPopular.slice(0, POPULAR_SEARCHES.length),
                        ...(showMoreSearches ? shuffledPopular.slice(POPULAR_SEARCHES.length) : []),
                      ].map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => handlePopularSearch(term)}
                          className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap border transition-all cursor-pointer ${
                            initialQuery.toLowerCase() === term.toLowerCase()
                              ? "bg-[#2563eb] border-[#2563eb] text-white shadow-sm"
                              : "bg-blue-50/80 border-blue-100 text-[#1d4ed8] hover:bg-[#2563eb] hover:text-white hover:border-[#2563eb]"
                          }`}
                        >
                          {term}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setShowMoreSearches((v) => !v)}
                        className="px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap border border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                      >
                        {showMoreSearches ? "Less" : "More"}
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${
                            showMoreSearches ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Stats pinned over the photo */}
                  <div className="hidden xl:block absolute right-0 bottom-0 pointer-events-auto z-10">
                    <div className="flex rounded-2xl bg-white/95 backdrop-blur border border-slate-200 shadow-[0_14px_36px_-16px_rgba(13,29,58,0.35)] divide-x divide-slate-100">
                      {[
                        {
                          icon: Building2,
                          value: "4,000+",
                          label: "Business Categories",
                        },
                        {
                          icon: BadgeCheck,
                          value: "GST",
                          label: "Verified Businesses",
                        },
                        {
                          icon: MapPin,
                          value: "All India",
                          label: "Coverage",
                        },
                      ].map(({ icon: Icon, value, label }) => (
                        <div
                          key={label}
                          className="flex items-center gap-3 px-4 py-3.5"
                        >
                          <span className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                            <Icon size={20} className="text-[#2563eb]" />
                          </span>
                          <div>
                            <p className="text-lg font-black text-[#0d1d3a] leading-tight">
                              {value}
                            </p>
                            <p className="text-xs text-slate-500 font-medium">
                              {label}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <main className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-16 flex-1">
              {/* Subcategory Exploration */}
              <AnimatePresence>
                {categoryParam && mainSubcategories.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-6"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                      <h3 className="text-sm font-bold text-[#0d1d3a]">
                        Explore {categoryParam} Specialties
                      </h3>
                      <span className="text-xs text-slate-500 font-semibold">
                        {mainSubcategories.length} options
                      </span>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                      {mainSubcategories.map((sub) => (
                        <button
                          key={sub._id}
                          type="button"
                          onClick={() => {
                            setSearchInput(sub.name);
                            setFormSyncKey((k) => k + 1);
                            const params = new URLSearchParams(
                              searchParams.toString()
                            );
                            params.set("q", sub.name);
                            router.push(`/search?${params.toString()}`);
                          }}
                          className={`flex-shrink-0 px-4 py-2 rounded-full border text-[13px] font-semibold transition-all cursor-pointer ${
                            searchInput.toLowerCase() ===
                            sub.name.toLowerCase()
                              ? "bg-[#2563eb] border-[#2563eb] text-white"
                              : "bg-white border-slate-200 text-slate-600 hover:border-blue-200 hover:text-[#2563eb]"
                          }`}
                        >
                          {sub.name}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                  <Loader2 size={44} className="text-[#2563eb] animate-spin" />
                  <p className="text-slate-500 animate-pulse font-medium">
                    Fetching verified listings...
                  </p>
                </div>
              ) : error ? (
                <div className="text-center py-16 px-6 rounded-3xl bg-red-50 border border-red-200">
                  <p className="text-red-600 mb-6 font-medium">{error}</p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="h-11 px-8 rounded-xl bg-[#2563eb] text-white font-bold hover:bg-[#1d4ed8] cursor-pointer"
                  >
                    Try Again
                  </button>
                </div>
              ) : showEmptyState ? (
                <div className="flex flex-col items-center w-full">
                  {/* Nothing matched: say so, offer ways forward, then show real listings anyway */}
                  <div className="w-full max-w-3xl rounded-3xl bg-white border border-slate-200 shadow-[0_14px_40px_-22px_rgba(13,29,58,0.3)] px-6 py-10 sm:py-12 text-center">
                    <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 border border-blue-100">
                      <Search size={28} className="text-[#2563eb]" />
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#0d1d3a]">
                      No results found
                      {(initialQuery || categoryParam || locationParam) && (
                        <>
                          {" "}for{" "}
                          <span className="text-[#2563eb]">
                            &ldquo;{initialQuery || categoryParam || locationParam}&rdquo;
                          </span>
                        </>
                      )}
                    </h2>
                    <p className="mt-2 text-sm sm:text-base text-slate-500">
                      Check the spelling, try a broader word (like &ldquo;plumber&rdquo; instead of
                      &ldquo;pipe repair&rdquo;) or search another city.
                    </p>
                    <button
                      type="button"
                      onClick={() => router.push("/search")}
                      className="mt-5 h-11 px-6 rounded-xl bg-[#2563eb] text-white text-sm font-bold hover:bg-[#1d4ed8] cursor-pointer"
                    >
                      Clear search
                    </button>

                    <p className="mt-8 mb-3 text-[11px] font-black uppercase tracking-widest text-slate-400">
                      Try one of these
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {shuffledPopular.slice(0, POPULAR_SEARCHES.length).map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => handlePopularSearch(term)}
                          className="px-3.5 py-1.5 rounded-full text-[13px] font-medium border bg-blue-50/80 border-blue-100 text-[#1d4ed8] hover:bg-[#2563eb] hover:text-white hover:border-[#2563eb] transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* No Pincode Partner match: a Mappls place may still be what they are looking for */}
                  {initialQuery && <MapplsPlaces query={initialQuery} near={mapplsNear} className="w-full mt-8" />}

                  {/* Not filtered by the failed search, so there is always something to browse */}
                  <div className="w-full mt-8">
                    <LatestListingsSection query={initialQuery} category={categoryParam} location={locationParam} />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] gap-6 items-start">
                  {/* Filters (desktop) */}
                  <aside className="hidden lg:block sticky top-24 rounded-2xl bg-white border border-slate-200/80 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.2)] p-5">
                    {FiltersPanel}
                  </aside>

                  {/* Results */}
                  <div id="search-results" className="min-w-0 scroll-mt-24">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <h2 className="text-lg sm:text-xl text-[#0d1d3a]">
                        Showing{" "}
                        <span className="font-black text-[#2563eb]">
                          {filteredResults.length}{" "}
                          {filteredResults.length === 1 ? "result" : "results"}
                        </span>{" "}
                        for{" "}
                        <span className="font-bold">
                          &ldquo;{headingSubject}&rdquo;
                        </span>{" "}
                        in <span className="font-bold">{headingPlace}</span>
                      </h2>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setFiltersOpen(true)}
                          className="lg:hidden h-10 px-3.5 rounded-lg border border-slate-200 bg-white text-sm font-bold text-[#0d1d3a] inline-flex items-center gap-2 cursor-pointer"
                        >
                          <SlidersHorizontal size={16} /> Filters{" "}
                          {activeFilterCount > 0 && (
                            <span className="min-w-5 h-5 px-1 rounded-full bg-[#2563eb] text-white text-[11px] flex items-center justify-center">
                              {activeFilterCount}
                            </span>
                          )}
                        </button>

                        <span className="hidden sm:inline text-sm text-slate-500">
                          Sort by
                        </span>
                        <div className="relative">
                          <select
                            value={sortBy}
                            onChange={(e) => {
                              setSortBy(e.target.value as any);
                              setPage(1);
                            }}
                            className="h-10 pl-3 pr-9 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-[#0d1d3a] outline-none appearance-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                            aria-label="Sort by"
                          >
                            <option value="relevance">Relevance</option>
                            <option value="distance">Distance</option>
                            <option value="rating">Rating</option>
                            <option value="name">Name (A–Z)</option>
                          </select>
                          <ChevronDown
                            size={16}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                          />
                        </div>

                        <div className="hidden sm:flex rounded-lg border border-slate-200 bg-white p-0.5">
                          {(
                            [
                              ["grid", LayoutGrid, "Grid"],
                              ["list", List, "List"],
                            ] as const
                          ).map(([v, Icon, label]) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => setView(v)}
                              className={`h-9 px-3 rounded-md text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                view === v
                                  ? "bg-[#2563eb] text-white"
                                  : "text-slate-600 hover:text-[#2563eb]"
                              }`}
                            >
                              <Icon size={16} /> {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {filteredResults.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-dashed border-slate-300 py-16 px-6 text-center">
                        <Utensils
                          size={34}
                          className="mx-auto text-slate-300 mb-3"
                        />
                        <p className="text-base font-black text-[#0d1d3a]">
                          No businesses match these filters
                        </p>
                        <p className="text-sm text-slate-500 mt-1 mb-5">
                          Try removing a filter or widening your search.
                        </p>
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="h-10 px-5 rounded-lg bg-[#2563eb] text-white text-sm font-bold hover:bg-[#1d4ed8] cursor-pointer"
                        >
                          Clear Filters
                        </button>
                      </div>
                    ) : (
                      <motion.div
                        layout
                        className={
                          view === "grid"
                            ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4"
                            : "grid grid-cols-1 gap-4"
                        }
                      >
                        {pageItems.map((item, idx) => (
                          <BusinessCard
                            key={item._id}
                            item={item}
                            idx={idx}
                            view={view}
                            isFav={favorites.includes(item._id)}
                            onToggleFav={() => toggleFavorite(item._id)}
                            onOpen={() => router.push(`/business/${item._id}`)}
                          />
                        ))}
                      </motion.div>
                    )}

                    {/* Pagination */}
                    {filteredResults.length > 0 && (
                      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <span className="hidden sm:block w-40" />
                        {totalPages > 1 ? (
                          <nav
                            className="flex items-center gap-1.5"
                            aria-label="Pagination"
                          >
                            <button
                              type="button"
                              disabled={currentPage === 1}
                              onClick={() => goToPage(currentPage - 1)}
                              aria-label="Previous page"
                              className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-[#0d1d3a] disabled:opacity-40 hover:border-blue-200 cursor-pointer"
                            >
                              <ChevronLeft size={17} />
                            </button>
                            {pageNumbers.map((p, i) =>
                              p === "…" ? (
                                <span
                                  key={`e${i}`}
                                  className="w-9 text-center text-slate-400"
                                >
                                  …
                                </span>
                              ) : (
                                <button
                                  key={p}
                                  type="button"
                                  onClick={() => goToPage(p)}
                                  className={`w-9 h-9 rounded-lg text-sm font-bold border transition-colors cursor-pointer ${
                                    p === currentPage
                                      ? "bg-[#2563eb] border-[#2563eb] text-white shadow-[0_6px_14px_-6px_rgba(37,99,235,0.7)]"
                                      : "bg-white border-slate-200 text-[#0d1d3a] hover:border-blue-200"
                                  }`}
                                >
                                  {p}
                                </button>
                              )
                            )}
                            <button
                              type="button"
                              disabled={currentPage === totalPages}
                              onClick={() => goToPage(currentPage + 1)}
                              aria-label="Next page"
                              className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-[#0d1d3a] disabled:opacity-40 hover:border-blue-200 cursor-pointer"
                            >
                              <ChevronRight size={17} />
                            </button>
                          </nav>
                        ) : (
                          <span />
                        )}
                        <p className="text-sm text-slate-500 sm:w-40 sm:text-right">
                          Showing {(currentPage - 1) * PAGE_SIZE + 1} -{" "}
                          {Math.min(
                            currentPage * PAGE_SIZE,
                            filteredResults.length
                          )}{" "}
                          of {filteredResults.length}
                        </p>
                      </div>
                    )}

                    {/* Places from Mappls' own database (not Pincode Partner listings) */}
                    {initialQuery && (
                      <MapplsPlaces
                        query={initialQuery}
                        near={mapplsNear}
                        className="mt-10 pt-8 border-t border-slate-200"
                      />
                    )}
                  </div>
                </div>
              )}
            </main>

            {/* Mobile filters drawer */}
            <AnimatePresence>
              {filtersOpen && (
                <div className="fixed inset-0 z-[120] lg:hidden">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setFiltersOpen(false)}
                    className="absolute inset-0 bg-[#0d1d3a]/40 backdrop-blur-sm"
                  />
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{
                      type: "spring",
                      damping: 30,
                      stiffness: 300,
                    }}
                    className="absolute inset-y-0 left-0 w-[88%] max-w-sm bg-white shadow-2xl overflow-y-auto p-5"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Filters"
                  >
                    <button
                      type="button"
                      onClick={() => setFiltersOpen(false)}
                      aria-label="Close filters"
                      className="absolute top-4 right-4 p-2 rounded-lg text-slate-500 hover:bg-slate-100 z-10 cursor-pointer"
                    >
                      <X size={20} />
                    </button>
                    <div className="pr-8">{FiltersPanel}</div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            <Footer />
          </>
        )}
      </div>
    </div>
  );
}

export default function SearchClient() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center">
          <Loader2 size={40} className="text-[#2563eb] animate-spin" />
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}