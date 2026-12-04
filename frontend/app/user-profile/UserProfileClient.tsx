"use client";

import { useState, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    User, Mail, Phone, ShieldCheck, Camera, Save, Loader2, CheckCircle2, AlertCircle, Edit2,
    ShoppingBag, Calendar, Package, Clock, Star, X, Utensils,
    ChevronDown, Navigation, MessageSquare, Heart, Lock, Sparkles, BadgeCheck, RefreshCw, Circle
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";

const FOOD_API = process.env.NEXT_PUBLIC_FOOD_API_URL || "";

const STATUS_COLORS: Record<string, string> = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Accepted: "bg-blue-50 text-blue-700 border-blue-200",
    Preparing: "bg-orange-50 text-orange-700 border-orange-200",
    Ready: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Cancelled: "bg-red-50 text-red-600 border-red-200",
    Confirmed: "bg-blue-50 text-blue-700 border-blue-200",
};

const BOOKING_STATUS_COLORS: Record<string, string> = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Cancelled: "bg-red-50 text-red-600 border-red-200",
    Completed: "bg-slate-100 text-slate-600 border-slate-200",
};

const CARD = "rounded-3xl border border-slate-200/80 bg-white/90 backdrop-blur-sm shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)]";
const ICON_CHIP = "rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center shrink-0 shadow-[0_4px_10px_-2px_rgba(37,99,235,0.25),inset_0_1px_0_rgba(255,255,255,0.9)]";
const INPUT = "w-full h-12 rounded-xl bg-slate-50/80 border border-slate-200 text-[#0d1d3a] text-sm font-medium placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100";

