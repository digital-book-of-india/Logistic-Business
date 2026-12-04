// "use client";
// import { setEncryptedItem, getDecryptedItem, getDecryptedJSON, removeEncryptedItem } from "@/lib/storage";


// import { useState, useEffect, Suspense } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Image from "next/image";
// import Navbar from "@/components/Navbar";
// import Footer from "@/components/Footer";
// import {
//     MapPin, Star, Clock, Phone, Globe, ArrowLeft, Loader2,
//     MessageCircle, ShieldCheck, Mail, Edit3, Image as ImageIcon,
//     Info, Share2, BadgeCheck, Briefcase, Package,
//     ShoppingBag, Layers, HelpCircle, FileText, ExternalLink,
//     X, ChevronLeft, ChevronRight, Copy, Check, Navigation
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { motion } from "framer-motion";
// import Link from "next/link";
// import { useTheme } from "@/components/ThemeProvider";

// const MotionImage = motion.create(Image);

// import RestaurantMenu from "@/components/RestaurantMenu";
// import { useCart } from "@/context/CartContext";

// function format12Hour(time24: string) {
//     if (!time24) return "";
//     const parts = time24.split(":");
//     if (parts.length < 2) return time24;
//     const hoursStr = parts[0];
//     const minutesStr = parts[1];
//     let hours = parseInt(hoursStr, 10);
//     const ampm = hours >= 12 ? 'PM' : 'AM';
//     hours = hours % 12;
//     hours = hours ? hours : 12; // the hour '0' should be '12'
//     return `${hours.toString().padStart(2, '0')}:${minutesStr} ${ampm}`;
// }

// function BusinessDetail() {
//     const params = useParams();
//     const router = useRouter();
//     const { theme } = useTheme();
//     const { cart } = useCart();
//     const id = params.id as string;

//     const [business, setBusiness] = useState<any>(null);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState("");
//     const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
//     const [claimLoading, setClaimLoading] = useState(false);
//     const [claimForm, setClaimForm] = useState({
//         fullName: "",
//         phoneNumber: "",
//         email: "",
//         ownerProof: null as File | null
//     });
//     const [bannerImageError, setBannerImageError] = useState(false);
//     const [isOwner, setIsOwner] = useState(false);
//     const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
//     const [copiedField, setCopiedField] = useState<string | null>(null);

//     const copyToClipboard = async (text: string, field: string) => {
//         try {
//             await navigator.clipboard.writeText(text);
//             setCopiedField(field);
//             setTimeout(() => setCopiedField(null), 1500);
//         } catch (err) {
//             console.error("Copy failed:", err);
//         }
//     };

//     const handleShare = async () => {
//         const shareData = {
//             title: business?.brandName || business?.businessName || "Digital Book of India",
//             text: business?.description || "Check out this business on Digital Book of India",
//             url: window.location.href,
//         };

//         try {
//             if (navigator.share) {
//                 await navigator.share(shareData);
//             } else {
//                 await navigator.clipboard.writeText(window.location.href);
//                 alert("Link copied to clipboard!");
//             }
//         } catch (err) {
//             console.error("Error sharing:", err);
//         }
//     };

//     const handleSubmitClaim = async (e: React.FormEvent) => {
//         e.preventDefault();
//         if (!claimForm.ownerProof) {
//             alert("Please upload proof of ownership");
//             return;
//         }

//         setClaimLoading(true);
//         const formData = new FormData();
//         formData.append("fullName", claimForm.fullName);
//         formData.append("phoneNumber", claimForm.phoneNumber);
//         formData.append("email", claimForm.email);
//         formData.append("ownerProof", claimForm.ownerProof);

//         try {
//             const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/claim/${id}`, {
//                 method: "POST",
//                 body: formData
//             });
//             const data = await res.json();
//             if (data.success) {
//                 alert("Claim submitted successfully! Admin will review it.");
//                 setIsClaimModalOpen(false);
//                 setClaimForm({ fullName: "", phoneNumber: "", email: "", ownerProof: null });
//             } else {
//                 alert(data.error || "Failed to submit claim");
//             }
//         } catch (err) {
//             alert("Something went wrong");
//         } finally {
//             setClaimLoading(false);
//         }
//     };

//     // Public page, no auth check needed here anymore
//     // If we wanted to check, we'd use useCart() isLoggedIn instead

//     useEffect(() => {
//         const fetchBusiness = async () => {
//             try {
//                 // Fetch business details from the public route

//                 const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/public/${id}`, {
//                     credentials: 'include'
//                 });
//                 const data = await response.json();

//                 if (data.success) {
//                     setBusiness(data.data);
//                 } else {
//                     setError(data.error || "Failed to load business details");
//                 }
//             } catch (err) {
//                 setError("Something went wrong");
//             } finally {
//                 setLoading(false);
//             }
//         };

//         if (id) fetchBusiness();
//     }, [id]);

//     useEffect(() => {
//         if (!business) return;
//         const token = getDecryptedItem("businessToken");
//         if (!token) return;

//         const checkOwnership = async () => {
//             try {
//                 const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/me`, {
//                     headers: { Authorization: `Bearer ${token}` }
//                 });
//                 const data = await res.json();
//                 if (data.success && data.data?._id === business._id) {
//                     setIsOwner(true);
//                 }
//             } catch (err) {

//             }
//         };
//         checkOwnership();
//     }, [business]);

//     useEffect(() => {
//         if (lightboxIndex === null) return;
//         const galleryLen = business?.gallery?.filter((img: string) => img && img.trim() !== "").length || 0;
//         const handleKey = (e: KeyboardEvent) => {
//             if (e.key === 'Escape') setLightboxIndex(null);
//             if (e.key === 'ArrowLeft' && galleryLen > 1) setLightboxIndex((i) => i === null ? null : (i - 1 + galleryLen) % galleryLen);
//             if (e.key === 'ArrowRight' && galleryLen > 1) setLightboxIndex((i) => i === null ? null : (i + 1) % galleryLen);
//         };
//         window.addEventListener('keydown', handleKey);
//         return () => window.removeEventListener('keydown', handleKey);
//     }, [lightboxIndex, business]);

//     const isLight = theme === 'light';

//     if (loading) {
//         return (
//             <div className={`min-h-screen flex items-center justify-center transition-colors bg-background text-foreground`}>
//                 <Loader2 size={40} className="text-primary animate-spin" />
//             </div>
//         );
//     }

//     if (error || !business) {
//         return (
//             <div className={`min-h-screen flex flex-col items-center justify-center transition-colors bg-background text-foreground`}>
//                 <h2 className="text-2xl font-bold mb-4">{error || "Business not found"}</h2>
//                 <Button onClick={() => router.back()} variant="outline-glow">Go Back</Button>
//             </div>
//         );
//     }

//     const mediaBaseUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace('/api', '');
//     const resolveMediaUrl = (path: string) => {
//         if (!path) return path;
//         if (/^(https?:)?\/\//i.test(path) || path.startsWith('/')) return path;
//         return `${mediaBaseUrl}/${path}`;
//     };

//     const bannerImageUrl = bannerImageError
//         ? '/assets/icon-square-512.png'
//         : business.bannerImage
//             ? resolveMediaUrl(business.bannerImage)
//             : business.coverImage
//                 ? resolveMediaUrl(business.coverImage)
//                 : '/assets/icon-square-512.png';

//     const galleryImages: string[] = business.gallery
//         ? business.gallery.filter((img: string) => img && img.trim() !== "").map(resolveMediaUrl)
//         : [];

//     const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
//     const hasCoordinates = !!(business.gpsCoordinates?.lat && business.gpsCoordinates?.lng);
//     const staticMapUrl = hasCoordinates && mapboxToken
//         ? `https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/pin-s+22d3ee(${business.gpsCoordinates.lng},${business.gpsCoordinates.lat})/${business.gpsCoordinates.lng},${business.gpsCoordinates.lat},14,0/500x260@2x?access_token=${mapboxToken}`
//         : null;

//     return (
//         <div className={`min-h-screen relative transition-colors duration-500 overflow-x-hidden bg-background text-foreground`}>
//             {/* Background elements */}
//             <div className={`absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b opacity-50 pointer-events-none transition-colors duration-500 ${isLight ? 'from-blue-100/50 to-transparent' : 'from-[#1a3a8f]/20 to-transparent'
//                 }`} />

//             <div className="relative z-[2] flex flex-col min-h-screen">
//                 <Navbar />

//                 <main className="flex-1 pt-0">
//                     {/* Immersive Backdrop Container */}
//                     <div className="relative h-[360px] md:h-[450px] w-full overflow-hidden">
//                         <MotionImage
//                             initial={{ scale: 1.2 }}
//                             animate={{ scale: 1 }}
//                             transition={{ duration: 2, ease: "easeOut" }}
//                             src={bannerImageUrl}
//                             alt={business.brandName || business.businessName}
//                             fill
//                             sizes="100vw"
//                             priority
//                             className="object-cover"
//                             onError={() => setBannerImageError(true)}
//                         />
//                         {/* Soft bottom gradient so text is readable, removed heavy black shadows */}
//                         <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950 to-transparent z-[1]" />

//                         {/* Back to Results - Float over image */}
//                         <div className="absolute top-[85px] md:top-[110px] left-4 md:left-8 z-10">
//                             <motion.button
//                                 initial={{ opacity: 0, x: -20 }}
//                                 animate={{ opacity: 1, x: 0 }}
//                                 onClick={() => router.back()}
//                                 className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/50 backdrop-blur-md border border-white/10 text-white hover:bg-cyan-500 hover:text-slate-950 transition-all font-black uppercase tracking-widest text-[10px] shadow-lg"
//                             >
//                                 <ArrowLeft size={14} />
//                                 <span>Back</span>
//                             </motion.button>
//                         </div>