type SidebarTab = "profile" | "orders" | "bookings";
const CountdownBadge = ({ order, prepTime }: { order: any, prepTime: number }) => {
    const calculateRemaining = () => {
        const baseTime = order?.preparingAt || order?.acceptedAt;
        if (!baseTime) return { mins: prepTime, secs: 0 };
        const targetTime = new Date(baseTime).getTime() + (prepTime * 60000);
        const now = new Date().getTime();
        const diff = targetTime - now;

        if (diff <= 0) return { mins: 0, secs: 0 };

        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        return { mins, secs };
    };

    const [{ mins, secs }, setTime] = useState(calculateRemaining());

    useEffect(() => {
        const interval = setInterval(() => {
            setTime(calculateRemaining());
        }, 1000); // Update every second
        return () => clearInterval(interval);
    }, [order?.preparingAt, order?.acceptedAt, prepTime]);

    const isDone = mins === 0 && secs === 0;

    return (
        <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border animate-pulse ${isDone ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
            {isDone ? "Ready soon!" : `Ready in: ${mins}:${secs.toString().padStart(2, '0')}`}
        </span>
    );
};

const PickupCountdownBadge = ({ readyAt }: { readyAt: string }) => {
    const calculateRemaining = () => {
        if (!readyAt) return { mins: 3, secs: 0 };
        const targetTime = new Date(readyAt).getTime() + (3 * 60000);
        const now = new Date().getTime();
        const diff = targetTime - now;

        if (diff <= 0) return { mins: 0, secs: 0 };

        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        return { mins, secs };
    };

    const [{ mins, secs }, setTime] = useState(calculateRemaining());

    useEffect(() => {
        const interval = setInterval(() => {
            setTime(calculateRemaining());
        }, 1000);
        return () => clearInterval(interval);
    }, [readyAt]);

    const isDone = mins === 0 && secs === 0;

    return (
        <span className={`text-[9px] font-black uppercase tracking-wider px-3 py-1 rounded-full border transition-all ${isDone ? 'bg-red-50 text-red-600 border-red-200 animate-pulse' : 'bg-blue-50 text-[#2563eb] border-blue-200'}`}>
            {isDone ? "OVERDUE" : `COLLECT IN: ${mins}:${secs.toString().padStart(2, '0')}`}
        </span>
    );
};

const ReviewModal = ({ order, isOpen, onClose, onSubmit }: any) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            await onSubmit({ rating, comment, orderId: order.id, partnerId: order.partnerId });
            setRating(5);
            setComment("");
            onClose();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0d1d3a]/40 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 30 }}
                    className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-[0_30px_80px_-20px_rgba(13,29,58,0.45)]"
                >
                    <div className="p-5 sm:p-6 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-blue-50/80 to-white">
                        <h3 className="text-lg font-black text-[#0d1d3a] tracking-tight">
                            Rate your <span className="font-serif italic font-normal text-[#2563eb]">Experience</span>
                        </h3>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors" aria-label="Close"><X size={20} className="text-slate-400" /></button>
                    </div>
                    <div className="p-5 sm:p-6 space-y-6">
                        <div className="text-center space-y-3">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{order.storeName || 'Restaurant'}</p>
                            <div className="flex justify-center gap-1.5 sm:gap-2">
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setRating(s)}
                                        className="p-1 transition-transform hover:scale-110 active:scale-95"
                                        aria-label={`${s} star`}
                                    >
                                        <Star
                                            size={32}
                                            className={`${s <= rating ? 'text-amber-400 fill-amber-400 drop-shadow-[0_3px_6px_rgba(251,191,36,0.45)]' : 'text-slate-200'} transition-colors`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Share your feedback here..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-[#0d1d3a] text-sm focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none h-32 resize-none transition-all"
                        />
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full py-3.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-2xl font-bold tracking-wide shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
                        >
                            {submitting ? <Loader2 className="animate-spin" size={20} /> : "Submit Review"}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

const PageBackground = () => (
    <>
        <div className="absolute -top-10 sm:-top-12 -right-10 sm:-right-14 w-44 sm:w-60 lg:w-72 h-44 sm:h-60 lg:h-72 rounded-full bg-[#cadbec]/70 pointer-events-none z-0" />
        <div className="absolute top-[30%] -left-16 sm:-left-24 w-52 sm:w-72 lg:w-80 h-52 sm:h-72 lg:h-80 rounded-full bg-[#d2e2f0]/60 pointer-events-none z-0" />
        <div className="absolute top-[36%] -left-6 sm:-left-10 w-28 sm:w-36 h-28 sm:h-36 rounded-full border-[8px] sm:border-[12px] border-[#c0d5e8]/45 pointer-events-none z-0" />
        <div className="absolute top-[62%] -right-16 sm:-right-24 w-48 sm:w-64 lg:w-72 h-48 sm:h-64 lg:h-72 rounded-full bg-[#d6e5f3]/60 pointer-events-none z-0" />
    </>
);

const EmptyState = ({ icon: Icon, title, text }: { icon: any; title: string; text: string }) => (
    <div className="flex flex-col items-center justify-center py-14 sm:py-16 gap-4 text-center">
        <div className={`w-20 h-20 ${ICON_CHIP} rounded-3xl`}>
            <Icon size={32} className="text-[#2563eb]" />
        </div>
        <div>
            <p className="text-[#0d1d3a] font-black text-lg tracking-tight">{title}</p>
            <p className="text-slate-500 text-[13px] mt-1.5 font-medium">{text}</p>
        </div>
    </div>
);

const LoadingState = ({ text }: { text: string }) => (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
        <Loader2 className="w-8 h-8 text-[#2563eb] animate-spin" />
        <p className="text-slate-500 text-sm font-medium">{text}</p>
    </div>
);

function UserProfileContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const tabParam = searchParams.get("tab") as SidebarTab;

    // States
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [reviewOrder, setReviewOrder] = useState<any>(null);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [bookingsLoading, setBookingsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [avatarFile, setAvatarFile] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<SidebarTab>(() => {
        if (tabParam && ["profile", "orders", "bookings"].includes(tabParam)) {
            return tabParam;
        }
        return "profile";
    });

    // Handle tab change from URL later if needed
    useEffect(() => {
        if (tabParam && ["profile", "orders", "bookings"].includes(tabParam) && tabParam !== activeTab) {
            setActiveTab(tabParam);
        }
    }, [tabParam]);

    // Orders
    const [orders, setOrders] = useState<any[]>([]);
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

    // Bookings
    const [bookings, setBookings] = useState<any[]>([]);
    const [orderSubTab, setOrderSubTab] = useState<'Takeaway' | 'Dine-in'>('Takeaway');

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        gender: ""
    });

    const displayedOrders = orders.filter(o => {
        if (orderSubTab === 'Takeaway') return !o.orderType || o.orderType === 'Takeaway';
        if (orderSubTab === 'Dine-in') return o.orderType === 'Dine-in';
        return false;
    });

    useEffect(() => {
        fetchUserData();
    }, []);

    useEffect(() => {
        if (user && activeTab === "orders" && orders.length === 0) {
            fetchOrders();
        }
        if (user && activeTab === "bookings" && bookings.length === 0) {
            fetchBookings();
        }
    }, [activeTab, user]);

    const fetchUserData = async () => {
        try {
            // Try user session first
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                const userData = data.data;
                const cleanPhone = userData.phone && userData.phone.startsWith("PENDING_") ? "" : userData.phone;
                setUser(userData);
                setFormData({ name: userData.name, email: userData.email, phone: cleanPhone || "", gender: userData.gender || "" });
                setLoading(false);
                return;
            }

            // Try business session
            const bRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/me`, {
                credentials: 'include'
            });
            const bData = await bRes.json();
            if (bData.success) {
                const bUser = bData.data;
                setUser({
                    _id: bUser._id,
                    name: bUser.brandName || bUser.businessName,
                    email: bUser.officialEmailAddress,
                    phone: bUser.primaryContactNumber,
                    profileType: "Business"
                });
                setFormData({
                    name: bUser.brandName || bUser.businessName,
                    email: bUser.officialEmailAddress,
                    phone: bUser.primaryContactNumber || "",
                    gender: ""
                });
                setLoading(false);
                return;
            }

            // No session found
            router.push("/login");
        } catch (err) {
            setError("Failed to fetch profile.");
        } finally {
            setLoading(false);
        }
    };

    const fetchOrders = async () => {
        if (!user?._id) return;
        setOrdersLoading(true);
        try {
            const res = await fetch(`${FOOD_API}/orders/user/${user._id}`);
            if (res.ok) {
                const data = await res.json();
                setOrders(Array.isArray(data) ? data : []);
            }
        } catch (err) {

        } finally {
            setOrdersLoading(false);
        }
    };

    const fetchBookings = async () => {
        if (!user?._id) return;
        setBookingsLoading(true);
        try {
            const res = await fetch(`${FOOD_API}/dineout/reservations/user/${user._id}`);
            if (res.ok) {
                const data = await res.json();
                setBookings(Array.isArray(data.data) ? data.data : []);
            }
        } catch (err) {

        } finally {
            setBookingsLoading(false);
        }
    };

    const [phoneError, setPhoneError] = useState<string | null>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === "phone") {
            const digits = value.replace(/\D/g, "").slice(0, 10);
            setFormData(prev => ({ ...prev, [name]: digits }));
            if (digits.length > 0 && digits.length < 10) {
                setPhoneError("Please enter a valid 10-digit phone number");
            } else {
                setPhoneError(null);
            }
            return;
        }
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleReviewSubmit = async (reviewData: any) => {
        try {
            const res = await fetch(`${FOOD_API}/reviews/public`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-partner-id": reviewData.partnerId
                },
                body: JSON.stringify({
                    ...reviewData,
                    customer: user.name || "Customer"
                })
            });
            if (res.ok) {
                toast.success("Thank you for your review!");
                // Update local orders state to mark this order as reviewed
                setOrders(prev => prev.map(o =>
                    o.id === reviewData.orderId ? { ...o, isReviewed: true } : o
                ));
            } else {
                toast.error("Failed to submit review.");
            }
        } catch (err) {

            toast.error("Something went wrong.");
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.phone && formData.phone.length !== 10) {
            setPhoneError("Please enter a 10-digit phone number");
            return;
        }

        setSaving(true);
        setError(null);

        try {
            const { gender, ...rest } = formData;
            // gender is optional; an empty value would fail the server's enum, so only send it when chosen
            const body = { ...rest, ...(gender ? { gender } : {}), avatar: avatarFile || user.avatar };
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/update-me`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: 'include',
                body: JSON.stringify(body)
            });
            const data = await res.json();
            if (data.success) {
                const updatedUser = data.data;
                const cleanPhone = updatedUser.phone && updatedUser.phone.startsWith("PENDING_") ? "" : updatedUser.phone;
                setUser(updatedUser);
                setFormData(prev => ({ ...prev, phone: cleanPhone || "" }));
                setIsEditing(false);
                toast.success("Profile updated successfully!");
            } else {
                setError(data.error || "Update failed.");
                toast.error(data.error || "Update failed.");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
            toast.error("Something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { toast.error("Image size should be less than 2MB"); return; }
            const reader = new FileReader();
            reader.onloadend = () => { setAvatarFile(reader.result as string); setIsEditing(true); };
            reader.readAsDataURL(file);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-[#2563eb] animate-spin" />
            </div>
        );
    }

    const tabs: { id: SidebarTab; label: string; icon: any; badge?: number }[] = [
        { id: "profile", label: "My Profile", icon: User },
        /* { id: "orders", label: "My Orders", icon: ShoppingBag, badge: orders.length || undefined },
        { id: "bookings", label: "Dineout Bookings", icon: Calendar, badge: bookings.length || undefined }, */
    ];

    const isBusiness = user?.profileType === "Business";
    const hasPhone = !!user?.phone && !user.phone.startsWith("PENDING_");
    const avatarSrc = avatarFile || user?.avatar;
    const initials = (user?.name || "U").split(" ").filter(Boolean).slice(0, 2).map((w: string) => w[0]).join("").toUpperCase();
    const memberSince = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })
        : "—";

    const completionItems = [
        { label: "Full name", done: !!user?.name },
        { label: "Email address", done: !!user?.email },
        { label: "Phone number", done: hasPhone },
        { label: "Profile photo", done: !!avatarSrc },
        { label: "Email verified", done: !!user?.isEmailVerified },
    ];
    const completion = Math.round((completionItems.filter(i => i.done).length / completionItems.length) * 100);

    const securityItems = [
        { label: "Two-factor auth", ok: !!user?.isTwoFactorEnabled, okText: "On", badText: "Off", bad: "bg-red-50 text-red-600 border-red-200" },
        { label: "Phone number", ok: hasPhone, okText: "Added", badText: "Pending", bad: "bg-amber-50 text-amber-700 border-amber-200" },
        { label: "Email", ok: !!user?.isEmailVerified, okText: "Verified", badText: "Unverified", bad: "bg-amber-50 text-amber-700 border-amber-200" },
    ];

    const panelMotion = {
        initial: { opacity: 0, y: 15 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -15 },
        transition: { duration: 0.3 },
    };

    return (
        <div className="min-h-screen bg-white relative overflow-hidden text-[#0d1d3a] font-sans antialiased">
            <PageBackground />
            <Navbar />

            <main className="pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-24 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">

                    {/* Page title */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mb-6 sm:mb-8"
                    >
                        <p className="text-[11px] sm:text-xs font-extrabold text-[#2563eb] tracking-[0.2em] uppercase mb-2">Account · Dashboard</p>
                        <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black tracking-tight font-display leading-[1.1]">
                            My <span className="font-serif italic font-normal text-[#2563eb]">Profile</span>
                        </h1>
                    </motion.div>

                    {/* ─── Hero Card ─── */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.05 }}
                        className={`${CARD} overflow-hidden mb-6 sm:mb-8`}
                    >
                        {/* Cover */}
                        <div className="relative h-28 sm:h-36 bg-gradient-to-br from-[#2563eb] via-[#3b82f6] to-[#60a5fa] overflow-hidden">
                            <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-white/10" />
                            <div className="absolute -bottom-20 right-40 w-44 h-44 rounded-full border-[14px] border-white/10" />
                            <div className="absolute top-6 left-1/3 w-20 h-20 rounded-full bg-white/10 hidden sm:block" />
                            <div
                                className="absolute inset-0 opacity-[0.12]"
                                style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }}
                            />
                        </div>

                        <div className="px-5 sm:px-8 pb-6 sm:pb-7">
                            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6 -mt-14 sm:-mt-16">
                                {/* Avatar */}
                                <div className="relative group shrink-0">
                                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[1.75rem] p-1 bg-white shadow-[0_18px_40px_-10px_rgba(13,29,58,0.35)]">
                                        <div className="w-full h-full rounded-[1.5rem] overflow-hidden bg-gradient-to-br from-blue-50 to-sky-100 flex items-center justify-center">
                                            {avatarSrc ? (
                                                <img src={avatarSrc} alt={user?.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-3xl sm:text-4xl font-black text-[#2563eb] tracking-tight">{initials}</span>
                                            )}
                                        </div>
                                    </div>
                                    {!isBusiness && (
                                        <label
                                            className="absolute -bottom-1 -right-1 w-10 h-10 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] border-[3px] border-white flex items-center justify-center cursor-pointer shadow-[0_6px_14px_-2px_rgba(37,99,235,0.55)] hover:-translate-y-0.5 active:scale-95 transition-all"
                                            title="Change photo"
                                        >
                                            <Camera className="text-white w-4 h-4" />
                                            <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                        </label>
                                    )}
                                </div>

                                {/* Identity */}
                                <div className="flex-1 min-w-0 text-center sm:text-left sm:pb-1">
                                    <h2 className="text-2xl sm:text-[28px] font-black tracking-tight leading-tight flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                                        <span className="break-words">{user?.name}</span>
                                        {user?.isEmailVerified && <BadgeCheck className="w-6 h-6 text-[#2563eb] fill-blue-100 shrink-0" />}
                                    </h2>
                                    <p className="text-slate-500 text-sm font-medium mt-1 break-all">{user?.email}</p>
                                    <div className="flex items-center gap-2 mt-3 justify-center sm:justify-start flex-wrap">
                                        <span className="text-[10px] bg-blue-50 text-[#2563eb] px-3 py-1 rounded-full border border-blue-200 font-extrabold uppercase tracking-widest">
                                            {isBusiness ? "Business Account" : "User Account"}
                                        </span>
                                        {user?.isEmailVerified && (
                                            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200 font-extrabold uppercase tracking-widest flex items-center gap-1">
                                                <CheckCircle2 size={11} /> Verified
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Quick stats */}
                                <div className="grid grid-cols-2 gap-3 w-full sm:w-auto shrink-0">
                                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-center sm:text-left">
                                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold">Member since</p>
                                        <p className="text-[#0d1d3a] font-black mt-1 text-sm sm:text-base">{memberSince}</p>
                                    </div>
                                    <div className="rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-center sm:text-left">
                                        <p className="text-[10px] text-[#2563eb] uppercase tracking-widest font-extrabold">Profile</p>
                                        <p className="text-[#0d1d3a] font-black mt-1 text-sm sm:text-base">{completion}% complete</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Mobile tabs (only when there's more than one) */}
                    {tabs.length > 1 && (
                        <div className="lg:hidden -mx-4 px-4 mb-5 overflow-x-auto">
                            <div className="flex gap-2 w-max">
                                {tabs.map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${activeTab === tab.id
                                            ? "bg-[#2563eb] text-white border-[#2563eb] shadow-[0_6px_16px_-4px_rgba(37,99,235,0.55)]"
                                            : "bg-white text-slate-600 border-slate-200"
                                            }`}
                                    >
                                        <tab.icon size={15} /> {tab.label}
                                        {tab.badge !== undefined && tab.badge > 0 && (
                                            <span className={`text-[10px] font-black px-1.5 rounded-full ${activeTab === tab.id ? 'bg-white/25' : 'bg-blue-50 text-[#2563eb]'}`}>{tab.badge}</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Main Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                        {/* Sidebar */}
                        <motion.aside
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="lg:col-span-4 order-2 lg:order-1"
                        >
                            <div className="space-y-5 sm:space-y-6 lg:sticky lg:top-28">
                                {/* Desktop nav */}
                                <nav className={`${CARD} p-2 space-y-1 hidden lg:block`}>
                                    {tabs.map(tab => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${activeTab === tab.id
                                                ? "bg-[#2563eb] text-white shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)]"
                                                : "text-slate-600 hover:text-[#0d1d3a] hover:bg-slate-50"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <tab.icon size={17} />
                                                {tab.label}
                                            </div>
                                            {tab.badge !== undefined && tab.badge > 0 && (
                                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white/25 text-white' : 'bg-blue-50 text-[#2563eb]'}`}>
                                                    {tab.badge}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </nav>

                                {/* Profile strength */}
                                <div className={`${CARD} p-5 sm:p-6`}>
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className={`w-9 h-9 ${ICON_CHIP}`}><Sparkles size={16} className="text-[#2563eb]" /></div>
                                            <p className="text-sm font-black tracking-tight">Profile Strength</p>
                                        </div>
                                        <span className="text-lg font-black text-[#2563eb]">{completion}%</span>
                                    </div>
                                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${completion}%` }}
                                            transition={{ duration: 0.9, ease: "easeOut", delay: 0.3 }}
                                            className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#2563eb] shadow-[0_2px_8px_rgba(37,99,235,0.45)]"
                                        />
                                    </div>
                                    <ul className="mt-4 space-y-2.5">
                                        {completionItems.map(item => (
                                            <li key={item.label} className="flex items-center gap-2.5 text-[13px] font-semibold">
                                                {item.done
                                                    ? <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                                                    : <Circle size={16} className="text-slate-300 shrink-0" />}
                                                <span className={item.done ? "text-slate-700" : "text-slate-400"}>{item.label}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Security */}
                                <div className={`${CARD} p-5 sm:p-6`}>
                                    <div className="flex items-center gap-2.5 mb-4">
                                        <div className={`w-9 h-9 ${ICON_CHIP}`}><Lock size={16} className="text-[#2563eb]" /></div>
                                        <p className="text-sm font-black tracking-tight">Account Security</p>
                                    </div>
                                    <div className="space-y-3">
                                        {securityItems.map(item => (
                                            <div key={item.label} className="flex items-center justify-between text-[13px]">
                                                <span className="text-slate-600 font-semibold">{item.label}</span>
                                                <span className={`font-extrabold px-2.5 py-0.5 rounded-full border text-[10px] uppercase tracking-wider ${item.ok ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : item.bad}`}>
                                                    {item.ok ? item.okText : item.badText}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.aside>

                        {/* Content Panel */}
                        <div className="lg:col-span-8 order-1 lg:order-2">
                            <AnimatePresence mode="wait">
                                {/* ─── Profile Tab ─── */}
                                {activeTab === "profile" && (
                                    <motion.div key="profile" {...panelMotion} className={`${CARD} p-5 sm:p-8`}>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                                            <div>
                                                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                                                    {isBusiness ? "Business " : "Profile "}
                                                    <span className="font-serif italic font-normal text-[#2563eb]">Details</span>
                                                </h2>
                                                <p className="text-slate-500 text-sm font-medium mt-1">
                                                    {isEditing ? "Update your personal information below." : "Your personal information on Digital Book of India."}
                                                </p>
                                            </div>
                                            {!isBusiness && (
                                                <button
                                                    type="button"
                                                    onClick={() => { setIsEditing(!isEditing); setError(null); }}
                                                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all active:scale-95 shrink-0 ${isEditing
                                                        ? "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                                                        : "bg-[#2563eb] hover:bg-[#1d4ed8] text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.55)] hover:-translate-y-0.5"
                                                        }`}
                                                >
                                                    {isEditing ? <><X className="w-4 h-4" /> Cancel</> : <><Edit2 className="w-4 h-4" /> Edit Profile</>}
                                                </button>
                                            )}
                                        </div>

                                        {isEditing ? (
                                            <form onSubmit={handleUpdateProfile} className="space-y-5">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                    <div className="space-y-2 md:col-span-2">
                                                        <label className="text-slate-600 text-[11px] font-extrabold uppercase tracking-widest">Full Name</label>
                                                        <div className="relative">
                                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                            <input name="name" value={formData.name} onChange={handleInputChange} className={`${INPUT} pl-11 pr-4`} required />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-slate-600 text-[11px] font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                                                            Email <Lock size={10} className="text-slate-400" />
                                                        </label>
                                                        <div className="relative">
                                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                            <input name="email" type="email" value={formData.email} readOnly className={`${INPUT} pl-11 pr-4 !bg-slate-100 text-slate-500 cursor-not-allowed focus:!ring-0 focus:!border-slate-200`} />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-slate-600 text-[11px] font-extrabold uppercase tracking-widest">Phone Number</label>
                                                        <div className="relative">
                                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">+91</span>
                                                            <input
                                                                name="phone"
                                                                type="tel"
                                                                inputMode="numeric"
                                                                value={formData.phone}
                                                                onChange={handleInputChange}
                                                                className={`${INPUT} pl-14 pr-4 ${phoneError ? '!border-red-300 focus:!ring-red-100' : ''}`}
                                                                placeholder="00000 00000"
                                                            />
                                                        </div>
                                                        {phoneError && (
                                                            <motion.p
                                                                initial={{ opacity: 0, y: -6 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                className="text-[11px] text-red-500 ml-1 font-semibold"
                                                            >
                                                                {phoneError}
                                                            </motion.p>
                                                        )}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-slate-600 text-[11px] font-extrabold uppercase tracking-widest">Gender</label>
                                                        <div className="grid grid-cols-3 gap-2">
                                                            {[
                                                                { value: "female", label: "Female" },
                                                                { value: "male", label: "Male" },
                                                                { value: "other", label: "Other" },
                                                            ].map(opt => (
                                                                <button
                                                                    key={opt.value}
                                                                    type="button"
                                                                    onClick={() => setFormData(prev => ({ ...prev, gender: opt.value }))}
                                                                    className={`h-12 rounded-xl border text-sm font-semibold transition-all ${
                                                                        formData.gender === opt.value
                                                                            ? 'bg-blue-50 border-blue-400 text-[#1d4ed8] ring-4 ring-blue-100'
                                                                            : 'bg-slate-50/80 border-slate-200 text-slate-600 hover:bg-white'
                                                                    }`}
                                                                >
                                                                    {opt.label}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                {avatarFile && (
                                                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-blue-50/70 border border-blue-200/80">
                                                        <img src={avatarFile} alt="New avatar" className="w-10 h-10 rounded-xl object-cover" />
                                                        <p className="text-[13px] font-semibold text-[#1d4ed8]">New profile photo selected — save to apply.</p>
                                                    </div>
                                                )}

                                                {error && (
                                                    <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center gap-3">
                                                        <AlertCircle size={16} className="shrink-0" />
                                                        <span className="text-sm font-medium">{error}</span>
                                                    </div>
                                                )}

                                                <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => { setIsEditing(false); setError(null); }}
                                                        className="h-12 px-6 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        disabled={saving}
                                                        className="flex-1 h-12 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-60 disabled:translate-y-0"
                                                    >
                                                        {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {[
                                                    { label: "Full Name", value: user?.name, icon: User },
                                                    { label: "Email Address", value: user?.email, icon: Mail },
                                                    { label: "Phone Number", value: hasPhone ? `+91 ${user.phone}` : null, icon: Phone },
                                                    { label: "Gender", value: user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : null, icon: User },
                                                    { label: "Account Type", value: user?.profileType || "User", icon: ShieldCheck },
                                                ].map(({ label, value, icon: Icon }) => (
                                                    <motion.div
                                                        key={label}
                                                        whileHover={{ y: -3 }}
                                                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                                        className="group p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-blue-200 shadow-[0_2px_8px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_30px_-12px_rgba(37,99,235,0.3)] transition-[border-color,box-shadow] flex items-center gap-4"
                                                    >
                                                        <div className={`w-11 h-11 ${ICON_CHIP}`}>
                                                            <Icon size={18} className="text-[#2563eb]" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">{label}</span>
                                                            {value ? (
                                                                <p className="text-[15px] font-bold text-[#0d1d3a] mt-0.5 break-all">{value}</p>
                                                            ) : (
                                                                <p className="text-[15px] font-semibold text-slate-400 italic mt-0.5">Not provided</p>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        )}

                                        {!isEditing && !isBusiness && completion < 100 && (
                                            <div className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-blue-50/80 via-sky-50/50 to-white border border-blue-200/70 flex flex-col sm:flex-row sm:items-center gap-4">
                                                <div className="flex-1">
                                                    <p className="font-bold text-[#0d1d3a] tracking-tight">
                                                        Complete your profile to <span className="font-serif italic font-semibold text-[#2563eb]">build trust</span>.
                                                    </p>
                                                    <p className="text-sm text-slate-600 font-medium mt-0.5">Add a phone number and photo so businesses can recognise you.</p>
                                                </div>
                                                <button
                                                    onClick={() => setIsEditing(true)}
                                                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white border border-blue-200 text-[#2563eb] text-sm font-bold hover:bg-blue-50 transition-all shrink-0"
                                                >
                                                    <Edit2 className="w-4 h-4" /> Complete now
                                                </button>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {/* ─── Orders Tab ─── */}
                                {activeTab === "orders" && (
                                    <motion.div key="orders" {...panelMotion} className={`${CARD} p-5 sm:p-8`}>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                                            <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-3">
                                                <ShoppingBag size={22} className="text-[#2563eb]" /> My <span className="font-serif italic font-normal text-[#2563eb] -ml-1.5">Orders</span>
                                            </h2>
                                            <div className="flex bg-slate-100 p-1 rounded-full border border-slate-200 self-start sm:self-auto">
                                                {(['Takeaway', 'Dine-in'] as const).map((tab) => (
                                                    <button
                                                        key={tab}
                                                        onClick={() => setOrderSubTab(tab)}
                                                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${orderSubTab === tab ? 'bg-white text-[#2563eb] shadow-[0_2px_8px_rgba(15,23,42,0.1)]' : 'text-slate-500 hover:text-slate-700'}`}
                                                    >
                                                        {tab}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="mb-5 flex items-center justify-between">
                                            <p className="text-[11px] font-extrabold uppercase text-slate-400 tracking-[0.15em]">
                                                {orderSubTab} history
                                            </p>
                                            <button onClick={fetchOrders} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#2563eb] transition-colors">
                                                <RefreshCw size={13} className={ordersLoading ? "animate-spin" : ""} /> Refresh
                                            </button>
                                        </div>

                                        {ordersLoading ? (
                                            <LoadingState text="Fetching your orders..." />
                                        ) : orders.length === 0 ? (
                                            <EmptyState icon={Package} title="No Orders Found" text="Place an order to see your history here." />
                                        ) : (
                                            <div className="space-y-3">
                                                {displayedOrders.length === 0 ? (
                                                    <EmptyState icon={Package} title={`No ${orderSubTab} orders`} text="Switch tabs to view your other orders." />
                                                ) : (
                                                    displayedOrders.map((order) => (
                                                        <motion.div
                                                            key={order._id}
                                                            layout
                                                            className={`border rounded-2xl overflow-hidden bg-white transition-all ${expandedOrder === order._id ? 'border-blue-200 shadow-[0_14px_30px_-12px_rgba(37,99,235,0.25)]' : 'border-slate-200/80 hover:border-blue-200'}`}
                                                        >
                                                            {/* Order Header */}
                                                            <button
                                                                onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                                                                className="w-full flex items-start sm:items-center gap-3 sm:gap-4 p-4 sm:p-5 text-left"
                                                            >
                                                                <div className={`w-11 h-11 sm:w-12 sm:h-12 ${ICON_CHIP}`}>
                                                                    <Utensils size={18} className="text-[#2563eb]" />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex items-center gap-2 flex-wrap">
                                                                        <p className="text-sm font-black text-[#0d1d3a]">{order.id}</p>
                                                                        <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${STATUS_COLORS[order.status] || "bg-slate-100 text-slate-500 border-slate-200"}`}>
                                                                            {order.status}
                                                                        </span>
                                                                        {order.orderType && (
                                                                            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border bg-slate-50 text-slate-500 border-slate-200">
                                                                                {order.orderType} {order.orderType === 'Dine-in' && order.time && `@ ${order.time}`}
                                                                            </span>
                                                                        )}
                                                                        {order.status === 'Preparing' && (order.prepTime > 0 || order.preparingAt) && (
                                                                            <CountdownBadge order={order} prepTime={order.prepTime || 20} />
                                                                        )}
                                                                        {order.status === 'Ready' && (
                                                                            <PickupCountdownBadge readyAt={order.readyAt} />
                                                                        )}
                                                                    </div>
                                                                    {order.restaurantName && (
                                                                        <p className="text-[11px] font-extrabold text-[#2563eb] uppercase tracking-widest mt-1">
                                                                            {order.restaurantName}
                                                                        </p>
                                                                    )}
                                                                    <p className="text-xs text-slate-500 truncate mt-0.5">
                                                                        {Array.isArray(order.items) ? order.items.map((it: any) => it.name).join(", ") : order.items}
                                                                    </p>
                                                                </div>
                                                                <div className="text-right shrink-0">
                                                                    <p className="text-sm sm:text-base font-black text-[#0d1d3a]">₹{order.total?.toFixed(2)}</p>
                                                                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
                                                                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                                                    </p>
                                                                </div>
                                                                <ChevronDown size={18} className={`text-slate-400 shrink-0 transition-transform self-center ${expandedOrder === order._id ? 'rotate-180 text-[#2563eb]' : ''}`} />
                                                            </button>

                                                            {/* Expanded Detail */}
                                                            <AnimatePresence>
                                                                {expandedOrder === order._id && (
                                                                    <motion.div
                                                                        initial={{ height: 0, opacity: 0 }}
                                                                        animate={{ height: 'auto', opacity: 1 }}
                                                                        exit={{ height: 0, opacity: 0 }}
                                                                        transition={{ duration: 0.25 }}
                                                                        className="overflow-hidden border-t border-slate-100"
                                                                    >
                                                                        <div className="p-4 sm:p-5 space-y-4 bg-slate-50/50">
                                                                            {/* Pickup Alert */}
                                                                            {order.status === 'Ready' && (
                                                                                <motion.div
                                                                                    initial={{ scale: 0.95, opacity: 0 }}
                                                                                    animate={{ scale: 1, opacity: 1 }}
                                                                                    className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden"
                                                                                >
                                                                                    <div className="absolute top-0 left-0 w-1 h-full bg-[#2563eb]" />
                                                                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
                                                                                        <Utensils size={20} className="text-[#2563eb] animate-bounce" />
                                                                                    </div>
                                                                                    <div>
                                                                                        <h4 className="text-[10px] font-black text-[#2563eb] uppercase tracking-[0.2em] leading-tight">Order is Ready!</h4>
                                                                                        <p className="text-[13px] font-bold text-[#0d1d3a] tracking-tight leading-tight mt-0.5">Please collect your order from the restaurant.</p>
                                                                                    </div>
                                                                                </motion.div>
                                                                            )}

                                                                            {/* Items */}
                                                                            {Array.isArray(order.itemsArray) && order.itemsArray.length > 0 && (
                                                                                <div>
                                                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Items Ordered</p>
                                                                                    <div className="space-y-2">
                                                                                        {order.itemsArray.map((item: any, i: number) => (
                                                                                            <div key={i} className="flex items-center justify-between gap-3">
                                                                                                <div className="flex items-center gap-2 min-w-0">
                                                                                                    <span className="min-w-6 h-6 px-1 rounded-md bg-blue-50 border border-blue-200 text-[#2563eb] text-[10px] font-black flex items-center justify-center shrink-0">
                                                                                                        {item.quantity}x
                                                                                                    </span>
                                                                                                    <span className="text-sm text-slate-700 font-medium truncate">{item.name}</span>
                                                                                                </div>
                                                                                                <span className="text-sm font-bold text-[#0d1d3a] shrink-0">₹{(item.price * item.quantity).toFixed(2)}</span>
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                </div>
                                                                            )}

                                                                            {/* Bill Summary */}
                                                                            <div className="bg-white rounded-2xl p-4 space-y-2 border border-slate-200/80">
                                                                                {order.subtotal && (
                                                                                    <div className="flex justify-between text-xs text-slate-500">
                                                                                        <span>Subtotal</span><span>₹{Number(order.subtotal).toFixed(2)}</span>
                                                                                    </div>
                                                                                )}
                                                                                {order.tax && (
                                                                                    <div className="flex justify-between text-xs text-slate-500">
                                                                                        <span>Tax</span><span>₹{order.tax?.toFixed(2)}</span>
                                                                                    </div>
                                                                                )}
                                                                                {order.restaurantCharges > 0 && (
                                                                                    <div className="flex justify-between text-xs text-slate-500">
                                                                                        <span>Restaurant Charges</span><span>₹{Number(order.restaurantCharges).toFixed(2)}</span>
                                                                                    </div>
                                                                                )}
                                                                                {order.discount > 0 && (
                                                                                    <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                                                                                        <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span><span>-₹{order.discount?.toFixed(2)}</span>
                                                                                    </div>
                                                                                )}
                                                                                <div className="flex justify-between text-sm font-black text-[#0d1d3a] border-t border-slate-100 pt-2 mt-1">
                                                                                    <span>Total Paid</span><span>₹{Number(order.total).toFixed(2)}</span>
                                                                                </div>
                                                                            </div>

                                                                            {/* Review Details */}
                                                                            {order.review && (
                                                                                <motion.div
                                                                                    initial={{ opacity: 0, y: 10 }}
                                                                                    animate={{ opacity: 1, y: 0 }}
                                                                                    className="bg-white rounded-2xl p-5 border border-blue-200/70 relative overflow-hidden"
                                                                                >
                                                                                    <div className="absolute top-0 right-0 p-3">
                                                                                        {order.review.isLikedByPartner && (
                                                                                            <motion.div
                                                                                                animate={{ scale: [1, 1.2, 1] }}
                                                                                                transition={{ repeat: Infinity, duration: 2 }}
                                                                                            >
                                                                                                <Heart size={16} className="text-red-500 fill-red-500" />
                                                                                            </motion.div>
                                                                                        )}
                                                                                    </div>

                                                                                    <div className="flex items-center gap-1 mb-2">
                                                                                        {[...Array(5)].map((_, i) => (
                                                                                            <Star
                                                                                                key={i}
                                                                                                size={13}
                                                                                                className={`${i < order.review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`}
                                                                                            />
                                                                                        ))}
                                                                                    </div>

                                                                                    {order.review.comment && (
                                                                                        <p className="text-sm text-slate-700 leading-relaxed italic">
                                                                                            {order.review.comment}
                                                                                        </p>
                                                                                    )}

                                                                                    {order.review.reply && (
                                                                                        <div className="mt-4 pt-4 border-t border-slate-100">
                                                                                            <p className="text-[10px] font-black text-[#2563eb] uppercase tracking-[0.2em] mb-2">
                                                                                                Response from {order.storeName || 'Restaurant'}
                                                                                            </p>
                                                                                            <div className="bg-blue-50/60 rounded-xl p-3 text-xs text-slate-600 border-l-2 border-[#2563eb]">
                                                                                                {order.review.reply}
                                                                                            </div>
                                                                                        </div>
                                                                                    )}
                                                                                </motion.div>
                                                                            )}

                                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                                <span className={`text-[11px] font-bold px-3 py-1.5 rounded-full border ${order.payment === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                                                                    {order.payment === 'Paid' ? '✓ Paid Online' : 'Cash on Delivery'}
                                                                                </span>
                                                                                <Link
                                                                                    href={`/nearby-map?id=${order.partnerId}`}
                                                                                    onClick={(e) => e.stopPropagation()}
                                                                                    className="px-3 py-1.5 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-full flex items-center justify-center gap-1.5 transition-all text-slate-600 group"
                                                                                >
                                                                                    <Navigation size={11} className="text-[#2563eb] group-hover:scale-110 transition-transform" />
                                                                                    <span className="text-[11px] font-bold">Map View</span>
                                                                                </Link>
                                                                                {order.status === 'Completed' && !order.isReviewed && (
                                                                                    <button
                                                                                        onClick={(e) => { e.stopPropagation(); setReviewOrder(order); }}
                                                                                        className="px-4 py-1.5 bg-[#2563eb] hover:bg-[#1d4ed8] rounded-full flex items-center justify-center gap-2 transition-all active:scale-95 shadow-[0_4px_12px_-2px_rgba(37,99,235,0.5)]"
                                                                                    >
                                                                                        <MessageSquare size={12} className="text-white" />
                                                                                        <span className="text-[11px] font-bold text-white">Rate & Review</span>
                                                                                    </button>
                                                                                )}
                                                                                {order.tableNumber && (
                                                                                    <span className="text-[11px] font-bold px-3 py-1.5 rounded-full border bg-white text-slate-500 border-slate-200">
                                                                                        Table #{order.tableNumber}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </motion.div>
                                                    ))
                                                )}
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {/* ─── Bookings Tab ─── */}
                                {activeTab === "bookings" && (
                                    <motion.div key="bookings" {...panelMotion} className={`${CARD} p-5 sm:p-8`}>
                                        <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
                                            <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-3">
                                                <Calendar size={22} className="text-[#2563eb]" /> Dineout <span className="font-serif italic font-normal text-[#2563eb] -ml-1.5">Bookings</span>
                                            </h2>
                                            <button onClick={fetchBookings} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#2563eb] transition-colors shrink-0">
                                                <RefreshCw size={13} className={bookingsLoading ? "animate-spin" : ""} /> Refresh
                                            </button>
                                        </div>

                                        {bookingsLoading ? (
                                            <LoadingState text="Fetching your reservations..." />
                                        ) : bookings.length === 0 ? (
                                            <EmptyState icon={Calendar} title="No Reservations Found" text="Make a booking to see your history here." />
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {bookings.map((booking) => (
                                                    <motion.div
                                                        key={booking._id}
                                                        whileHover={{ y: -3 }}
                                                        className="p-5 sm:p-6 rounded-2xl border border-slate-200/80 bg-white hover:border-blue-200 hover:shadow-[0_14px_30px_-12px_rgba(37,99,235,0.3)] transition-[border-color,box-shadow]"
                                                    >
                                                        <div className="flex items-start justify-between mb-4">
                                                            <div className={`w-10 h-10 ${ICON_CHIP}`}>
                                                                <Utensils size={16} className="text-[#2563eb]" />
                                                            </div>
                                                            <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${BOOKING_STATUS_COLORS[booking.status] || "bg-slate-100 text-slate-500 border-slate-200"}`}>
                                                                {booking.status}
                                                            </span>
                                                        </div>

                                                        <h3 className="font-black text-[#0d1d3a] text-base">{booking.bookingId}</h3>
                                                        <p className="text-slate-500 text-xs mt-1">{booking.customerName} · {booking.customerPhone}</p>

                                                        <div className="mt-4 space-y-2.5">
                                                            <div className="flex items-center gap-2.5 text-xs">
                                                                <Calendar size={13} className="text-[#2563eb] shrink-0" />
                                                                <span className="text-slate-600 font-medium">
                                                                    {booking.date ? new Date(booking.date).toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }) : '—'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2.5 text-xs">
                                                                <Clock size={13} className="text-[#2563eb] shrink-0" />
                                                                <span className="text-slate-600 font-medium">{booking.timeSlot}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2.5 text-xs">
                                                                <User size={13} className="text-[#2563eb] shrink-0" />
                                                                <span className="text-slate-600 font-medium">{booking.guests} {booking.guests === 1 ? 'Guest' : 'Guests'}</span>
                                                            </div>
                                                        </div>

                                                        {booking.feeAmount > 0 && (
                                                            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                                                                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Booking Fee</span>
                                                                <span className="text-sm font-black text-emerald-600">₹{booking.feeAmount} Paid</span>
                                                            </div>
                                                        )}
                                                    </motion.div>
                                                ))}
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </main>

            <ReviewModal
                isOpen={!!reviewOrder}
                order={reviewOrder}
                onClose={() => setReviewOrder(null)}
                onSubmit={handleReviewSubmit}
            />

            <Footer />
        </div>
    );
}

export default function UserProfileClient() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-white flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-[#2563eb] animate-spin" />
            </div>
        }>
            <UserProfileContent />
        </Suspense>
    );
}