//                         {/* Floating Identity Card */}
//                         <div className="container mx-auto px-4 absolute bottom-4 md:bottom-6 left-0 right-0 z-20">
//                             <motion.div
//                                 initial={{ opacity: 0, y: 40 }}
//                                 animate={{ opacity: 1, y: 0 }}
//                                 className={`w-fit max-w-full md:max-w-lg p-3.5 md:p-5 rounded-2xl md:rounded-[1.5rem] backdrop-blur-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] ${
//                                     isLight ? 'bg-slate-900/80' : 'bg-slate-950/80'
//                                 }`}
//                             >
//                                 <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-4">
//                                     <div className="flex items-center gap-1 md:gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 font-bold uppercase text-[8px] tracking-[0.15em] whitespace-nowrap">
//                                         <BadgeCheck size={12} className="fill-cyan-500 text-slate-950" />
//                                         Verified
//                                     </div>
//                                     {(business.category || business.type) ? (
//                                         <Link
//                                             href={`/main-category/${encodeURIComponent(business.category || business.type)}`}
//                                             className="text-white/30 hover:text-cyan-400 font-bold uppercase text-[8px] md:text-[9px] tracking-[0.15em] whitespace-nowrap transition-colors"
//                                         >
//                                             {business.category || business.type}
//                                         </Link>
//                                     ) : (
//                                         <span className="text-white/30 font-bold uppercase text-[8px] md:text-[9px] tracking-[0.15em] whitespace-nowrap">
//                                             Uncategorized
//                                         </span>
//                                     )}
//                                     {business.isCurrentlyOpen ? (
//                                         <span className="flex items-center gap-1 md:gap-1.5 px-2.5 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 font-bold uppercase text-[8px] tracking-[0.15em] whitespace-nowrap">
//                                             Currently Open
//                                         </span>
//                                     ) : (
//                                         <span className="flex items-center gap-1 md:gap-1.5 px-2.5 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 font-bold uppercase text-[8px] tracking-[0.15em] whitespace-nowrap">
//                                             Offline
//                                         </span>
//                                     )}
//                                     {business.approvalStatus === 'approved' && (
//                                         <Link
//                                             href={`/verify/${id}`}
//                                             target="_blank"
//                                             className="flex items-center gap-1 md:gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold uppercase text-[8px] tracking-[0.15em] hover:bg-emerald-500 hover:text-white transition-all whitespace-nowrap"
//                                         >
//                                             <FileText size={12} />
//                                             View Certificate
//                                         </Link>
//                                     )}
//                                 </div>

//                                 <h1 className="text-xl md:text-3xl font-black text-white mb-0 tracking-tight leading-tight font-display">
//                                     {business.brandName || business.businessName}
//                                 </h1>


//                             </motion.div>
//                         </div>
//                     </div>

//                     <div className="container mx-auto px-4 mt-6 md:mt-8 relative z-20 pb-28 md:pb-20">
//                         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//                             {/* Main Details Column */}
//                             <div className="lg:col-span-2 space-y-10">
//                                 {/* Action Bar - Futuristic Line Row */}
//                                 <div className="grid grid-cols-2 md:flex md:flex-wrap gap-3">
//                                     <motion.a
//                                         whileHover={{ y: -3, scale: 1.02 }}
//                                         href={`tel:${business.primaryContactNumber}`}
//                                         className="flex items-center justify-center gap-2 px-4 py-3.5 md:px-8 md:py-4 rounded-xl md:rounded-2xl bg-cyan-400 text-slate-950 font-black uppercase tracking-widest text-[10px] md:text-[11px] hover:bg-white transition-all shadow-lg shadow-cyan-400/20"
//                                     >
//                                         <Phone size={16} />
//                                         Call Now
//                                     </motion.a>

//                                     <motion.a
//                                         whileHover={{ y: -3, scale: 1.02 }}
//                                         href={`https://wa.me/${cleanWaNumber.startsWith("91") ? cleanWaNumber : "91" + cleanWaNumber}`}
//                                         className="flex items-center justify-center gap-2 px-4 py-3.5 md:px-8 md:py-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-emerald-400 font-black uppercase tracking-widest text-[10px] md:text-[11px] hover:bg-[#25D366] hover:text-white transition-all"
//                                     >
//                                         <MessageCircle size={16} />
//                                         WhatsApp
//                                     </motion.a>

//                                     <motion.a
//                                         whileHover={{ y: -3, scale: 1.02 }}
//                                         href={`/nearby-map?id=${business._id || id}`}
//                                         className="flex items-center justify-center gap-2 px-4 py-3.5 md:px-8 md:py-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-blue-400 font-black uppercase tracking-widest text-[10px] md:text-[11px] hover:bg-blue-600 hover:text-white transition-all"
//                                     >
//                                         <MapPin size={16} />
//                                         Direction
//                                     </motion.a>

//                                     <motion.button
//                                         whileHover={{ y: -3, scale: 1.02 }}
//                                         onClick={handleShare}
//                                         className="flex items-center justify-center gap-2 px-4 py-3.5 md:px-8 md:py-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-white/60 font-black uppercase tracking-widest text-[10px] md:text-[11px] hover:bg-white hover:text-slate-900 transition-all"
//                                     >
//                                         <Share2 size={16} />
//                                         Share
//                                     </motion.button>
//                                 </div>

//                                     <div className="space-y-10">
//                                         <motion.section
//                                             initial={{ opacity: 0, y: 24 }}
//                                             whileInView={{ opacity: 1, y: 0 }}
//                                             viewport={{ once: true, margin: "-80px" }}
//                                             transition={{ duration: 0.5 }}
//                                         >
//                                             <div className="flex items-center gap-4 mb-4">
//                                                 <div className="h-[2px] w-12 bg-cyan-400" />
//                                                 <h3 className="text-xl font-black uppercase tracking-[0.3em] text-white">About Business</h3>
//                                             </div>
//                                             <div className={`leading-[1.8] text-lg font-medium opacity-80 max-w-none ${isLight ? 'text-slate-300' : 'text-slate-400'}`}>
//                                                 {business.description || `This business has not added a detailed description yet. Contact ${business.brandName || business.businessName || "the business"} directly for more information about their products and services.`}
//                                             </div>

//                                             {business.keywords && business.keywords.length > 0 && (
//                                                 <div className="flex flex-wrap gap-2 mt-8">
//                                                     {business.keywords.map((kw: string, i: number) => (
//                                                         <span key={i} className="px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-white/5 bg-white/5 text-cyan-400/60">
//                                                             #{kw.replace(/^#/, '')}
//                                                         </span>
//                                                     ))}
//                                                 </div>
//                                             )}
//                                         </motion.section>

//                                         {/* Trust & Verification Badges */}
//                                         {(business.gstVerified || business.aadhaarVerified || business.establishmentYear || business.createdAt || business.businessType || business.isServiceGlobal) && (
//                                             <motion.section
//                                                 initial={{ opacity: 0, y: 24 }}
//                                                 whileInView={{ opacity: 1, y: 0 }}
//                                                 viewport={{ once: true, margin: "-80px" }}
//                                                 transition={{ duration: 0.5 }}
//                                             >
//                                                 <div className="flex items-center gap-4 mb-4">
//                                                     <div className="h-[2px] w-12 bg-cyan-400" />
//                                                     <h3 className="text-xl font-black uppercase tracking-[0.3em] text-white">Trust &amp; Verification</h3>
//                                                 </div>
//                                                 <div className="flex flex-wrap gap-2.5">
//                                                     {business.gstVerified && (
//                                                         <span className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold uppercase text-[9px] tracking-widest">
//                                                             <BadgeCheck size={12} /> GST Verified
//                                                         </span>
//                                                     )}
//                                                     {business.aadhaarVerified && (
//                                                         <span className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-bold uppercase text-[9px] tracking-widest">
//                                                             <ShieldCheck size={12} /> Owner ID Verified
//                                                         </span>
//                                                     )}
//                                                     {business.establishmentYear && (
//                                                         <span className="px-3.5 py-2 rounded-full bg-white/5 border border-white/10 text-white/60 font-bold uppercase text-[9px] tracking-widest">
//                                                             Est. {business.establishmentYear}
//                                                         </span>
//                                                     )}
//                                                     {business.createdAt && (
//                                                         <span className="px-3.5 py-2 rounded-full bg-white/5 border border-white/10 text-white/60 font-bold uppercase text-[9px] tracking-widest">
//                                                             Member Since {new Date(business.createdAt).getFullYear()}
//                                                         </span>
//                                                     )}
//                                                     {business.businessType && (
//                                                         <span className="px-3.5 py-2 rounded-full bg-white/5 border border-white/10 text-white/60 font-bold uppercase text-[9px] tracking-widest">
//                                                             {business.businessType}
//                                                         </span>
//                                                     )}
//                                                     {business.isServiceGlobal && (
//                                                         <span className="px-3.5 py-2 rounded-full bg-white/5 border border-white/10 text-white/60 font-bold uppercase text-[9px] tracking-widest">
//                                                             {business.isServiceGlobal} Service
//                                                         </span>
//                                                     )}
//                                                 </div>
//                                             </motion.section>
//                                         )}

//                                         {/* Image Gallery */}
//                                         <motion.section
//                                             initial={{ opacity: 0, y: 24 }}
//                                             whileInView={{ opacity: 1, y: 0 }}
//                                             viewport={{ once: true, margin: "-80px" }}
//                                             transition={{ duration: 0.5 }}
//                                         >
//                                             <div className="flex items-center gap-4 mb-4">
//                                                 <div className="h-[2px] w-12 bg-cyan-400" />
//                                                 <h3 className="text-xl font-black uppercase tracking-[0.3em] text-white">Visual Intelligence</h3>
//                                             </div>
//                                             <div className="flex overflow-x-auto gap-4 pb-6 custom-scrollbar snap-x snap-mandatory">
//                                                 {galleryImages.length > 0 ? (
//                                                     galleryImages.map((img: string, i: number) => (
//                                                         <motion.div
//                                                             key={i}
//                                                             whileHover={{ scale: 1.02 }}
//                                                             onClick={() => setLightboxIndex(i)}
//                                                             className="relative w-[75vw] sm:w-[300px] shrink-0 aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 group snap-center shadow-lg cursor-zoom-in"
//                                                         >
//                                                             <Image
//                                                                 src={img}
//                                                                 alt={`Gallery Intel ${i+1}`}
//                                                                 fill
//                                                                 sizes="(max-width: 640px) 75vw, 300px"
//                                                                 className="object-cover group-hover:scale-110 transition-transform duration-700"
//                                                                 onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/0f172a/38bdf8?text=Image+Not+Available'; }}
//                                                             />
//                                                             <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-slate-950 flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
//                                                                 <span className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">{business.brandName || business.businessName} • {i+1}/{galleryImages.length}</span>
//                                                             </div>
//                                                         </motion.div>
//                                                     ))
//                                                 ) : (
//                                                     <div className="col-span-full p-8 rounded-2xl bg-white/5 border border-white/10 text-center border-dashed">
//                                                         <p className="text-white/40 font-bold uppercase tracking-widest text-[11px]">No Visual Data Available</p>
//                                                         <p className="text-white/20 text-[10px] mt-2">Verified Owner can upload gallery assets upon login.</p>
//                                                     </div>
//                                                 )}
//                                             </div>
//                                         </motion.section>

//                                         {/* Featured Products */}
//                                         <motion.section
//                                             initial={{ opacity: 0, y: 24 }}
//                                             whileInView={{ opacity: 1, y: 0 }}
//                                             viewport={{ once: true, margin: "-80px" }}
//                                             transition={{ duration: 0.5 }}
//                                         >
//                                             <div className="flex items-center gap-4 mb-4">
//                                                 <div className="h-[2px] w-12 bg-cyan-400" />
//                                                 <h3 className="text-xl font-black uppercase tracking-[0.3em] text-white">Featured Products</h3>
//                                             </div>
//                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                                 {business.products && business.products.length > 0 ? (
//                                                     business.products.map((product: any, i: number) => (
//                                                         <motion.div
//                                                             key={i}
//                                                             whileHover={{ scale: 1.02 }}
//                                                             className="p-6 rounded-2xl bg-white/5 border border-white/10 flex gap-4 items-start"
//                                                         >
//                                                             {product.image ? (
//                                                                 <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/10">
//                                                                     <Image src={resolveMediaUrl(product.image)} alt={product.name || `Product ${i + 1}`} fill sizes="64px" className="object-cover" />
//                                                                 </div>
//                                                             ) : (
//                                                                 <div className="w-16 h-16 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
//                                                                     <ShoppingBag size={24} />
//                                                                 </div>
//                                                             )}
//                                                             <div className="min-w-0">
//                                                                 <h4 className="text-white font-black text-base mb-1 truncate">{product.name || `Product ${i + 1}`}</h4>
//                                                                 {product.price && <p className="text-cyan-400 font-bold text-sm mb-1">₹{product.price}</p>}
//                                                                 <p className="text-white/40 text-xs leading-relaxed line-clamp-2">{product.description || "No description provided."}</p>
//                                                             </div>
//                                                         </motion.div>
//                                                     ))
//                                                 ) : (
//                                                     <div className="col-span-full p-8 rounded-2xl bg-white/5 border border-white/10 text-center border-dashed">
//                                                         <p className="text-white/40 font-bold uppercase tracking-widest text-[11px]">No Products Added</p>
//                                                         <p className="text-white/20 text-[10px] mt-2">Verified Owner can showcase products from the Command Center.</p>
//                                                     </div>
//                                                 )}
//                                             </div>
//                                         </motion.section>

//                                         {/* Core Specializations - Screenshot Style */}
//                                         <motion.section
//                                             initial={{ opacity: 0, y: 24 }}
//                                             whileInView={{ opacity: 1, y: 0 }}
//                                             viewport={{ once: true, margin: "-80px" }}
//                                             transition={{ duration: 0.5 }}
//                                         >
//                                             <div className="flex items-center gap-4 mb-4">
//                                                 <div className="h-[2px] w-12 bg-cyan-400" />
//                                                 <h3 className="text-xl font-black uppercase tracking-[0.3em] text-white">Core Specializations</h3>
//                                             </div>

//                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                                 {business.services && business.services.length > 0 ? (
//                                                     business.services.map((service: any, i: number) => (
//                                                         <motion.div
//                                                             key={i}
//                                                             whileHover={{ scale: 1.02 }}
//                                                             className="p-6 rounded-2xl bg-white/5 border border-white/10 group cursor-pointer"
//                                                         >
//                                                             <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-6 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all">
//                                                                 <Layers size={24} />
//                                                             </div>
//                                                             <h4 className="text-white font-black text-lg mb-2">{typeof service === 'string' ? service : service.name || `Service ${i+1}`}</h4>
//                                                             <p className="text-white/40 text-sm leading-relaxed">
//                                                                 {typeof service === 'string' ? `Offered by ${business.brandName || business.businessName || "this business"}.` : service.description || `Offered by ${business.brandName || business.businessName || "this business"}. No further details provided.`}
//                                                             </p>
//                                                         </motion.div>
//                                                     ))
//                                                 ) : (
//                                                     <div className="col-span-full p-8 rounded-2xl bg-white/5 border border-white/10 text-center border-dashed">
//                                                         <p className="text-white/40 font-bold uppercase tracking-widest text-[11px]">No Core Specializations Added</p>
//                                                         <p className="text-white/20 text-[10px] mt-2">Verified Owner can update this intel from the Command Center.</p>
//                                                     </div>
//                                                 )}
//                                             </div>
//                                         </motion.section>
//                                     </div>
//                                 </div>

//                             {/* Sidebar Column */}
//                             <div className="space-y-8">
//                                 {/* Reach Us Card - Clone of Screenshot */}
//                                 <motion.div
//                                     initial={{ opacity: 0, x: 20 }}
//                                     animate={{ opacity: 1, x: 0 }}
//                                     className="rounded-[2.5rem] bg-slate-900/40 backdrop-blur-3xl border border-white/10 overflow-hidden shadow-2xl"
//                                 >
//                                     <div className="p-10 space-y-10">
//                                         <h3 className="text-xl font-black text-white flex items-center gap-3">
//                                             <HelpCircle size={22} className="text-cyan-400" />
//                                             Reach Us
//                                         </h3>

//                                         <div className="space-y-10">
//                                             <div className="flex items-start gap-6 group/phone">
//                                                 <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
//                                                     <Phone size={24} />
//                                                 </div>
//                                                 <div className="flex-1 flex items-center justify-between gap-2">
//                                                     <div>
//                                                         <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Encrypted Line</p>
//                                                         <p className="text-lg font-black text-white tracking-tight">+91 {business.primaryContactNumber}</p>
//                                                     </div>
//                                                     <button
//                                                         type="button"
//                                                         onClick={() => copyToClipboard(business.primaryContactNumber, 'phone')}
//                                                         className="p-2 rounded-lg text-white/30 hover:text-cyan-400 hover:bg-white/5 transition-all opacity-0 group-hover/phone:opacity-100 shrink-0"
//                                                         title="Copy number"
//                                                     >
//                                                         {copiedField === 'phone' ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
//                                                     </button>
//                                                 </div>
//                                             </div>

//                                             {business.website && (
//                                                 <div className="flex items-start gap-6">
//                                                     <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
//                                                         <Globe size={24} />
//                                                     </div>
//                                                     <div>
//                                                         <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Global Terminal</p>
//                                                         <a href={business.website.startsWith('http') ? business.website : `https://${business.website}`} target="_blank" rel="noopener noreferrer" className="text-base font-black text-cyan-400 hover:text-white transition-colors truncate block max-w-[180px]">
//                                                             {business.website.replace('https://', '').replace('http://', '')}
//                                                         </a>
//                                                     </div>
//                                                 </div>
//                                             )}

//                                             {business.officialEmailAddress && (
//                                                 <div className="flex items-start gap-6">
//                                                     <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
//                                                         <Mail size={24} />
//                                                     </div>
//                                                     <div className="min-w-0">
//                                                         <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Secure Mail</p>
//                                                         <a href={`mailto:${business.officialEmailAddress}`} className="text-sm font-black text-white hover:text-cyan-400 transition-colors truncate block max-w-[200px]">
//                                                             {business.officialEmailAddress}
//                                                         </a>
//                                                     </div>
//                                                 </div>
//                                             )}

//                                             <div className="flex items-start gap-6 group/addr">
//                                                 <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
//                                                     <MapPin size={24} />
//                                                 </div>
//                                                 <div className="flex-1 flex items-start justify-between gap-2">
//                                                     <div>
//                                                         <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Physical Coordinates</p>
//                                                         <p className="text-sm font-bold text-white/70 leading-relaxed">
//                                                             {business.registeredOfficeAddress || 'Address not provided'}
//                                                         </p>
//                                                     </div>
//                                                     {business.registeredOfficeAddress && (
//                                                         <button
//                                                             type="button"
//                                                             onClick={() => copyToClipboard(business.registeredOfficeAddress, 'address')}
//                                                             className="p-2 rounded-lg text-white/30 hover:text-cyan-400 hover:bg-white/5 transition-all opacity-0 group-hover/addr:opacity-100 shrink-0"
//                                                             title="Copy address"
//                                                         >
//                                                             {copiedField === 'address' ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
//                                                         </button>
//                                                     )}
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         {/* Operational Cycles (Business Hours) */}
//                                         <div className="pt-6 border-t border-white/10 space-y-4">
//                                             <div className="flex items-center gap-3 mb-4">
//                                                 <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
//                                                     <Clock size={16} />
//                                                 </div>
//                                                 <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Operational Cycles</p>
//                                             </div>
//                                             <div className="grid grid-cols-1 gap-2">
//                                                 {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
//                                                     const schedule = business.businessHours?.[day.toLowerCase()];
//                                                     const isOff = !schedule || !schedule.isOpen;
//                                                     return (
//                                                         <div key={day} className="flex items-start justify-between py-2 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
//                                                             <span className="text-[11px] font-bold text-white/60 uppercase tracking-widest mt-0.5">{day.substring(0, 3)}</span>
//                                                             {isOff ? (
//                                                                 <span className="text-[9px] font-black text-red-500 uppercase tracking-widest px-2 py-0.5 rounded-md bg-red-500/10 border border-red-500/20">
//                                                                     Offline
//                                                                 </span>
//                                                             ) : (
//                                                                 <div className="flex flex-col gap-1 items-end">
//                                                                     {schedule.slots && schedule.slots.map((slot: any, idx: number) => {
//                                                                         const openFmt = slot.open ? new Date(`1970-01-01T${slot.open}:00`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
//                                                                         const closeFmt = slot.close ? new Date(`1970-01-01T${slot.close}:00`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
//                                                                         return (
//                                                                             <span key={idx} className="text-[11px] font-black text-white tracking-widest bg-white/5 px-2 py-0.5 rounded-md border border-white/10">
//                                                                                 {openFmt} <span className="text-white/30 mx-1">-</span> {closeFmt}
//                                                                             </span>
//                                                                         );
//                                                                     })}
//                                                                 </div>
//                                                             )}
//                                                         </div>
//                                                     );
//                                                 })}
//                                             </div>
//                                         </div>


//                                     </div>
//                                 </motion.div>

//                                 {/* Map Preview Card */}
//                                 {staticMapUrl && (
//                                     <motion.a
//                                         href={`/nearby-map?id=${business._id || id}`}
//                                         initial={{ opacity: 0, x: 20 }}
//                                         animate={{ opacity: 1, x: 0 }}
//                                         transition={{ delay: 0.1 }}
//                                         whileHover={{ scale: 1.01 }}
//                                         className="relative block rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl group"
//                                     >
//                                         <img
//                                             src={staticMapUrl}
//                                             alt="Location map preview"
//                                             className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500"
//                                         />
//                                         <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-transparent" />
//                                         <div className="absolute inset-x-0 bottom-0 p-5 flex items-center justify-between">
//                                             <div className="flex items-center gap-2 text-white font-black uppercase tracking-widest text-[10px]">
//                                                 <Navigation size={14} className="text-cyan-400" />
//                                                 Get Directions
//                                             </div>
//                                             <ExternalLink size={14} className="text-white/60 group-hover:text-cyan-400 transition-colors" />
//                                         </div>
//                                     </motion.a>
//                                 )}

//                                 {/* Owner Manage Card / Claim Portal */}
//                                 {isOwner ? (
//                                     <motion.div
//                                         initial={{ opacity: 0, x: 20 }}
//                                         animate={{ opacity: 1, x: 0 }}
//                                         transition={{ delay: 0.2 }}
//                                         className="p-8 rounded-[2.5rem] bg-cyan-500/5 border border-cyan-500/20 text-center"
//                                     >
//                                         <Edit3 size={40} className="text-cyan-400 mx-auto mb-4" />
//                                         <h4 className="text-lg font-black text-white mb-2 uppercase tracking-widest">This Is Your Business</h4>
//                                         <p className="text-[11px] text-white/40 mb-6 leading-relaxed px-4">
//                                             Keep your listing sharp — update details, hours, gallery and more.
//                                         </p>
//                                         <Link
//                                             href="/profile"
//                                             className="w-full inline-flex items-center justify-center gap-2 bg-cyan-400 text-slate-950 hover:bg-white rounded-xl h-14 font-black uppercase tracking-widest text-[11px] shadow-lg shadow-cyan-400/10 transition-all"
//                                         >
//                                             <Edit3 size={16} /> Edit Profile
//                                         </Link>
//                                     </motion.div>
//                                 ) : (
//                                     <motion.div
//                                         initial={{ opacity: 0, x: 20 }}
//                                         animate={{ opacity: 1, x: 0 }}
//                                         transition={{ delay: 0.2 }}
//                                         className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 text-center"
//                                     >
//                                         <ShieldCheck size={40} className="text-cyan-400 mx-auto mb-4" />
//                                         <h4 className="text-lg font-black text-white mb-2 uppercase tracking-widest">Ownership Proxy</h4>
//                                         <p className="text-[11px] text-white/40 mb-6 leading-relaxed px-4">
//                                             Establish direct uplink to manage this entity's digital presence.
//                                         </p>
//                                         <Button
//                                             onClick={() => setIsClaimModalOpen(true)}
//                                             className="w-full bg-cyan-400 text-slate-950 hover:bg-white rounded-xl h-14 font-black uppercase tracking-widest text-[11px] shadow-lg shadow-cyan-400/10"
//                                         >
//                                             Claim Terminal
//                                         </Button>
//                                     </motion.div>
//                                 )}
//                             </div>
//                         </div>

//                         {/* Specializations / Menu Section - Full Width Below info grid */}
//                         <div className="mt-8">
//                             <RestaurantMenu
//                                 partnerId={id}
//                                 businessName={business.brandName || business.businessName}
//                                 isLight={isLight}
//                             />
//                         </div>
//                     </div>
//                 </main>

//                 <Footer />

//                 {/* Sticky Mobile CTA Bar */}
//                 <div className="md:hidden fixed bottom-0 inset-x-0 z-40 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-slate-950/90 backdrop-blur-xl border-t border-white/10 flex items-center gap-3">
//                     <a
//                         href={`tel:${business.primaryContactNumber}`}
//                         className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-cyan-400 text-slate-950 font-black uppercase tracking-widest text-[11px] active:scale-95 transition-transform"
//                     >
//                         <Phone size={16} /> Call
//                     </a>
//                     <a
//                         href={`https://wa.me/${cleanWaNumber.startsWith("91") ? cleanWaNumber : "91" + cleanWaNumber}`}
//                         className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-white/5 border border-white/10 text-emerald-400 font-black uppercase tracking-widest text-[11px] active:scale-95 transition-transform"
//                     >
//                         <MessageCircle size={16} /> WhatsApp
//                     </a>
//                 </div>

//                 {/* Claim Business Modal */}
//                 {isClaimModalOpen && (
//                     <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
//                         <motion.div
//                             initial={{ opacity: 0 }} animate={{ opacity: 1 }}
//                             className="absolute inset-0 bg-[#0d1d3a]/40 backdrop-blur-sm"
//                             onClick={() => setIsClaimModalOpen(false)}
//                         />
//                         <motion.div
//                             initial={{ scale: 0.95, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }}
//                             role="dialog"
//                             aria-modal="true"
//                             aria-labelledby="claim-business-title"
//                             className="relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200 shadow-[0_30px_80px_-20px_rgba(13,29,58,0.45)] text-[#0d1d3a]"
//                         >
//                             <div className="px-5 sm:px-7 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-white flex items-start justify-between gap-3">
//                                 <div className="flex items-start gap-3">
//                                     <div className="w-11 h-11 rounded-xl bg-[#2563eb] flex items-center justify-center shrink-0 shadow-[0_6px_14px_-4px_rgba(37,99,235,0.55)]">
//                                         <ShieldCheck size={20} className="text-white" />
//                                     </div>
//                                     <div>
//                                         <h3 id="claim-business-title" className="text-xl font-black tracking-tight leading-tight">
//                                             Claim <span className="font-serif italic font-normal text-[#2563eb]">Business</span>
//                                         </h3>
//                                         <p className="text-[13px] text-slate-500 font-medium mt-1">
//                                             Provide your details and ownership proof for verification.
//                                         </p>
//                                     </div>
//                                 </div>
//                                 <button
//                                     type="button"
//                                     onClick={() => setIsClaimModalOpen(false)}
//                                     aria-label="Close"
//                                     className="p-2 rounded-xl text-slate-400 hover:text-[#0d1d3a] hover:bg-slate-100 transition-colors shrink-0"
//                                 >
//                                     <X size={20} />
//                                 </button>
//                             </div>

//                             <form onSubmit={handleSubmitClaim} className="p-5 sm:p-7 space-y-4">
//                                 <div>
//                                     <label className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500 block mb-2 ml-1">Full Name</label>
//                                     <input
//                                         type="text" required
//                                         value={claimForm.fullName}
//                                         onChange={(e) => setClaimForm({ ...claimForm, fullName: e.target.value })}
//                                         className="w-full h-12 px-4 rounded-xl border bg-slate-50/80 border-slate-200 text-sm font-medium text-[#0d1d3a] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
//                                         placeholder="Enter your full name"
//                                         autoComplete="name"
//                                     />
//                                 </div>
//                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                                     <div>
//                                         <label className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500 block mb-2 ml-1">Phone Number</label>
//                                         <input
//                                             type="tel" required
//                                             inputMode="tel"
//                                             value={claimForm.phoneNumber}
//                                             onChange={(e) => setClaimForm({ ...claimForm, phoneNumber: e.target.value })}
//                                             className="w-full h-12 px-4 rounded-xl border bg-slate-50/80 border-slate-200 text-sm font-medium text-[#0d1d3a] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
//                                             placeholder="Phone"
//                                             autoComplete="tel"
//                                         />
//                                     </div>
//                                     <div>
//                                         <label className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500 block mb-2 ml-1">Email ID</label>
//                                         <input
//                                             type="email" required
//                                             value={claimForm.email}
//                                             onChange={(e) => setClaimForm({ ...claimForm, email: e.target.value })}
//                                             className="w-full h-12 px-4 rounded-xl border bg-slate-50/80 border-slate-200 text-sm font-medium text-[#0d1d3a] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
//                                             placeholder="Email"
//                                             autoComplete="email"
//                                         />
//                                     </div>
//                                 </div>
//                                 <div>
//                                     <label className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500 block mb-2 ml-1">Owner Proof (PDF/Image)</label>
//                                     <input
//                                         type="file" required accept="image/*,application/pdf"
//                                         onChange={(e) => setClaimForm({ ...claimForm, ownerProof: e.target.files?.[0] || null })}
//                                         className="w-full p-3 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/80 text-sm text-slate-500 cursor-pointer hover:border-blue-300 transition-colors file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#2563eb] file:text-white hover:file:bg-[#1d4ed8] file:cursor-pointer"
//                                     />
//                                 </div>

//                                 <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3">
//                                     <button
//                                         type="button"
//                                         onClick={() => setIsClaimModalOpen(false)}
//                                         className="flex-1 h-12 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all"
//                                     >
//                                         Cancel
//                                     </button>
//                                     <button
//                                         type="submit"
//                                         disabled={claimLoading}
//                                         className="flex-1 h-12 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-60 disabled:translate-y-0"
//                                     >
//                                         {claimLoading ? <Loader2 className="animate-spin" size={18} /> : "Submit Claim"}
//                                     </button>
//                                 </div>
//                             </form>
//                         </motion.div>
//                     </div>
//                 )}

//                 {/* Gallery Lightbox */}
//                 {lightboxIndex !== null && galleryImages.length > 0 && (
//                     <motion.div
//                         initial={{ opacity: 0 }} animate={{ opacity: 1 }}
//                         className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
//                         onClick={() => setLightboxIndex(null)}
//                     >
//                         <button
//                             onClick={() => setLightboxIndex(null)}
//                             className="absolute top-4 right-4 md:top-8 md:right-8 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
//                         >
//                             <X size={22} />
//                         </button>

//                         {galleryImages.length > 1 && (
//                             <button
//                                 onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + galleryImages.length) % galleryImages.length); }}
//                                 className="absolute left-2 md:left-6 p-2.5 md:p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
//                             >
//                                 <ChevronLeft size={24} />
//                             </button>
//                         )}

//                         <motion.div
//                             key={lightboxIndex}
//                             initial={{ opacity: 0, scale: 0.95 }}
//                             animate={{ opacity: 1, scale: 1 }}
//                             transition={{ duration: 0.25 }}
//                             onClick={(e) => e.stopPropagation()}
//                             className="relative w-full max-w-4xl aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
//                         >
//                             <Image
//                                 src={galleryImages[lightboxIndex]}
//                                 alt={`Gallery ${lightboxIndex + 1}`}
//                                 fill
//                                 sizes="100vw"
//                                 className="object-contain bg-slate-950"
//                                 onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/0f172a/38bdf8?text=Image+Not+Available'; }}
//                             />
//                         </motion.div>

//                         {galleryImages.length > 1 && (
//                             <button
//                                 onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % galleryImages.length); }}
//                                 className="absolute right-2 md:right-6 p-2.5 md:p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
//                             >
//                                 <ChevronRight size={24} />
//                             </button>
//                         )}

//                         <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/60 text-[11px] font-black uppercase tracking-widest">
//                             {lightboxIndex + 1} / {galleryImages.length}
//                         </span>
//                     </motion.div>
//                 )}
//             </div>
//         </div>
//     );
// }

// export default function BusinessDetailClient() {
//     return (
//         <Suspense fallback={
//             <div className="min-h-screen bg-[#020631] flex items-center justify-center text-white">
//                 <Loader2 size={40} className="text-primary animate-spin" />
//             </div>
//         }>
//             <BusinessDetail />
//         </Suspense>
//     );
// }







"use client";

import {
  setEncryptedItem,
  getDecryptedItem,
  getDecryptedJSON,
  removeEncryptedItem,
} from "@/lib/storage";
import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { extractBusinessId, stripUnbackedVerified, dropUnbackedVerifiedPoints } from "@/lib/schema";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MapPreview from "@/components/MapPreview";
import {
  MapPin,
  Star,
  Clock,
  Phone,
  Globe,
  ArrowLeft,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Mail,
  Edit3,
  Image as ImageIcon,
  Info,
  Share2,
  BadgeCheck,
  Briefcase,
  Package,
  ShoppingBag,
  Layers,
  HelpCircle,
  FileText,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Navigation,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import BusinessEnquiryForm from "@/components/BusinessEnquiryForm";
import BusinessReviews from "@/components/BusinessReviews";
import BusinessRatingChip from "@/components/BusinessRatingChip";
import BusinessDistance from "@/components/BusinessDistance";
import SimilarBusinesses from "@/components/SimilarBusinesses";
import type { LogisticsListingCard } from "@/components/logistics/LogisticsPartnerCard";
import LogisticsProfileDetails from "@/components/logistics/LogisticsProfileDetails";
import { isOpenNow } from "@/lib/openStatus";
import { motion } from "framer-motion";
import Link from "next/link";
import { useTheme } from "@/components/ThemeProvider";
const MotionImage = motion.create(Image);
// Next's Link does a client-side route change; a plain <a>/<motion.a> forces a full
// browser reload (visible as the splash screen + loaders flashing again), so every
// in-app link here must render through Link, motion effects included.
const MotionLink = motion.create(Link);
import RestaurantMenu from "@/components/RestaurantMenu";
import { useCart } from "@/context/CartContext";

function format12Hour(time24: string) {
  if (!time24) return "";
  const parts = time24.split(":");
  if (parts.length < 2) return time24;
  const hoursStr = parts[0];
  const minutesStr = parts[1];
  let hours = parseInt(hoursStr, 10);
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours.toString().padStart(2, "0")}:${minutesStr} ${ampm}`;
}

function BusinessDetail({ initialBusiness }: { initialBusiness?: any }) {
  const params = useParams();
  const router = useRouter();
  const { theme } = useTheme();
  const { cart } = useCart();
  // The URL segment is "<name-slug>-<24 hex id>"; the API only wants the id.
  const id = extractBusinessId(params.id as string);
  // initialBusiness comes from the server component so the listing content is
  // in the first HTML response (crawlers / AI bots that don't run JS see it).
  const [business, setBusiness] = useState<any>(initialBusiness ?? null);
  const [loading, setLoading] = useState(!initialBusiness);
  const [error, setError] = useState("");
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimForm, setClaimForm] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    ownerProof: null as File | null,
  });
  const [bannerImageError, setBannerImageError] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [logisticsProfile, setLogisticsProfile] = useState<LogisticsListingCard | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1500);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: business?.brandName || business?.businessName || "Digital Book of India",
      text:
        business?.description ||
        "Check out this business on Digital Book of India",
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimForm.ownerProof) {
      alert("Please upload proof of ownership");
      return;
    }
    setClaimLoading(true);
    const formData = new FormData();
    formData.append("fullName", claimForm.fullName);
    formData.append("phoneNumber", claimForm.phoneNumber);
    formData.append("email", claimForm.email);
    formData.append("ownerProof", claimForm.ownerProof);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/business/claim/${id}`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (data.success) {
        alert("Claim submitted successfully! Admin will review it.");
        setIsClaimModalOpen(false);
        setClaimForm({
          fullName: "",
          phoneNumber: "",
          email: "",
          ownerProof: null,
        });
      } else {
        alert(data.error || "Failed to submit claim");
      }
    } catch (err) {
      alert("Something went wrong");
    } finally {
      setClaimLoading(false);
    }
  };

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/business/public/${id}`,
          { credentials: "include" }
        );
        const data = await response.json();
        if (data.success) {
          setBusiness(data.data);
        } else if (!initialBusiness) {
          setError(data.error || "Failed to load business details");
        }
      } catch (err) {
        if (!initialBusiness) setError("Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchBusiness();
  }, [id]);

  useEffect(() => {
    if (!business) return;
    const token = getDecryptedItem("businessToken");
    if (!token) return;
    const checkOwnership = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/business/me`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();
        if (data.success && data.data?._id === business._id) {
          setIsOwner(true);
        }
      } catch (err) {}
    };
    checkOwnership();
  }, [business]);

  // Listing page shows a business's own category-specific data: for a Logistics
  // Partner that means pulling in its submitted LogisticsProfile and showing it
  // right here, instead of only on the separate pages.
  useEffect(() => {
    // Don't depend only on the isLogisticsPartner flag (it can be missing on older
    // records); any logistics-category business may have a submitted profile.
    const isLogistics =
      !!business?.isLogisticsPartner ||
      /logistics/i.test(String(business?.category || business?.type || ""));
    if (!business?._id || !isLogistics) {
      setLogisticsProfile(null);
      return;
    }
    const fetchLogisticsProfile = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "/api"}/logistics/listing/${business._id}`
        );
        const data = await res.json();
        setLogisticsProfile(data.success ? data.data : null);
      } catch (err) {
        setLogisticsProfile(null);
      }
    };
    fetchLogisticsProfile();
  }, [business?.isLogisticsPartner, business?.category, business?.type, business?._id]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const galleryLen =
      business?.gallery?.filter((img: string) => img && img.trim() !== "")
        .length || 0;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowLeft" && galleryLen > 1)
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + galleryLen) % galleryLen
        );
      if (e.key === "ArrowRight" && galleryLen > 1)
        setLightboxIndex((i) => (i === null ? null : (i + 1) % galleryLen));
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, business]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] text-[#0d1d3a]">
        <Loader2 size={40} className="text-[#2563eb] animate-spin" />
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc] text-[#0d1d3a] px-4">
        <h2 className="text-2xl font-bold mb-4">{error || "Business not found"}</h2>
        <Button
          onClick={() => router.back()}
          className="bg-[#2563eb] text-white hover:bg-[#1d4ed8] rounded-xl px-6 py-2.5 font-bold cursor-pointer"
        >
          Go Back
        </Button>
      </div>
    );
  }

  const mediaBaseUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(
    "/api",
    ""
  );
  const resolveMediaUrl = (path: string) => {
    if (!path) return path;
    if (/^(https?:)?\/\//i.test(path) || path.startsWith("/")) return path;
    return `${mediaBaseUrl}/${path}`;
  };

  const bannerImageUrl = bannerImageError
    ? "/assets/default-banner.webp"
    : business.bannerImage
    ? resolveMediaUrl(business.bannerImage)
    : business.coverImage
    ? resolveMediaUrl(business.coverImage)
    : "/assets/default-banner.webp";
  // No dedicated banner uploaded: the (smaller) cover photo is used as the banner
  const bannerIsCoverPhoto =
    !bannerImageError && !business.bannerImage && !!business.coverImage;
  const hasPhone = !!String(business.primaryContactNumber || "").trim();

  const realGalleryImages: string[] = business.gallery
    ? business.gallery
        .filter((img: string) => img && img.trim() !== "")
        .map(resolveMediaUrl)
        .slice(0, 10)
    : [];
  // Only real, owner-uploaded photos are shown. With none, the Photo Gallery section is hidden (no sample photos).
  const usingSampleGallery = false;
  const galleryImages: string[] = realGalleryImages;

  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const hasCoordinates = !!(
    business.gpsCoordinates?.lat && business.gpsCoordinates?.lng
  );
  const staticMapUrl =
    hasCoordinates && mapboxToken
      ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-s+2563eb(${business.gpsCoordinates.lng},${business.gpsCoordinates.lat})/${business.gpsCoordinates.lng},${business.gpsCoordinates.lat},14,0/500x260@2x?access_token=${mapboxToken}`
      : null;

  // Address: use whichever address data this listing has
  const displayAddress: string =
    business.registeredOfficeAddress ||
    business.fullAddress ||
    business.gpsCoordinates?.address ||
    [business.landmark, business.area || business.locality, business.city, business.state, business.pincode]
      .filter(Boolean)
      .join(", ") ||
    "";
  // Direction opens the site's own map; a listing without a GPS pin is placed there from its address.
  const directionsHref = `/nearby-map?id=${business._id || id}`;
    // Phone: avoid double "+91" and clean any leading zero before country code
  const rawContact = String(business.primaryContactNumber || "").trim();
  const displayPhone: string = rawContact
    ? /^\s*\+/.test(rawContact)
      ? rawContact.replace(/^\+91\s*0*/, "+91 ")
      : rawContact.startsWith("011")
        ? `+91 11 ${rawContact.slice(3).trim()}`
        : /^0[6-9]/.test(rawContact)
          ? `+91 ${rawContact.slice(1).trim()}`
          : `+91 ${rawContact}`
    : "";

  const cleanWaNumber = String(business.officialWhatsAppNumber || "").replace(/[^0-9]/g, "");
  const hasWhatsApp = !!(
    cleanWaNumber &&
    cleanWaNumber.length >= 10 &&
    !cleanWaNumber.startsWith("011") &&
    !cleanWaNumber.startsWith("11")
  );

  // About / Why choose us come straight from the business's own data (nothing is generated)
  const bizName: string = business.brandName || business.businessName || "This business";
  const aboutText: string =
    (business.description && stripUnbackedVerified(String(business.description).trim(), business.isVerified)) ||
    `${bizName} has not added a detailed description yet. Contact them directly for more information about their products and services.`;
  const whyChooseText: string = business.whyChooseUs ? String(business.whyChooseUs).trim() : "";
  // one point per line; a leading tick / bullet is removed (the card draws its own icon)
  const whyChoosePoints: string[] = dropUnbackedVerifiedPoints(
    whyChooseText
      .split("\n")
      .map((l) => l.replace(/^\s*[\u2713\u2714\u2022*-]+\s*/, "").trim())
      .filter(Boolean),
    business.isVerified
  );

  // Show only what the business registered for: services, products or both
  const offerType = String(business.businessType || "").toLowerCase();
  const hasProductData = Array.isArray(business.products) && business.products.length > 0;
  const hasServiceData = Array.isArray(business.services) && business.services.length > 0;
  // Empty "No Products / No Specializations" placeholders are not shown at all
  const showProducts = hasProductData && (offerType === "both" || offerType === "product" || !offerType);
  const showServices = hasServiceData && (offerType === "both" || offerType === "service" || !offerType);
  // Business model chosen at registration (B2B / B2C / D2C)
  const businessModels: string[] = (
    Array.isArray(business.targetMarket)
      ? business.targetMarket
      : business.targetMarket
      ? [business.targetMarket]
      : []
  )
    .map((m: any) => String(m).toUpperCase().trim())
    .filter(Boolean);

  // Contact details (phone, website, email, address). Shown in the sidebar, or up in the
  // banner area next to the photo for listings that use a cover photo.
  const reachUsBlock = (
    <>
                  <h3 className="text-lg font-bold text-[#0d1d3a] flex items-center gap-2 mb-6">
                    <HelpCircle size={20} className="text-[#2563eb]" /> Reach Us
                  </h3>

                  <div className="space-y-6">
                    {/* Contact Phone */}
                    {hasPhone && (
                    <div className="flex items-start gap-4 group/phone">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-[#2563eb] shrink-0 border border-blue-100">
                        <Phone size={18} />
                      </div>
                      <div className="flex-1 flex items-center justify-between gap-2 min-w-0">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Official Line
                          </p>
                          <p className="text-base font-semibold text-[#0d1d3a]">
                            {/* explicit gap after +91 so it stays visible at any font weight */}
                            {(() => {
                              const m = displayPhone.match(/^(\+91)\s*(.*)$/);
                              return m ? (
                                <>
                                  <span className="mr-2">{m[1]}</span>
                                  {m[2]}
                                </>
                              ) : (
                                displayPhone
                              );
                            })()}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(business.primaryContactNumber, "phone")
                          }
                          className="p-2 rounded-lg text-slate-400 hover:text-[#2563eb] hover:bg-blue-50 transition-all opacity-0 group-hover/phone:opacity-100 shrink-0 cursor-pointer"
                          title="Copy number"
                        >
                          {copiedField === "phone" ? (
                            <Check size={16} className="text-emerald-500" />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>
                      </div>
                    </div>
                    )}

                    {/* Website */}
                    {business.website && (
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-[#2563eb] shrink-0 border border-blue-100">
                          <Globe size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Website
                          </p>
                          <a
                            href={
                              business.website.startsWith("http")
                                ? business.website
                                : `https://${business.website}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-bold text-[#2563eb] hover:underline truncate block max-w-[200px]"
                          >
                            {business.website
                              .replace("https://", "")
                              .replace("http://", "")}
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Email */}
                    {business.officialEmailAddress && (
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-[#2563eb] shrink-0 border border-blue-100">
                          <Mail size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Official Email
                          </p>
                          <a
                            href={`mailto:${business.officialEmailAddress}`}
                            className="text-sm font-bold text-slate-800 hover:text-[#2563eb] transition-colors truncate block max-w-[200px]"
                          >
                            {business.officialEmailAddress}
                          </a>
                        </div>
                      </div>
                    )}
                    {/* Address */}
                    <div className="flex items-start gap-4 group/addr">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-[#2563eb] shrink-0 border border-blue-100">
                        <MapPin size={18} />
                      </div>
                      <div className="flex-1 flex items-start justify-between gap-2 min-w-0">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Registered Address
                          </p>
                          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                            {displayAddress || "Address not provided"}
                          </p>
                        </div>
                        {displayAddress && (
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(displayAddress, "address")
                            }
                            className="p-2 rounded-lg text-slate-400 hover:text-[#2563eb] hover:bg-blue-50 transition-all opacity-0 group-hover/addr:opacity-100 shrink-0 cursor-pointer"
                            title="Copy address"
                          >
                            {copiedField === "address" ? (
                              <Check size={16} className="text-emerald-500" />
                            ) : (
                              <Copy size={16} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

    </>
  );

  return (
    <div className="min-h-screen relative bg-[#f8fafc] text-[#0d1d3a]" style={{ fontFamily: "var(--font-poppins), Poppins, sans-serif" }}>
      <div className="relative z-[2] flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 pt-20 sm:pt-24">
          {/* Immersive Backdrop Container */}
          {/* Phone: banner on top, identity card sits below it (nothing hides the banner).
              Desktop: card floats over the bottom of the banner. */}
          <div className={bannerIsCoverPhoto ? "relative container mx-auto px-4 md:flex md:gap-6 md:items-stretch" : "relative w-full"}>
           <div
             className={`relative h-[230px] sm:h-[280px] md:h-[440px] overflow-hidden bg-slate-100 ${
               bannerIsCoverPhoto ? "w-full md:w-[60%] md:shrink-0 rounded-3xl border border-slate-200 shadow-sm" : "w-full"
             }`}
           >
            {bannerIsCoverPhoto ? (
              <Image
                src={bannerImageUrl}
                alt={business.brandName || business.businessName}
                fill
                sizes="(min-width: 768px) 60vw, 100vw"
                priority
                className="object-cover"
                onError={() => setBannerImageError(true)}
              />
            ) : (
              <MotionImage
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.8, ease: "easeOut" }}
                src={bannerImageUrl}
                alt={business.brandName || business.businessName}
                fill
                sizes="100vw"
                priority
                className="object-cover"
                onError={() => setBannerImageError(true)}
              />
            )}

            {/* Subtle Gradient Overlay (not on the contained cover-photo view) */}
            {!bannerIsCoverPhoto && (
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent z-[1]" />
            )}

            {/* Back Button */}
            <div className="absolute top-4 md:top-6 left-4 md:left-8 z-10">
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => router.back()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200 text-slate-800 hover:bg-[#2563eb] hover:text-white transition-all font-bold text-xs shadow-md cursor-pointer"
              >
                <ArrowLeft size={15} /> <span>Back</span>
              </motion.button>
            </div>
           </div>

            {/* Identity Card */}
            <div
              className={
                bannerIsCoverPhoto
                  ? "relative px-4 -mt-8 md:mt-0 md:px-0 md:absolute md:bottom-6 md:left-10 z-20"
                  : "container mx-auto px-4 relative -mt-8 md:mt-0 md:absolute md:bottom-6 md:left-0 md:right-0 z-20"
              }
            >
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full md:w-fit max-w-full md:max-w-xl p-4 md:p-6 rounded-2xl md:rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.25)] text-[#0d1d3a]"
              >
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  

                  {business.category || business.type ? (
                    <Link
                      href={`/main-category/${encodeURIComponent(
                        business.category || business.type
                      )}`}
                      className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] whitespace-nowrap transition-colors"
                    >
                      {business.category || business.type}
                    </Link>
                  ) : null}

                  {businessModels.map((m) => (
                    <span
                      key={m}
                      className="px-3 py-1 rounded-full bg-[#2563eb] text-white font-bold text-[11px] tracking-wider whitespace-nowrap shadow-sm"
                    >
                      {m}
                    </span>
                  ))}

                  {isOpenNow(business) ? (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[11px] whitespace-nowrap">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Currently Open
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-600 font-bold text-[11px] whitespace-nowrap">
                      Closed Now
                    </span>
                  )}

                  {business.approvalStatus === "approved" && (
                    // Opens the original certificate directly (the server generates it if it was never issued)
                    <a
                      href={`${process.env.NEXT_PUBLIC_API_URL}/business/${id}/certificate`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 font-bold text-[11px] hover:bg-amber-100 transition-colors whitespace-nowrap"
                    >
                      <FileText size={13} /> View Certificate
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <h1 className="text-2xl md:text-3xl font-semibold text-[#0d1d3a] tracking-tight leading-tight">
                    {business.brandName || business.businessName}
                  </h1>
                </div>
                <div className="flex flex-wrap items-center">
                  <BusinessRatingChip businessId={String(business._id || id)} />
                  <BusinessDistance
                    id={String(business._id || id)}
                    lat={business.gpsCoordinates?.lat ?? null}
                    lng={business.gpsCoordinates?.lng ?? null}
                    name={business.brandName || business.businessName}
                    address={[business.landmark || business.fullAddress || business.registeredOfficeAddress, business.city].filter(Boolean).join(", ")}
                  />
                </div>

              </motion.div>
            </div>

            {/* Reach Us: up here beside the photo */}
            {bannerIsCoverPhoto && (
              <div className="mt-4 md:mt-0 md:flex-1 md:min-w-0 md:h-[440px] md:overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-xs p-6 md:p-8">
                {reachUsBlock}
              </div>
            )}
          </div>

          {/* Main Content Area */}
          <div className="container mx-auto px-4 mt-8 relative z-20 pb-28 md:pb-20 max-w-[1440px]">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Details */}
              <div className="lg:col-span-2 space-y-8">
                {/* Action Bar */}
                <div className="grid grid-cols-2 md:flex md:flex-wrap gap-3">
                  <motion.a
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    href={hasPhone ? `tel:${business.primaryContactNumber}` : "#enquiry"}
                    className="group hidden md:flex items-center gap-3 pl-2.5 pr-6 py-2.5 rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/45 transition-all cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform">
                      <Phone size={19} className="fill-white/90" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[10px] font-semibold uppercase tracking-widest text-white/75">
                        {hasPhone ? "Talk to them" : "Ask a question"}
                      </span>
                      <span className="block text-sm font-bold uppercase tracking-wide">
                        {hasPhone ? "Call Now" : "Send Enquiry"}
                      </span>
                    </span>
                  </motion.a>

                  {hasWhatsApp && (
                    <motion.a
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      href={`https://wa.me/${
                        business.officialWhatsAppNumber ||
                        business.primaryContactNumber
                      }`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group hidden md:flex items-center gap-3 pl-2.5 pr-6 py-2.5 rounded-2xl bg-white border border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/60 shadow-xs hover:shadow-md transition-all cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#25D366] flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/30 group-hover:scale-105 transition-transform">
                        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
                          <path d="M19.05 4.91A9.82 9.82 0 0 0 12.03 2C6.6 2 2.18 6.42 2.18 11.85c0 1.74.45 3.43 1.31 4.93L2.1 22l5.35-1.4a9.84 9.84 0 0 0 4.58 1.17h.01c5.43 0 9.85-4.42 9.85-9.85a9.8 9.8 0 0 0-2.84-6.99zM12.04 20.1h-.01a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.1.81.83-3.02-.2-.31a8.2 8.2 0 0 1-1.26-4.4c0-4.54 3.69-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.41a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.25 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29z" />
                        </svg>
                      </span>
                      <span className="leading-tight">
                        <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">Chat on</span>
                        <span className="block text-sm font-bold uppercase tracking-wide text-emerald-700">WhatsApp</span>
                      </span>
                    </motion.a>
                  )}

                  <MotionLink
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    href={directionsHref}
                    className="group flex items-center gap-3 pl-2.5 pr-6 py-2.5 rounded-2xl bg-white border border-blue-200 hover:border-blue-400 hover:bg-blue-50/60 shadow-xs hover:shadow-md transition-all cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 group-hover:bg-[#2563eb] transition-colors">
                      <Navigation size={18} className="text-[#2563eb] group-hover:text-white transition-colors" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">Get</span>
                      <span className="block text-sm font-bold uppercase tracking-wide text-[#2563eb]">Direction</span>
                    </span>
                  </MotionLink>

                  <motion.button
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleShare}
                    className="group flex items-center gap-3 pl-2.5 pr-6 py-2.5 rounded-2xl bg-white border border-slate-200 hover:border-slate-400 hover:bg-slate-50 shadow-xs hover:shadow-md transition-all cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-slate-800 transition-colors">
                      <Share2 size={18} className="text-slate-600 group-hover:text-white transition-colors" />
                    </span>
                    <span className="leading-tight text-left">
                      <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">Tell others</span>
                      <span className="block text-sm font-bold uppercase tracking-wide text-slate-700">Share</span>
                    </span>
                  </motion.button>
                </div>

                {/* About Business Section */}
                <motion.section
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-6 w-1.5 rounded-full bg-[#2563eb]" />
                    <h3 className="text-lg md:text-xl font-bold uppercase tracking-wider text-[#0d1d3a]">
                      About Business
                    </h3>
                  </div>

                  <p
                    className="text-[17px] md:text-lg leading-8 text-slate-600 font-normal whitespace-pre-line"
                    style={{ fontFamily: "var(--font-poppins), Poppins, sans-serif" }}
                  >
                    {aboutText}
                  </p>
                </motion.section>

                {/* Why Choose Us (written by the business) */}
                {whyChooseText && (
                  <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-6 w-1.5 rounded-full bg-[#2563eb]" />
                      <h3 className="text-lg md:text-xl font-bold uppercase tracking-wider text-[#0d1d3a]">
                        Why Choose {bizName}
                      </h3>
                    </div>
                    {whyChoosePoints.length > 1 ? (
                      <ul
                        className="grid sm:grid-cols-2 gap-3"
                        style={{ fontFamily: "var(--font-poppins), Poppins, sans-serif" }}
                      >
                        {whyChoosePoints.map((p, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 px-4 py-3.5 text-[15px] leading-6 font-medium text-slate-700"
                          >
                            <BadgeCheck size={20} className="mt-0.5 shrink-0 fill-emerald-500 text-white" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p
                        className="text-[17px] md:text-lg leading-8 text-slate-600 whitespace-pre-line"
                        style={{ fontFamily: "var(--font-poppins), Poppins, sans-serif" }}
                      >
                        {whyChooseText}
                      </p>
                    )}
                  </motion.section>
                )}

                {/* Logistics Services (only for businesses with a submitted logistics profile) */}
                {logisticsProfile && (
                  <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-6 w-1.5 rounded-full bg-[#2563eb]" />
                      <h3 className="text-lg md:text-xl font-bold uppercase tracking-wider text-[#0d1d3a] flex items-center gap-2">
                        <Truck size={20} className="text-[#2563eb]" /> Logistics Services
                      </h3>
                    </div>
                    <LogisticsProfileDetails data={logisticsProfile} />
                  </motion.section>
                )}

                {/* Visual Intelligence / Gallery (only when the owner has uploaded real photos) */}
                {galleryImages.length > 0 && (
                <motion.section
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-6 w-1.5 rounded-full bg-[#2563eb]" />
                    <h3 className="text-lg md:text-xl font-bold uppercase tracking-wider text-[#0d1d3a]">
                      Photo Gallery
                    </h3>
                  </div>

                  {galleryImages.length > 0 ? (
                    <>
                    <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[120px] md:auto-rows-[100px] gap-2.5">
                      {galleryImages.map((img: string, i: number) => {
                        const total = Math.min(galleryImages.length, 10);
                        const [cs, cw, rs, rh] = COLLAGE_LAYOUTS[total]?.[i] || [1, 1, 1, 1];
                        // phones: first photo wide; if the remaining count is odd the last one is wide too
                        const mobileCls =
                          i === 0 || (i === total - 1 && (total - 1) % 2 === 1)
                            ? "col-span-2 row-span-2"
                            : "col-span-1 row-span-1";
                        return (
                          <motion.button
                            type="button"
                            key={i}
                            whileHover={{ scale: 1.015 }}
                            onClick={() => setLightboxIndex(i)}
                            aria-label={`Open photo ${i + 1}`}
                            className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs group cursor-zoom-in ${mobileCls} ${COL_START[cs]} ${COL_SPAN[cw]} ${ROW_START[rs]} ${ROW_SPAN[rh]}`}
                          >
                            <Image
                              src={img}
                              alt={`Gallery ${i + 1}`}
                              fill
                              sizes="(max-width: 768px) 50vw, 25vw"
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/assets/default-cover.webp";
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          </motion.button>
                        );
                      })}
                    </div>
                    {usingSampleGallery && (
                      <p className="mt-3 text-center text-[11px] font-semibold text-slate-400">
                        Sample photos &middot; the owner can upload up to 10 real photos after logging in
                      </p>
                    )}
                    </>
                  ) : (
                    <div className="w-full p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center">
                      <p className="text-slate-500 font-bold text-sm">No Photos Added Yet</p>
                      <p className="text-slate-400 text-xs mt-1">The owner can add up to 10 photos after logging in.</p>
                    </div>
                  )}
                </motion.section>
                )}

                {/* Featured Products (only when the business sells products) */}
                {showProducts && (
                <motion.section
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-6 w-1.5 rounded-full bg-[#2563eb]" />
                    <h3 className="text-lg md:text-xl font-bold uppercase tracking-wider text-[#0d1d3a]">
                      Featured Products
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {business.products && business.products.length > 0 ? (
                      business.products.map((product: any, i: number) => (
                        <div
                          key={i}
                          className="p-4 rounded-2xl bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 transition-all flex gap-3.5 items-start"
                        >
                          {product.image ? (
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-white">
                              <Image
                                src={resolveMediaUrl(product.image)}
                                alt={product.name || `Product ${i + 1}`}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center text-[#2563eb] shrink-0">
                              <ShoppingBag size={22} />
                            </div>
                          )}

                          <div className="min-w-0">
                            <h4 className="text-[#0d1d3a] font-bold text-sm truncate">
                              {product.name || `Product ${i + 1}`}
                            </h4>
                            {product.price && (
                              <p className="text-[#2563eb] font-bold text-sm my-0.5">
                                ₹{product.price}
                              </p>
                            )}
                            <p className="text-slate-500 text-xs line-clamp-2">
                              {product.description || "No description provided."}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center">
                        <p className="text-slate-500 font-bold text-sm">
                          No Products Added
                        </p>
                        <p className="text-slate-400 text-xs mt-1">
                          Verified Owner can showcase products from the Command Center.
                        </p>
                      </div>
                    )}
                  </div>
                </motion.section>

                )}

                {/* Core Specializations (only when the business offers services) */}
                {showServices && (
                <motion.section
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-6 w-1.5 rounded-full bg-[#2563eb]" />
                    <h3 className="text-lg md:text-xl font-bold uppercase tracking-wider text-[#0d1d3a]">
                      Core Specializations
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {business.services && business.services.length > 0 ? (
                      business.services.map((service: any, i: number) => (
                        <div
                          key={i}
                          className="p-5 rounded-2xl bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 transition-all group"
                        >
                          {typeof service !== "string" && service.image ? (
                            <div className="relative w-full h-36 rounded-xl overflow-hidden mb-3 border border-slate-200 bg-white">
                              <Image
                                src={resolveMediaUrl(service.image)}
                                alt={service.name || `Service ${i + 1}`}
                                fill
                                sizes="(max-width: 768px) 100vw, 40vw"
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-[#2563eb] mb-3">
                              <Layers size={20} />
                            </div>
                          )}
                          <h4 className="text-[#0d1d3a] font-bold text-base mb-1">
                            {typeof service === "string"
                              ? service
                              : service.name || `Service ${i + 1}`}
                          </h4>
                          {typeof service !== "string" && service.price ? (
                            <p className="text-[#2563eb] font-bold text-sm mb-1">Starts at ₹{service.price}</p>
                          ) : null}
                          <p className="text-slate-600 text-xs leading-relaxed">
                            {typeof service === "string"
                              ? `Offered by ${
                                  business.brandName ||
                                  business.businessName ||
                                  "this business"
                                }.`
                              : service.description ||
                                `Offered by ${
                                  business.brandName ||
                                  business.businessName ||
                                  "this business"
                                }.`}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center">
                        <p className="text-slate-500 font-bold text-sm">
                          No Core Specializations Added
                        </p>
                        <p className="text-slate-400 text-xs mt-1">
                          Verified Owner can update services from the Command Center.
                        </p>
                      </div>
                    )}
                  </div>
                </motion.section>
                )}


                {/* Ratings & reviews */}
                <BusinessReviews
                  businessId={String(business._id || id)}
                  businessName={business.brandName || business.businessName}
                />
              </div>

              {/* Right Column: Sidebar */}
              <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
                {/* Reach Us Card */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden p-6 md:p-8"
                >
                  {!bannerIsCoverPhoto && reachUsBlock}

                  {/* Operational Cycles */}
                  <div className={`space-y-3 ${bannerIsCoverPhoto ? "" : "pt-6 border-t border-slate-100 mt-6"}`}>
                    <div className="flex items-center gap-2 mb-3">
                      <Clock size={16} className="text-[#2563eb]" />
                      <p className="text-xs font-bold text-[#0d1d3a] uppercase tracking-wider">
                        Operational Timings
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      {[
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                        "Saturday",
                        "Sunday",
                      ].map((day) => {
                        const schedule =
                          business.businessHours?.[day.toLowerCase()];
                        const isOff = !schedule || !schedule.isOpen;
                        return (
                          <div
                            key={day}
                            className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-slate-50 transition-colors text-xs"
                          >
                            <span className="font-bold text-slate-600">
                              {day.substring(0, 3)}
                            </span>
                            {isOff ? (
                              <span className="text-[10px] font-bold text-red-600 px-2 py-0.5 rounded-md bg-red-50 border border-red-200">
                                Closed
                              </span>
                            ) : !schedule.slots || schedule.slots.length === 0 ? (
                              <span className="text-[10px] font-bold text-slate-500 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200">
                                Hours not provided
                              </span>
                            ) : (
                              <div className="flex flex-col gap-1 items-end">
                                {schedule.slots &&
                                  schedule.slots.map(
                                    (slot: any, idx: number) => {
                                      const is24h =
                                        slot.open === "00:00" &&
                                        (slot.close === "23:59" || slot.close === "00:00");
                                      if (is24h) {
                                        return (
                                          <span
                                            key={idx}
                                            className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200"
                                          >
                                            Open 24 hours
                                          </span>
                                        );
                                      }
                                      // Plain string formatting (not Date + toLocaleTimeString):
                                      // that API's output depends on the runtime's default locale,
                                      // which differs between the server and the browser and was
                                      // causing a hydration mismatch (server "09:00" vs client "9:00 AM").
                                      const openFmt = format12Hour(slot.open);
                                      const closeFmt = format12Hour(slot.close);
                                      return (
                                        <span
                                          key={idx}
                                          className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200"
                                        >
                                          {openFmt} - {closeFmt}
                                        </span>
                                      );
                                    }
                                  )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {business.timingsEstimated && (
                      <p className="mt-3 px-2 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg py-1.5">
                        Estimated timings, not confirmed by the business yet.
                      </p>
                    )}
                  </div>
                </motion.div>

                {/* Enquiry form (under the timings): enquiries appear in the business dashboard */}
                <BusinessEnquiryForm
                  businessId={String(business._id || id)}
                  businessName={business.brandName || business.businessName}
                  items={[
                    ...(Array.isArray(business.products) ? business.products : []),
                    ...(Array.isArray(business.services) ? business.services : []),
                  ]
                    .map((x: any) => (typeof x === "string" ? x : x?.name))
                    .filter(Boolean)}
                />

        {/* Owner Manage Card / Claim Portal (under the enquiry form) */}
        {isOwner ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-3xl bg-blue-50/70 border border-blue-200 text-center"
          >
            <Edit3 size={32} className="text-[#2563eb] mx-auto mb-3" />
            <h4 className="text-base font-bold text-[#0d1d3a] mb-1">
              This Is Your Business
            </h4>
            <p className="text-xs text-slate-600 mb-4 px-2 leading-relaxed">
              Keep your listing sharp — update details, hours, gallery and more.
            </p>
            <Link
              href="/profile"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#2563eb] text-white hover:bg-[#1d4ed8] rounded-xl h-12 font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer"
            >
              <Edit3 size={15} /> Edit Profile
            </Link>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-3xl bg-white border border-slate-200 text-center shadow-xs"
          >
            <ShieldCheck size={32} className="text-[#2563eb] mx-auto mb-3" />
            <h4 className="text-base font-bold text-[#0d1d3a] mb-1">
              Own This Business?
            </h4>
            <p className="text-xs text-slate-500 mb-4 px-2 leading-relaxed">
              Claim this listing to update services, view customer leads, and manage reviews.
            </p>
            <Button
              onClick={() => setIsClaimModalOpen(true)}
              className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl h-12 font-bold text-xs uppercase tracking-wider shadow-sm cursor-pointer"
            >
              Claim Listing
            </Button>
          </motion.div>
        )}

                {/* Map Preview Card */}
                {hasCoordinates && (
                  <MotionLink
                    href={`/nearby-map?id=${business._id || id}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    whileHover={{ scale: 1.01 }}
                    className="relative block rounded-3xl overflow-hidden border border-slate-200 shadow-xs group bg-white"
                  >
                    <MapPreview
                      lat={Number(business.gpsCoordinates.lat)}
                      lng={Number(business.gpsCoordinates.lng)}
                      fallbackSrc={staticMapUrl}
                      className="w-full h-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 flex items-center justify-between text-white">
                      <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-xs">
                        <Navigation size={14} className="text-cyan-400" /> Get Directions
                      </div>
                      <ExternalLink size={14} className="text-white/80" />
                    </div>
                  </MotionLink>
                )}

              </div>
            </div>

            {/* Similar businesses: full width, 4 in a row */}
            <div className="mt-10">
              <SimilarBusinesses
                currentId={String(business._id || id)}
                category={business.businessCategory}
                city={business.city}
              />
            </div>

            {/* Specializations / Menu Section */}
            <div className="mt-8">
              <RestaurantMenu
                partnerId={id}
                businessName={business.brandName || business.businessName}
                isLight={true}
              />
            </div>

          </div>
        </main>

        <Footer />

        {/* Sticky Mobile CTA Bar */}
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-xl border-t border-slate-200 shadow-lg flex items-center gap-3">
          <a
            href={hasPhone ? `tel:${business.primaryContactNumber}` : "#enquiry"}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#2563eb] text-white font-bold text-xs uppercase tracking-wider active:scale-95 transition-transform"
          >
            <Phone size={15} /> {hasPhone ? "Call" : "Send Enquiry"}
          </a>
          {hasWhatsApp && (
            <a
              href={`https://wa.me/${
                cleanWaNumber.startsWith("91") ? cleanWaNumber : "91" + cleanWaNumber
              }`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider active:scale-95 transition-transform"
            >
              <MessageCircle size={15} /> WhatsApp
            </a>
          )}
        </div>

        {/* Claim Business Modal */}
        {isClaimModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-[#0d1d3a]/40 backdrop-blur-sm"
              onClick={() => setIsClaimModalOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="claim-business-title"
              className="relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200 shadow-[0_30px_80px_-20px_rgba(13,29,58,0.45)] text-[#0d1d3a]"
            >
              <div className="px-5 sm:px-7 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-white flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#2563eb] flex items-center justify-center shrink-0 shadow-[0_6px_14px_-4px_rgba(37,99,235,0.55)]">
                    <ShieldCheck size={20} className="text-white" />
                  </div>
                  <div>
                    <h3
                      id="claim-business-title"
                      className="text-xl font-bold tracking-tight leading-tight"
                    >
                      Claim{" "}
                      <span className="font-serif italic font-normal text-[#2563eb]">
                        Business
                      </span>
                    </h3>
                    <p className="text-[13px] text-slate-500 font-medium mt-1">
                      Provide your details and ownership proof for verification.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsClaimModalOpen(false)}
                  aria-label="Close"
                  className="p-2 rounded-xl text-slate-400 hover:text-[#0d1d3a] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmitClaim} className="p-5 sm:p-7 space-y-4">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 block mb-2 ml-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={claimForm.fullName}
                    onChange={(e) =>
                      setClaimForm({ ...claimForm, fullName: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border bg-slate-50/80 border-slate-200 text-sm font-medium text-[#0d1d3a] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    placeholder="Enter your full name"
                    autoComplete="name"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 block mb-2 ml-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      inputMode="tel"
                      value={claimForm.phoneNumber}
                      onChange={(e) =>
                        setClaimForm({
                          ...claimForm,
                          phoneNumber: e.target.value,
                        })
                      }
                      className="w-full h-12 px-4 rounded-xl border bg-slate-50/80 border-slate-200 text-sm font-medium text-[#0d1d3a] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                      placeholder="Phone"
                      autoComplete="tel"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 block mb-2 ml-1">
                      Email ID
                    </label>
                    <input
                      type="email"
                      required
                      value={claimForm.email}
                      onChange={(e) =>
                        setClaimForm({ ...claimForm, email: e.target.value })
                      }
                      className="w-full h-12 px-4 rounded-xl border bg-slate-50/80 border-slate-200 text-sm font-medium text-[#0d1d3a] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                      placeholder="Email"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 block mb-2 ml-1">
                    Owner Proof (PDF/Image)
                  </label>
                  <input
                    type="file"
                    required
                    accept="image/*,application/pdf"
                    onChange={(e) =>
                      setClaimForm({
                        ...claimForm,
                        ownerProof: e.target.files?.[0] || null,
                      })
                    }
                    className="w-full p-3 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/80 text-sm text-slate-500 cursor-pointer hover:border-blue-300 transition-colors file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#2563eb] file:text-white hover:file:bg-[#1d4ed8] file:cursor-pointer"
                  />
                </div>

                <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setIsClaimModalOpen(false)}
                    className="flex-1 h-12 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={claimLoading}
                    className="flex-1 h-12 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-60 disabled:translate-y-0 cursor-pointer"
                  >
                    {claimLoading ? (
                      <Loader2 className="animate-spin" size={18} />
                    ) : (
                      "Submit Claim"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Gallery Lightbox */}
        {lightboxIndex !== null && galleryImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-4 md:top-8 md:right-8 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10 cursor-pointer"
            >
              <X size={22} />
            </button>
            {galleryImages.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + galleryImages.length) %
                      galleryImages.length
                  );
                }}
                className="absolute left-2 md:left-6 p-2.5 md:p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10 cursor-pointer"
              >
                <ChevronLeft size={24} />
              </button>
            )}
            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
            >
              <Image
                src={galleryImages[lightboxIndex]}
                alt={`Gallery ${lightboxIndex + 1}`}
                fill
                sizes="100vw"
                className="object-contain bg-slate-950"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "/assets/icon-square-512.png";
                }}
              />
            </motion.div>
            {galleryImages.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex + 1) % galleryImages.length
                  );
                }}
                className="absolute right-2 md:right-6 p-2.5 md:p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10 cursor-pointer"
              >
                <ChevronRight size={24} />
              </button>
            )}
            <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/60 text-[11px] font-bold uppercase tracking-widest">
              {lightboxIndex + 1} / {galleryImages.length}
            </span>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// Collage layouts for 1-10 photos on a 4-column grid. Every layout tiles the grid exactly (no gaps).
// Each entry: [colStart, colSpan, rowStart, rowSpan]
const COL_START: Record<number, string> = { 1: "md:col-start-1", 2: "md:col-start-2", 3: "md:col-start-3", 4: "md:col-start-4" };
const COL_SPAN: Record<number, string> = { 1: "md:col-span-1", 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4" };
const ROW_START: Record<number, string> = { 1: "md:row-start-1", 2: "md:row-start-2", 3: "md:row-start-3", 4: "md:row-start-4", 5: "md:row-start-5" };
const ROW_SPAN: Record<number, string> = { 1: "md:row-span-1", 2: "md:row-span-2", 3: "md:row-span-3", 4: "md:row-span-4", 5: "md:row-span-5" };

const COLLAGE_LAYOUTS: Record<number, [number, number, number, number][]> = {
  1: [[1, 4, 1, 4]],
  2: [[1, 2, 1, 4], [3, 2, 1, 4]],
  3: [[1, 2, 1, 4], [3, 2, 1, 2], [3, 2, 3, 2]],
  4: [[1, 2, 1, 4], [3, 1, 1, 2], [4, 1, 1, 2], [3, 2, 3, 2]],
  5: [[1, 2, 1, 4], [3, 1, 1, 2], [4, 1, 1, 2], [3, 1, 3, 2], [4, 1, 3, 2]],
  6: [[1, 2, 1, 2], [3, 1, 1, 2], [4, 1, 1, 2], [1, 1, 3, 2], [2, 2, 3, 2], [4, 1, 3, 2]],
  7: [[1, 2, 1, 2], [3, 1, 1, 1], [4, 1, 1, 1], [3, 2, 2, 1], [1, 1, 3, 2], [2, 2, 3, 2], [4, 1, 3, 2]],
  8: [[1, 2, 1, 2], [3, 1, 1, 1], [4, 1, 1, 1], [3, 2, 2, 1], [1, 1, 3, 1], [2, 1, 3, 1], [1, 2, 4, 1], [3, 2, 3, 2]],
  9: [[1, 2, 1, 2], [3, 1, 1, 1], [4, 1, 1, 1], [3, 1, 2, 1], [4, 1, 2, 1], [1, 1, 3, 2], [2, 1, 3, 1], [3, 2, 3, 1], [2, 3, 4, 1]],
  10: [[1, 2, 1, 3], [3, 1, 1, 2], [4, 1, 1, 1], [4, 1, 2, 1], [3, 2, 3, 1], [1, 1, 4, 2], [2, 1, 4, 1], [2, 1, 5, 1], [3, 2, 4, 1], [3, 2, 5, 1]],
};

export default function BusinessDetailClient({ initialBusiness }: { initialBusiness?: any }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center text-[#0d1d3a]">
          <Loader2 size={40} className="text-[#2563eb] animate-spin" />
        </div>
      }
    >
      <BusinessDetail initialBusiness={initialBusiness} />
    </Suspense>
  );
}