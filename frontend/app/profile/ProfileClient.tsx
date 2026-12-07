"use client";
import { setEncryptedItem, getDecryptedItem, getDecryptedJSON, removeEncryptedItem } from "@/lib/storage";
import { isAllDaySlot } from "@/lib/openStatus";
import MapPreview from "@/components/MapPreview";


import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SubscriptionButton from "@/components/SubscriptionButton";
import ShiftConfirmationPrompt from "@/components/business/ShiftConfirmationPrompt";

import { useCart } from "@/context/CartContext";
import { motion, AnimatePresence } from "framer-motion";
import {
    User, Building2, MapPin, Phone, Mail, Globe, Clock, Camera, Upload, Save,
    CheckCircle2, AlertCircle, Loader2, Tag, Image as ImageIcon, FileText,
    Shield, BadgeCheck, Edit3, ChevronDown, X, Plus, Briefcase, Package,
    Search, Utensils, ExternalLink, ShoppingBag, Calendar, Heart, Star, ChevronRight,
    PackageIcon, ArrowRight, Sparkles, ListChecks, ArrowLeft, MessageCircle, Navigation,
    Share2, LayoutDashboard, MessageSquareText, Copy, Check, ClipboardList, PencilLine,
    Layers, Map as MapIcon, Inbox, Truck
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import Link from "next/link";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const BASE_URL = (API_URL || '').replace('/api', '');

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'None'];
const DAY_KEYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_SHORT: Record<string, string> = { monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun' };

const STATUS_COLORS: Record<string, string> = {
    'Pending': 'bg-amber-50 text-amber-700 border-amber-200',
    'Confirmed': 'bg-blue-50 text-blue-700 border-blue-200',
    'Preparing': 'bg-orange-50 text-orange-700 border-orange-200',
    'Ready': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Completed': 'bg-slate-100 text-slate-600 border-slate-200',
    'Cancelled': 'bg-red-50 text-red-600 border-red-200'
};

const BOOKING_STATUS_COLORS: Record<string, string> = {
    'Confirmed': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Pending': 'bg-amber-50 text-amber-700 border-amber-200',
    'Cancelled': 'bg-red-50 text-red-600 border-red-200',
    'Completed': 'bg-slate-100 text-slate-600 border-slate-200'
};

// Shared light-theme styles
const CARD = "rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur-sm shadow-[0_6px_24px_-10px_rgba(15,23,42,0.14)] transition-[box-shadow,border-color] duration-300 hover:shadow-[0_14px_36px_-14px_rgba(37,99,235,0.28)] hover:border-blue-100";
const CHIP = "rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center shrink-0 shadow-[0_4px_10px_-2px_rgba(37,99,235,0.25),inset_0_1px_0_rgba(255,255,255,0.9)]";
const INPUT = "w-full h-11 rounded-xl bg-slate-50/80 border border-slate-200 px-3.5 text-sm font-medium text-[#0d1d3a] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100";
const TEXTAREA = "w-full rounded-xl bg-slate-50/80 border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-[#0d1d3a] placeholder:text-slate-400 outline-none transition-all resize-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100";
const LABEL = "block text-[11px] font-extrabold uppercase tracking-widest text-slate-500 mb-1.5";
const OUTLINE_BTN = "inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:border-blue-200 hover:text-[#2563eb] transition-all";

const fmt12 = (t: string) => {
    if (!t || !t.includes(':')) return t || '';
    const [hStr, m] = t.split(':');
    const h = parseInt(hStr, 10);
    if (isNaN(h)) return t;
    const ampm = h < 12 ? 'AM' : 'PM';
    return `${String(h % 12 || 12).padStart(2, '0')}:${m} ${ampm}`;
};

const toMinutes = (t: string) => {
    const [h, m] = (t || '0:0').split(':').map(n => parseInt(n, 10) || 0);
    return h * 60 + m;
};

function ImagePreview({ src, alt, className }: { src: string; alt: string; className?: string }) {
    const [error, setError] = useState(false);
    if (!src || error) return (
        <div className={`bg-slate-50 border border-dashed border-slate-300 rounded-xl flex items-center justify-center text-slate-400 text-xs font-semibold ${className}`}>
            No image
        </div>
    );
    return <img src={src} alt={alt} className={`object-cover rounded-xl ${className}`} onError={() => setError(true)} />;
}

function Stars({ value, size = 14 }: { value: number; size?: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map(s => (
                <Star
                    key={s}
                    size={size}
                    className={s <= Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}
                />
            ))}
        </div>
    );
}

export default function ProfileClient() {
    const { isLoggedIn, isAuthLoading } = useCart();
    const router = useRouter();

    const [business, setBusiness] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("overview");
    const [categories, setCategories] = useState<string[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isCatOpen, setIsCatOpen] = useState(false);
    const [descExpanded, setDescExpanded] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const catRef = useRef<HTMLDivElement>(null);

    const isFoodRelatedLocal = (cat: string) => {
        if (!cat) return false;
        const keywords = ['Restaurant', 'Cafe', 'Dining', 'Food', 'Bakery', 'Bar', 'Grill', 'Bistro', 'Kitchen', 'Hotel', 'Resort', 'Sweets', 'Snacks', 'Pizzeria', 'Steakhouse', 'Caterer', 'Diner', 'Canteen', 'Dhabba'];
        const lower = cat.toLowerCase();
        return keywords.some(k => lower.includes(k.toLowerCase()));
    };

    // Form fields
    const [form, setForm] = useState({
        businessName: '',
        brandName: '',
        businessCategory: '',
        description: '',
        whyChooseUs: '',
        keywords: '',
        registeredOfficeAddress: '',
        primaryContactNumber: '',
        officialWhatsAppNumber: '',
        officialEmailAddress: '',
        website: '',
        businessHours: {
            monday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
            tuesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
            wednesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
            thursday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
            friday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
            saturday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
            sunday: { isOpen: false, slots: [{ open: "09:00", close: "18:00" }] },
        },
        joinBulkBuying: false,
        joinFraudAlerts: false,
    });

    // Services & Products State
    const [services, setServices] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);

    // NEW: Orders & Bookings State
    const [orders, setOrders] = useState<any[]>([]);
    const [bookings, setBookings] = useState<any[]>([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [bookingsLoading, setBookingsLoading] = useState(false);
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

    // Reviews left by customers on the public business page
    const [reviews, setReviews] = useState<{ name: string; rating: number; comment: string; createdAt?: string }[]>([]);
    const reviewCount = reviews.length;
    const averageRating = reviewCount ? reviews.reduce((s, r) => s + r.rating, 0) / reviewCount : 0;
    const ratingBreakdown = [5, 4, 3, 2, 1].map(star => ({ star, count: reviews.filter(r => Math.round(r.rating) === star).length }));

    // Enquiries sent from the public page
    const [enquiries, setEnquiries] = useState<any[]>([]);
    const [enquiriesLoading, setEnquiriesLoading] = useState(false);

    useEffect(() => {
        const bid = business?._id;
        if (!bid) return;
        fetch(`${API_URL}/business/public/${bid}/reviews`)
            .then(r => r.json())
            .then(d => { if (d.success && d.data) setReviews(d.data.reviews || []); })
            .catch(() => { });
        setEnquiriesLoading(true);
        fetch(`${API_URL}/business/me/enquiries`, { credentials: 'include' })
            .then(r => r.json())
            .then(d => { if (d.success) setEnquiries(d.data || []); })
            .catch(() => { })
            .finally(() => setEnquiriesLoading(false));
    }, [business?._id]);

    const markEnquiryRead = async (id: string) => {
        setEnquiries(prev => prev.map(e => (e._id === id ? { ...e, isRead: true } : e)));
        try {
            await fetch(`${API_URL}/business/me/enquiries/${id}/read`, { method: 'PUT', credentials: 'include' });
        } catch { /* optimistic update stays */ }
    };
    const unreadEnquiries = enquiries.filter(e => !e.isRead).length;

    const copyToAllHours = (sourceDay: string) => {
        const sourceData = form.businessHours[sourceDay as keyof typeof form.businessHours];
        setForm(prev => {
            const newHours = { ...prev.businessHours };
            Object.keys(newHours).forEach(day => {
                if (day !== sourceDay && newHours[day as keyof typeof newHours].isOpen) {
                    newHours[day as keyof typeof newHours] = {
                        ...newHours[day as keyof typeof newHours],
                        slots: JSON.parse(JSON.stringify(sourceData.slots))
                    };
                }
            });
            return { ...prev, businessHours: newHours };
        });
    };

    const handleToggleDay = (day: string) => {
        setForm(prev => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: { ...prev.businessHours[day as keyof typeof prev.businessHours], isOpen: !prev.businessHours[day as keyof typeof prev.businessHours].isOpen }
            }
        }));
    };

    const handleSlotChange = (day: string, index: number, field: 'open' | 'close', value: string) => {
        const newSlots = [...form.businessHours[day as keyof typeof form.businessHours].slots];
        newSlots[index] = { ...newSlots[index], [field]: value };
        setForm(prev => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: { ...prev.businessHours[day as keyof typeof prev.businessHours], slots: newSlots }
            }
        }));
    };

    const addSlot = (day: string) => {
        setForm(prev => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: {
                    ...prev.businessHours[day as keyof typeof prev.businessHours],
                    slots: [...prev.businessHours[day as keyof typeof prev.businessHours].slots, { open: "09:00", close: "18:00" }]
                }
            }
        }));
    };

    const removeSlot = (day: string, index: number) => {
        const currentSlots = form.businessHours[day as keyof typeof form.businessHours].slots;
        if (currentSlots.length <= 1) return;
        setForm(prev => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: {
                    ...prev.businessHours[day as keyof typeof prev.businessHours],
                    slots: currentSlots.filter((_, i) => i !== index)
                }
            }
        }));
    };

    const fetchBusinessOrders = async () => {
        setOrdersLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_FOOD_API_URL}/orders`, {
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                setOrders(data.data.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            }
        } catch (err) {
        } finally {
            setOrdersLoading(false);
        }
    };

    const fetchBusinessBookings = async () => {
        setBookingsLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_FOOD_API_URL}/dineout/reservations`, {
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                setBookings(data.data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            }
        } catch (err) {
        } finally {
            setBookingsLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'orders') fetchBusinessOrders();
        if (activeTab === 'bookings') fetchBusinessBookings();
    }, [activeTab]);

    // File states
    const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
    const [coverImagePreview, setCoverImagePreview] = useState<string>('');
    const [bannerImageFile, setBannerImageFile] = useState<File | null>(null);
    const [bannerImagePreview, setBannerImagePreview] = useState<string>('');
    const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
    const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
    const [existingGallery, setExistingGallery] = useState<string[]>([]);
    const [catalogFiles, setCatalogFiles] = useState<File[]>([]);
    const [catalogPreviews, setCatalogPreviews] = useState<string[]>([]);
    const [existingCatalog, setExistingCatalog] = useState<string[]>([]);
    const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
    const [panFile, setPanFile] = useState<File | null>(null);
    const [estabFile, setEstabFile] = useState<File | null>(null);

    const headerCoverRef = useRef<HTMLInputElement>(null);
    const coverRef = useRef<HTMLInputElement>(null);
    const bannerRef = useRef<HTMLInputElement>(null);
    const galleryRef = useRef<HTMLInputElement>(null);
    const catalogRef = useRef<HTMLInputElement>(null);
    const aadhaarRef = useRef<HTMLInputElement>(null);
    const panRef = useRef<HTMLInputElement>(null);
    const estabRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetch(`${API_URL}/google-categories`)
            .then(r => r.json())
            .then(data => {
                if (data.success) {
                    setCategories(data.data.map((c: any) => c.name));
                }
            })
            .catch(err => { });
    }, []);

    useEffect(() => {
        if (isAuthLoading) return;
        if (!isLoggedIn) {
            router.push('/login?type=business');
            return;
        }

        fetch(`${API_URL}/business/me`, {
            credentials: 'include'
        })
            .then(r => r.json())
            .then(data => {
                if (data.success) {
                    const b = data.data;
                    if (b.kycStatus === 'pending') {
                        window.location.replace("/community/register?mode=kyc");
                        return;
                    }
                    setBusiness(b);

                    const defaultHours = {
                        monday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                        tuesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                        wednesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                        thursday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                        friday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                        saturday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                        sunday: { isOpen: false, slots: [{ open: "09:00", close: "18:00" }] },
                    };

                    let businessHours = b.businessHours || defaultHours;

                    // If it is a string (legacy/saved as string), parse it
                    if (typeof businessHours === 'string') {
                        try {
                            businessHours = JSON.parse(businessHours);
                        } catch (e) {
                            businessHours = defaultHours;
                        }
                    }

                    // Ensure all days have slots to avoid empty display
                    const finalHours = { ...defaultHours, ...businessHours };
                    Object.keys(finalHours).forEach(day => {
                        if (!finalHours[day as keyof typeof finalHours].slots || finalHours[day as keyof typeof finalHours].slots.length === 0) {
                            finalHours[day as keyof typeof finalHours].slots = [{ open: "09:00", close: "18:00" }];
                        }
                    });

                    // Support legacy data migration (if businessHours was missing but openingTime existed)
                    if (!b.businessHours && (b.openingTime || b.closingTime)) {
                        const opens = (b.openingTime || "09:00").split(",");
                        const closes = (b.closingTime || "18:00").split(",");
                        const slots = opens.map((o: string, i: number) => ({ open: o || "09:00", close: closes[i] || "18:00" }));

                        Object.keys(finalHours).forEach(day => {
                            finalHours[day as keyof typeof finalHours].slots = JSON.parse(JSON.stringify(slots));
                            if (b.weeklyOff && b.weeklyOff.toLowerCase() === day) {
                                finalHours[day as keyof typeof finalHours].isOpen = false;
                            }
                        });
                    }
                    businessHours = finalHours;

                    setForm({
                        businessName: b.businessName || '',
                        brandName: b.brandName || '',
                        businessCategory: b.businessCategory || '',
                        description: b.description || '',
                        whyChooseUs: b.whyChooseUs || '',
                        keywords: Array.isArray(b.keywords) ? b.keywords.join(', ') : b.keywords || '',
                        registeredOfficeAddress: b.registeredOfficeAddress || '',
                        primaryContactNumber: b.primaryContactNumber || '',
                        officialWhatsAppNumber: b.officialWhatsAppNumber || '',
                        officialEmailAddress: b.officialEmailAddress || '',
                        website: b.website || '',
                        businessHours: businessHours,
                        joinBulkBuying: b.joinBulkBuying || false,
                        joinFraudAlerts: b.joinFraudAlerts || false,
                    });

                    if (b.coverImage) setCoverImagePreview(`${BASE_URL}/${b.coverImage}`);
                    if (b.bannerImage) setBannerImagePreview(`${BASE_URL}/${b.bannerImage}`);
                    if (b.gallery && b.gallery.length) {
                        setExistingGallery(b.gallery);
                    }
                    if (b.catalog && b.catalog.length) {
                        // Handle both legacy string and new array
                        const catalogArr = Array.isArray(b.catalog) ? b.catalog : [b.catalog];
                        setExistingCatalog(catalogArr);
                    }

                    if (b.services) {
                        setServices(b.services.map((s: any) => ({ ...s, imagePreview: s.image ? `${BASE_URL}/${s.image}` : '' })));
                    } else {
                        setServices([]);
                    }

                    if (b.products) {
                        setProducts(b.products.map((p: any) => ({ ...p, imagePreview: p.image ? `${BASE_URL}/${p.image}` : '' })));
                    } else {
                        setProducts([]);
                    }
                } else {
                    router.push('/login?type=business');
                }
            })
            .catch(() => router.push('/login?type=business'))
            .finally(() => setLoading(false));

        const handleClickOutside = (e: MouseEvent) => {
            if (catRef.current && !catRef.current.contains(e.target as Node)) {
                setIsCatOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isLoggedIn, isAuthLoading, router]);
    // NEW: Server-side search for categories (Merged Main + Google)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            const query = `search=${searchTerm}&limit=5000&sort=name`;

            Promise.all([
                fetch(`${API_URL}/main-categories?${query}`).then(r => r.json()),
                fetch(`${API_URL}/google-categories?${query}`).then(r => r.json())
            ])
                .then(([resMain, resGoogle]) => {
                    let combined: string[] = [];
                    if (resMain.success) combined.push(...resMain.data.map((c: any) => c.name));
                    if (resGoogle.success) combined.push(...resGoogle.data.map((c: any) => c.name));

                    // Remove duplicates and sort
                    const unique = Array.from(new Set(combined)).sort();
                    setCategories(unique);
                })
                .catch(err => { });
        }, 300); // 300ms debounce
        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    const filteredCategories = categories; // Now filtered by server

    const handleFileChange = (file: File | null, setter: any, previewSetter?: any) => {
        setter(file);
        if (file && previewSetter) {
            const reader = new FileReader();
            reader.onload = e => previewSetter(e.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleMultipleFileChange = (files: FileList | null, field: 'gallery' | 'catalog') => {
        if (!files) return;
        const arr = Array.from(files);

        const existing = field === 'gallery' ? existingGallery : existingCatalog;
        const pendingFiles = field === 'gallery' ? galleryFiles : catalogFiles;
        const pendingPreviews = field === 'gallery' ? galleryPreviews : catalogPreviews;
        const setFiles = field === 'gallery' ? setGalleryFiles : setCatalogFiles;
        const setPreviews = field === 'gallery' ? setGalleryPreviews : setCatalogPreviews;

        const totalCount = existing.length + pendingFiles.length + arr.length;
        if (totalCount > 10) {
            setError(`You can only upload up to 10 photos total in the ${field}.`);
            return;
        }

        const newFiles = [...pendingFiles, ...arr];
        setFiles(newFiles);

        const newPreviews: string[] = [...pendingPreviews];
        let loadedCount = 0;

        arr.forEach(f => {
            const reader = new FileReader();
            reader.onload = e => {
                newPreviews.push(e.target?.result as string);
                loadedCount++;
                if (loadedCount === arr.length) {
                    setPreviews(newPreviews);
                }
            };
            reader.readAsDataURL(f);
        });
    };

    const removeImage = (index: number, field: 'gallery' | 'catalog') => {
        const existing = field === 'gallery' ? existingGallery : existingCatalog;
        const setExisting = field === 'gallery' ? setExistingGallery : setExistingCatalog;
        const setFiles = field === 'gallery' ? setGalleryFiles : setCatalogFiles;
        const setPreviews = field === 'gallery' ? setGalleryPreviews : setCatalogPreviews;

        if (index < existing.length) {
            setExisting(prev => prev.filter((_, i) => i !== index));
        } else {
            const adjustedIndex = index - existing.length;
            setFiles(prev => prev.filter((_, i) => i !== adjustedIndex));
            setPreviews(prev => prev.filter((_, i) => i !== adjustedIndex));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSuccess("");
        setError("");

        const fd = new FormData();

        Object.entries(form).forEach(([k, v]) => {
            if (k === 'businessHours') {
                fd.append(k, JSON.stringify(v));
            } else {
                fd.append(k, String(v));
            }
        });
        if (coverImageFile) fd.append('coverImage', coverImageFile);
        if (bannerImageFile) fd.append('bannerImage', bannerImageFile);

        // Send existing gallery/catalog paths to keep
        fd.append('existingGallery', JSON.stringify(existingGallery));
        fd.append('existingCatalog', JSON.stringify(existingCatalog));

        // Append new files
        galleryFiles.forEach(f => fd.append('gallery', f));
        catalogFiles.forEach(f => fd.append('catalog', f));
        if (aadhaarFile) fd.append('aadhaarCard', aadhaarFile);
        if (panFile) fd.append('ownerIdentityProof', panFile);
        if (estabFile) fd.append('establishmentProof', estabFile);

        let serviceFileIndex = 0;
        const mappedServices = services.map(s => {
            let imageStr = s.imagePreview ? s.imagePreview.replace(`${BASE_URL}/`, '') : '';
            if (s.imageFile) {
                fd.append('serviceImages', s.imageFile);
                imageStr = `new_file_${serviceFileIndex}`;
                serviceFileIndex++;
            }
            return { name: s.name, description: s.description, price: s.price, image: imageStr };
        });
        fd.append('servicesData', JSON.stringify(mappedServices));

        let productFileIndex = 0;
        const mappedProducts = products.map(p => {
            let imageStr = p.imagePreview ? p.imagePreview.replace(`${BASE_URL}/`, '') : '';
            if (p.imageFile) {
                fd.append('productImages', p.imageFile);
                imageStr = `new_file_${productFileIndex}`;
                productFileIndex++;
            }
            return { name: p.name, description: p.description, price: p.price, image: imageStr };
        });
        fd.append('productsData', JSON.stringify(mappedProducts));

        try {
            const res = await fetch(`${API_URL}/business/update-details`, {
                method: 'PUT',
                credentials: 'include',
                body: fd,
            });
            const data = await res.json();
            if (data.success) {
                const b = data.data;
                const isApproved = b.approvalStatus === 'approved';
                setSuccess(isApproved
                    ? "✅ Profile updated successfully! Your listing stays live. Our team has been notified of the changes."
                    : "✅ Profile updated! It will be reviewed by our team within 3 to 4 days."
                );

                // Update state with fresh data from server
                setBusiness(b);
                setExistingGallery(b.gallery || []);
                setExistingCatalog(Array.isArray(b.catalog) ? b.catalog : (b.catalog ? [b.catalog] : []));

                // Clear pending uploads
                setGalleryFiles([]);
                setGalleryPreviews([]);
                setCatalogFiles([]);
                setCatalogPreviews([]);
                setCoverImageFile(null);
                setBannerImageFile(null);

                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                setError(data.error || "Failed to update profile.");
            }
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    // Same "is this a Logistics-category business" heuristic used right after registration
    // (components/registration flow) — shown here too so a business that skipped the
    // one-time offer can still find and complete its Logistics Partner profile later.
    const isLogisticsBusiness = (() => {
        if (!business) return false;
        if (business.isLogisticsPartner) return true;
        const haystack = [business.businessCategory, business.customCategoryName, ...(business.subcategory || [])]
            .filter(Boolean).join(' ').toLowerCase();
        return haystack.includes('logistic') || haystack.includes('transport') || haystack.includes('courier') || haystack.includes('packers') || haystack.includes('mover') || haystack.includes('freight') || haystack.includes('shifting');
    })();

    // Sidebar: the first group mirrors the listing view; "Manage" holds the remaining editors.
    const tabs = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'contact', label: 'Contact', icon: Phone },
        { id: 'services', label: 'Core Specializations', icon: Briefcase },
        { id: 'hours', label: 'Hours & Status', icon: Clock },
        { id: 'media', label: 'Photos & Media', icon: ImageIcon },
        { id: 'reviews', label: 'Reviews', icon: MessageSquareText },
        { id: 'enquiries', label: 'Enquiries', icon: Inbox },
    ];
    const manageTabs = [
        { id: 'basic', label: 'Basic Info', icon: Building2 },
        { id: 'products', label: 'Products', icon: Package },
        /*
        ...(isFoodRelatedLocal(form.businessCategory) ? [
            { id: 'orders', label: 'Incoming Orders', icon: ShoppingBag },
            { id: 'bookings', label: 'Dine-in Bookings', icon: Calendar }
        ] : [])
        */
    ];
    const allTabs = [...tabs, ...manageTabs];
    const isEditTab = !['overview', 'reviews', 'enquiries', 'orders', 'bookings'].includes(activeTab);

    const completenessItems = [
        { label: 'Business description', done: !!form.description?.trim(), tab: 'basic' },
        { label: 'Category selected', done: !!form.businessCategory, tab: 'basic' },
        { label: 'Contact & address', done: !!form.primaryContactNumber && !!form.registeredOfficeAddress, tab: 'contact' },
        { label: 'At least one service or product', done: services.length > 0 || products.length > 0, tab: 'services' },
        { label: 'Business hours set', done: Object.values(form.businessHours).some((d: any) => d.isOpen), tab: 'hours' },
        { label: 'Cover photo', done: !!coverImagePreview, tab: 'media' },
        { label: 'Gallery photos', done: (existingGallery.length + galleryPreviews.length) > 0, tab: 'media' },
    ];
    const completenessDone = completenessItems.filter(i => i.done).length;
    const completenessPct = Math.round((completenessDone / completenessItems.length) * 100);
    const missingItems = completenessItems.filter(i => !i.done);

    if (loading) return (
        <div className="min-h-screen bg-white flex items-center justify-center">
            <Loader2 className="w-8 h-8 md:w-12 md:h-12 text-[#2563eb] animate-spin" />
        </div>
    );

    // If not authorized and not loading, we should have redirected.
    // But to be safe, return null if no business data and not loading.
    if (!business && !isAuthLoading) {
        return null;
    }

    // ─── Derived display data ───
    const displayName = form.brandName || form.businessName || business?.businessName || '';
    const address = form.registeredOfficeAddress || business?.gpsCoordinates?.address || '';
    const phone = form.primaryContactNumber;
    const whatsapp = form.officialWhatsAppNumber || form.primaryContactNumber;
    const whatsappDigits = (whatsapp || '').replace(/\D/g, '');
    const websiteHref = form.website ? (/^https?:\/\//i.test(form.website) ? form.website : `https://${form.website}`) : '';
    const photoCount = existingGallery.length + galleryPreviews.length;
    const keywordChips = form.keywords.split(',').map(k => k.trim()).filter(Boolean);
    const aboutChips = (keywordChips.length ? keywordChips : services.map(s => s.name).filter(Boolean)).slice(0, 4);
    const coverPhoto = bannerImagePreview || (existingGallery[0] ? `${BASE_URL}/${existingGallery[0]}` : '') || galleryPreviews[0] || '';
    const serviceArea = Array.isArray(business?.serviceAreas) && business.serviceAreas.length
        ? business.serviceAreas.join(', ')
        : [business?.city, business?.state].filter(Boolean).join(', ');

    const lat = business?.gpsCoordinates?.lat;
    const lng = business?.gpsCoordinates?.lng;
    const hasCoords = !!(lat && lng);
    const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const staticMapUrl = hasCoords && mapboxToken
        ? `https://api.mapbox.com/styles/v1/mapbox/light-v11/static/pin-l+2563eb(${lng},${lat})/${lng},${lat},14,0/600x300@2x?access_token=${mapboxToken}`
        : null;
    const mapQuery = hasCoords ? `${lat},${lng}` : encodeURIComponent(address);
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;
    const publicPath = business?._id ? `/business/${business._id}` : '';

    // Group consecutive open days that share identical slots, e.g. "Mon - Sat · 09:00 AM - 06:00 PM"
    const hoursGroups: { days: string; time: string }[] = [];
    {
        let groupStart = -1;
        let groupSig = '';
        const flush = (endIdx: number) => {
            if (groupStart < 0) return;
            const first = DAY_SHORT[DAY_KEYS[groupStart]];
            const last = DAY_SHORT[DAY_KEYS[endIdx]];
            const slots = (form.businessHours as any)[DAY_KEYS[groupStart]].slots as { open: string; close: string }[];
            const allDay = slots.length === 1 && isAllDaySlot(slots[0].open, slots[0].close);
            hoursGroups.push({
                days: groupStart === endIdx ? first : `${first} - ${last}`,
                time: allDay ? '24 Hours' : slots.map(s => `${fmt12(s.open)} - ${fmt12(s.close)}`).join(', '),
            });
        };
        DAY_KEYS.forEach((key, idx) => {
            const d = (form.businessHours as any)[key];
            const sig = d?.isOpen ? JSON.stringify(d.slots) : '';
            if (sig && sig === groupSig) return;
            flush(idx - 1);
            groupStart = sig ? idx : -1;
            groupSig = sig;
        });
        flush(DAY_KEYS.length - 1);
    }
    const isOpenNow = (() => {
        const now = new Date();
        const todayKey = DAY_KEYS[(now.getDay() + 6) % 7];
        const today = (form.businessHours as any)[todayKey];
        if (!today?.isOpen) return false;
        const mins = now.getHours() * 60 + now.getMinutes();
        return (today.slots || []).some((s: { open: string; close: string }) => {
            const o = toMinutes(s.open), c = toMinutes(s.close);
            return c > o ? mins >= o && mins < c : mins >= o || mins < c;
        });
    })();

    const tabCounts: Record<string, number> = {
        services: services.length,
        products: products.length,
        media: photoCount,
        reviews: reviewCount,
    };

    const copyValue = (key: string, value: string) => {
        if (!value) return;
        navigator.clipboard.writeText(value);
        setCopiedField(key);
        toast.success("Copied!");
        setTimeout(() => setCopiedField(null), 1800);
    };

    const handleShare = async () => {
        if (!publicPath) return;
        const url = `${window.location.origin}${publicPath}`;
        try {
            if (navigator.share) {
                await navigator.share({ title: displayName, text: `${displayName} on Pincode Partner`, url });
            } else {
                await navigator.clipboard.writeText(url);
                toast.success("Listing link copied!");
            }
        } catch { }
    };

    const goToTab = (id: string) => {
        setActiveTab(id);
        if (window.innerWidth < 1024) {
            document.getElementById('profile-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const SectionTitle = ({ icon: Icon, children, action }: { icon: any; children: React.ReactNode; action?: React.ReactNode }) => (
        <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="flex items-center gap-2.5 text-[17px] sm:text-lg font-black tracking-tight text-[#0d1d3a]">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(37,99,235,0.6),inset_0_1px_0_rgba(255,255,255,0.25)]">
                    <Icon size={16} className="text-white" />
                </span>
                {children}
            </h2>
            {action}
        </div>
    );

    const SaveBar = () => (
        <div className="sticky bottom-3 z-20 mt-8 -mx-2 sm:-mx-3 px-3 sm:px-4 py-3 rounded-2xl border border-slate-200/80 bg-white/90 backdrop-blur-md shadow-[0_12px_30px_-12px_rgba(13,29,58,0.3)] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5"><Shield size={13} className="text-[#2563eb]" /> Changes go live after you save.</p>
            <button
                type="submit"
                disabled={saving}
                className="h-11 px-7 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-60 disabled:translate-y-0"
            >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {saving ? 'Saving...' : 'Save Changes'}
            </button>
        </div>
    );

    const EnquiriesCard = () => (
        <div className={`${CARD} p-4 sm:p-5`}>
            <SectionTitle icon={Inbox}>Customer Enquiries</SectionTitle>
            {enquiriesLoading ? (
                <p className="py-8 text-center text-sm font-semibold text-slate-400">Loading enquiries...</p>
            ) : enquiries.length === 0 ? (
                <div className="mt-2 flex flex-col items-center justify-center text-center gap-2 py-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center">
                        <Inbox size={20} className="text-[#2563eb]" />
                    </div>
                    <p className="text-sm font-black text-[#0d1d3a]">No enquiries yet</p>
                    <p className="text-xs text-slate-500 font-medium max-w-xs">When a customer sends an enquiry from your public page, it will show up here.</p>
                </div>
            ) : (
                <ul className="space-y-3">
                    {enquiries.map((en: any) => (
                        <li key={en._id} className={`rounded-2xl border p-4 ${en.isRead ? 'border-slate-200 bg-white' : 'border-blue-200 bg-blue-50/50'}`}>
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="text-sm font-black text-[#0d1d3a]">
                                        {en.name}
                                        {!en.isRead && <span className="ml-2 rounded-full bg-[#2563eb] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">New</span>}
                                    </p>
                                    {en.item && <p className="text-xs font-bold text-[#2563eb] mt-0.5">About: {en.item}</p>}
                                </div>
                                <span className="text-[11px] font-semibold text-slate-400">
                                    {new Date(en.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600 whitespace-pre-line">{en.message}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <a href={`tel:${en.phone}`} className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1d4ed8]">
                                    <Phone size={13} /> {en.phone}
                                </a>
                                {en.email && (
                                    <a href={`mailto:${en.email}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-blue-300">
                                        {en.email}
                                    </a>
                                )}
                                {!en.isRead && (
                                    <button type="button" onClick={() => markEnquiryRead(en._id)} className="ml-auto text-xs font-bold text-slate-500 hover:text-[#2563eb] cursor-pointer">
                                        Mark as read
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );

    const ReviewsCard = () => (
        <div className={`${CARD} p-4 sm:p-5`}>
            <SectionTitle icon={ClipboardList}>Reviews &amp; Ratings</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)_auto] gap-4 sm:gap-6 items-center">
                <div className="p-4 rounded-2xl border border-slate-200/80 bg-white">
                    <p className="text-4xl font-black tracking-tight text-[#0d1d3a] leading-none">{averageRating.toFixed(1)}</p>
                    <div className="mt-2"><Stars value={averageRating} size={16} /></div>
                    <p className="mt-2 text-xs font-medium text-slate-500">Based on {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}</p>
                </div>
                <div className="space-y-1.5">
                    {ratingBreakdown.map(({ star, count }) => (
                        <div key={star} className="flex items-center gap-2.5 text-xs font-semibold text-slate-600">
                            <span className="w-7 flex items-center gap-0.5">{star}<Star size={10} className="fill-slate-300 text-slate-300" /></span>
                            <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div className="h-full rounded-full bg-[#2563eb]" style={{ width: `${reviewCount ? (count / reviewCount) * 100 : 0}%` }} />
                            </div>
                            <span className="w-5 text-right">{count}</span>
                        </div>
                    ))}
                </div>
                {publicPath && (
                    <a
                        href={publicPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="self-start sm:self-center inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-[#2563eb] text-[#2563eb] text-sm font-bold hover:bg-blue-50 transition-all"
                    >
                        <PencilLine size={15} /> Write a Review
                    </a>
                )}
            </div>

            {reviewCount === 0 ? (
                <div className="mt-5 flex flex-col items-center justify-center text-center gap-2 py-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center">
                        <MessageSquareText size={20} className="text-[#2563eb]" />
                    </div>
                    <p className="text-sm font-black text-[#0d1d3a]">No reviews yet</p>
                    <p className="text-xs text-slate-500 font-medium max-w-xs">Reviews from your customers will appear here once they start rating your business.</p>
                </div>
            ) : (
                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
                    {reviews.slice(0, 3).map((r, i) => (
                        <div key={i} className="p-4 rounded-2xl border border-slate-200/80 bg-white">
                            <div className="flex items-center gap-2.5 mb-2">
                                <span className="w-9 h-9 rounded-full bg-[#2563eb] text-white text-xs font-black flex items-center justify-center">
                                    {r.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-[#0d1d3a]">{r.name}</p>
                                    <Stars value={r.rating} size={12} />
                                </div>
                            </div>
                            <p className="text-[13px] text-slate-600 leading-relaxed">{r.comment}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const LocationCard = () => (
        <div className={`${CARD} p-4 sm:p-5`}>
            <h3 className="flex items-center gap-2 text-[15px] font-black tracking-tight text-[#0d1d3a] mb-3">
                <span className={`w-8 h-8 ${CHIP}`}><Navigation size={15} className="text-[#2563eb]" /></span> Location
            </h3>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="block relative h-36 rounded-xl overflow-hidden border border-slate-200 bg-[#eef3f9] group">
                {hasCoords ? (
                    <MapPreview lat={Number(lat)} lng={Number(lng)} fallbackSrc={staticMapUrl} className="w-full h-full group-hover:scale-105 transition-transform duration-500" />
                ) : (
                    <>
                        <div
                            className="absolute inset-0 opacity-70"
                            style={{
                                backgroundImage: "linear-gradient(rgba(148,163,184,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.25) 1px, transparent 1px)",
                                backgroundSize: "28px 28px",
                            }}
                        />
                        <div className="absolute left-0 right-0 top-1/2 h-3 bg-white/80 -rotate-6" />
                        <div className="absolute top-0 bottom-0 left-1/3 w-3 bg-white/80 rotate-12" />
                        <MapPin size={34} className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 text-[#2563eb] fill-[#2563eb]/20 drop-shadow-md" />
                    </>
                )}
                {displayName && (
                    <span className="absolute left-1/2 bottom-4 -translate-x-1/2 max-w-[85%] truncate px-3 py-1.5 rounded-lg bg-white shadow-md text-xs font-bold text-[#0d1d3a]">
                        {displayName}
                    </span>
                )}
            </a>
            <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 w-full h-11 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_8px_18px_-6px_rgba(37,99,235,0.6)] transition-all"
            >
                View on Maps <ExternalLink size={14} />
            </a>
            {address && (
                <p className="mt-3 flex items-start gap-2 text-[13px] text-slate-600 font-medium leading-snug">
                    <MapPin size={15} className="text-[#2563eb] shrink-0 mt-0.5" /> {address}
                </p>
            )}
        </div>
    );

    const QuickInfoCard = () => (
        <div className={`${CARD} p-4 sm:p-5`}>
            <h3 className="flex items-center gap-2 text-[15px] font-black tracking-tight text-[#0d1d3a] mb-3">
                <span className={`w-8 h-8 ${CHIP}`}><ClipboardList size={15} className="text-[#2563eb]" /></span> Quick Info
            </h3>
            <dl className="divide-y divide-slate-100">
                {[
                    { icon: Layers, label: 'Category', value: form.businessCategory },
                    { icon: Building2, label: 'Brand', value: form.brandName || form.businessName },
                    { icon: Globe, label: 'Website', value: form.website, href: websiteHref },
                    { icon: MapIcon, label: 'Service Area', value: serviceArea },
                ].map(({ icon: Icon, label, value, href }) => (
                    <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-3 py-2.5 px-2 -mx-2 rounded-lg text-[13px] hover:bg-slate-50 transition-colors">
                        <dt className="flex items-center gap-2 text-slate-600 font-semibold">
                            <span className={`w-7 h-7 !rounded-lg ${CHIP}`}><Icon size={14} className="text-[#2563eb]" /></span> {label}
                        </dt>
                        <dd className="font-semibold text-[#0d1d3a] break-words">
                            {value ? (href ? <a href={href} target="_blank" rel="noopener noreferrer" className="hover:text-[#2563eb] hover:underline">{value}</a> : value) : <span className="text-slate-400">—</span>}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );

    return (
        <div className="min-h-screen relative overflow-hidden bg-[#f5f8fc] text-[#0d1d3a] font-sans antialiased">
            {/* Soft background geometry */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.5]"
                style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.25) 1px, transparent 0)", backgroundSize: "22px 22px" }}
            />
            <div className="absolute top-[18%] -left-24 w-72 h-72 rounded-full bg-[#d2e2f0]/60 pointer-events-none" />
            <div className="absolute top-[24%] -left-10 w-36 h-36 rounded-full border-[12px] border-[#c0d5e8]/45 pointer-events-none" />
            <div className="absolute top-[55%] -right-24 w-80 h-80 rounded-full bg-[#d6e5f3]/60 pointer-events-none" />
            <div className="absolute bottom-24 -left-16 w-56 h-56 rounded-full bg-[#cee0f0]/50 pointer-events-none" />

            <div className="relative z-10 flex flex-col min-h-screen">
                <Navbar />
                <ShiftConfirmationPrompt />

                <main className="pt-20 sm:pt-24 pb-16 flex-1">
                    <div className="mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8">

                        {/* ═══ Header ═══ */}
                        <motion.section
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="group/header relative rounded-3xl overflow-hidden border border-slate-200/80 bg-white shadow-[0_18px_50px_-18px_rgba(13,29,58,0.28)]"
                        >
                            {/* Banner background (right side) */}
                            <div className="absolute inset-0 overflow-hidden">
                                {bannerImagePreview ? (
                                    <img src={bannerImagePreview} alt="" className="absolute inset-y-0 right-0 h-full w-full lg:w-[70%] object-cover scale-100 group-hover/header:scale-[1.03] transition-transform duration-[1.5s] ease-out" />
                                ) : (
                                    <div className="absolute inset-y-0 right-0 w-full lg:w-[70%] bg-gradient-to-br from-[#dbe8f7] via-[#c7dbf2] to-[#a9c6ea]">
                                        <div className="absolute -top-16 right-24 w-64 h-64 rounded-full bg-white/30" />
                                        <div className="absolute -bottom-24 right-4 w-72 h-72 rounded-full border-[18px] border-white/30" />
                                        <div
                                            className="absolute inset-0 opacity-[0.18]"
                                            style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }}
                                        />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-b lg:bg-gradient-to-r from-white via-white/90 lg:via-white/85 to-white/40 lg:to-white/0" />
                            </div>

                            <div className="relative p-4 sm:p-6 lg:p-7">
                                {/* Top row */}
                                <div className="flex items-center justify-between gap-3 mb-4">
                                    <button
                                        type="button"
                                        onClick={() => router.back()}
                                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#2563eb] shadow-sm transition-colors"
                                    >
                                        <ArrowLeft size={14} /> Back
                                    </button>
                                    <div className="flex items-center gap-2 flex-wrap justify-end">
                                        <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border bg-white/90 ${business?.approvalStatus === 'approved' ? 'text-emerald-700 border-emerald-200' : 'text-amber-700 border-amber-200'}`}>
                                            {business?.approvalStatus === 'approved' ? 'Approved' : 'Pending Review'}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => bannerRef.current?.click()}
                                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white/90 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#2563eb] shadow-sm transition-colors"
                                        >
                                            <Camera size={13} /> <span className="hidden sm:inline">{bannerImagePreview ? 'Change Banner' : 'Add Banner'}</span>
                                        </button>
                                        {publicPath && (
                                            <a
                                                href={publicPath}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white/90 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#2563eb] shadow-sm transition-colors"
                                            >
                                                <ExternalLink size={13} /> <span className="hidden sm:inline">Public Listing</span>
                                            </a>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col xl:flex-row xl:items-center gap-5 xl:gap-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 flex-1 min-w-0">
                                        {/* Logo */}
                                        <div className="relative shrink-0 self-start sm:self-center">
                                            <div className="p-[3px] rounded-[1.25rem] bg-gradient-to-br from-[#60a5fa] via-white to-[#2563eb] shadow-[0_16px_34px_-12px_rgba(37,99,235,0.55)]">
                                                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-2 flex items-center justify-center overflow-hidden">
                                                    {coverImagePreview
                                                        ? <img src={coverImagePreview} className="w-full h-full object-contain rounded-xl" alt={displayName} />
                                                        : <Building2 size={40} className="text-[#2563eb]/60" />}
                                                </div>
                                            </div>
                                            {isOpenNow && (
                                                <span className="absolute -top-1.5 -left-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold border-2 border-white shadow-md">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Open
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => headerCoverRef.current?.click()}
                                                aria-label="Change logo"
                                                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-[#2563eb] text-white border-2 border-white flex items-center justify-center shadow-md hover:bg-[#1d4ed8] transition"
                                            >
                                                <Camera size={14} />
                                            </button>
                                            <input ref={headerCoverRef} type="file" accept="image/*" className="hidden"
                                                onChange={e => handleFileChange(e.target.files?.[0] || null, setCoverImageFile, setCoverImagePreview)} />
                                        </div>

                                        {/* Name, address, actions */}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2.5 flex-wrap">
                                                <h1 className="text-2xl sm:text-[30px] font-black tracking-tight leading-tight text-[#0d1d3a] break-words">
                                                    {displayName}
                                                </h1>
                                                {business?.isVerified && (
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563eb] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
                                                        <BadgeCheck size={14} className="fill-emerald-500 text-white" /> Verified Business
                                                    </span>
                                                )}
                                                {business?.subscriptionStatus !== 'active' && (
                                                    <SubscriptionButton
                                                        businessId={business?._id}
                                                        planType={business?.planType}
                                                        onSuccess={() => window.location.reload()}
                                                    />
                                                )}
                                            </div>
                                            {address && (
                                                <p className="mt-1.5 flex items-start gap-1.5 text-sm text-slate-600 font-medium">
                                                    <MapPin size={16} className="text-slate-500 shrink-0 mt-0.5" /> <span className="line-clamp-2">{address}</span>
                                                </p>
                                            )}
                                            <div className="mt-4 flex flex-wrap gap-2 sm:gap-2.5">
                                                <a
                                                    href={phone ? `tel:${phone}` : undefined}
                                                    className="inline-flex items-center gap-2 h-11 px-4 sm:px-5 rounded-xl bg-gradient-to-b from-[#3b82f6] to-[#2563eb] hover:to-[#1d4ed8] text-white text-sm font-bold shadow-[0_8px_18px_-6px_rgba(37,99,235,0.6),inset_0_1px_0_rgba(255,255,255,0.25)] hover:-translate-y-0.5 active:scale-95 transition-all"
                                                >
                                                    <Phone size={16} /> Call Now
                                                </a>
                                                <a
                                                    href={whatsappDigits ? `https://wa.me/${whatsappDigits}` : undefined}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 h-11 px-4 sm:px-5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100 text-sm font-bold shadow-[0_6px_14px_-8px_rgba(16,185,129,0.5)] hover:-translate-y-0.5 active:scale-95 transition-all"
                                                >
                                                    <MessageCircle size={16} /> WhatsApp
                                                </a>
                                                <a
                                                    href={directionsUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 h-11 px-4 sm:px-5 rounded-xl bg-white/95 border border-slate-200 text-[#0d1d3a] hover:border-blue-200 hover:text-[#2563eb] text-sm font-bold shadow-[0_6px_14px_-8px_rgba(15,23,42,0.25)] hover:-translate-y-0.5 active:scale-95 transition-all"
                                                >
                                                    <MapPin size={16} /> Direction
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={handleShare}
                                                    className="inline-flex items-center gap-2 h-11 px-4 sm:px-5 rounded-xl bg-white/95 border border-slate-200 text-[#0d1d3a] hover:border-blue-200 hover:text-[#2563eb] text-sm font-bold shadow-[0_6px_14px_-8px_rgba(15,23,42,0.25)] hover:-translate-y-0.5 active:scale-95 transition-all"
                                                >
                                                    <Share2 size={16} /> Share
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Rating + stats */}
                                    <div className="grid grid-cols-3 sm:grid-cols-[auto_repeat(3,minmax(0,1fr))] xl:flex gap-2 sm:gap-3 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => goToTab('reviews')}
                                            className="col-span-3 sm:col-span-1 flex items-center gap-4 px-5 py-3.5 rounded-2xl bg-white/95 backdrop-blur border border-slate-200 shadow-[0_10px_24px_-12px_rgba(13,29,58,0.3)] hover:-translate-y-1 hover:border-amber-200 hover:shadow-[0_16px_30px_-14px_rgba(245,158,11,0.45)] transition-all text-left"
                                        >
                                            <span className="text-3xl sm:text-4xl font-black tracking-tight text-[#0d1d3a]">{averageRating.toFixed(1)}</span>
                                            <div>
                                                <Stars value={averageRating} size={18} />
                                                <p className="mt-1 text-xs font-semibold text-slate-500">({reviewCount} Reviews)</p>
                                            </div>
                                        </button>
                                        {[
                                            { value: services.length, label: 'Services', tab: 'services', icon: Briefcase },
                                            { value: products.length, label: 'Products', tab: 'products', icon: Package },
                                            { value: photoCount, label: 'Photos', tab: 'media', icon: ImageIcon },
                                        ].map(s => (
                                            <button
                                                key={s.label}
                                                type="button"
                                                onClick={() => goToTab(s.tab)}
                                                className="group/stat xl:w-[88px] flex flex-col items-center justify-center py-3 rounded-2xl bg-white/95 backdrop-blur border border-slate-200 shadow-[0_10px_24px_-12px_rgba(13,29,58,0.3)] hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_16px_30px_-14px_rgba(37,99,235,0.45)] transition-all"
                                            >
                                                <s.icon size={14} className="mb-1 text-slate-400 group-hover/stat:text-[#2563eb] transition-colors" />
                                                <span className="text-xl sm:text-2xl font-black text-[#0d1d3a] leading-none">{s.value}</span>
                                                <span className="mt-1.5 text-xs font-semibold text-slate-500">{s.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <input ref={bannerRef} type="file" accept="image/*" className="hidden"
                                onChange={e => handleFileChange(e.target.files?.[0] || null, setBannerImageFile, setBannerImagePreview)} />
                        </motion.section>

                        {/* Success / Error banners */}
                        {success && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                                className="mt-5 flex items-start gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-2xl">
                                <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
                                <p className="text-sm font-medium">{success}</p>
                            </motion.div>
                        )}
                        {error && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                                className="mt-5 flex items-start gap-3 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-2xl">
                                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                                <p className="text-sm font-medium">{error}</p>
                            </motion.div>
                        )}

                        <form onSubmit={handleSubmit} className="mt-5 sm:mt-6">
                            {/* Unsaved logo/banner changes made from the header */}
                            {!isEditTab && (coverImageFile || bannerImageFile) && (
                                <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-blue-50 border border-blue-200">
                                    <p className="text-sm font-semibold text-[#1d4ed8] flex items-center gap-2">
                                        <Camera size={16} /> New {coverImageFile && bannerImageFile ? 'logo and banner' : coverImageFile ? 'logo' : 'banner'} selected — save to publish.
                                    </p>
                                    <button type="submit" disabled={saving} className="h-10 px-5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60">
                                        {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save
                                    </button>
                                </div>
                            )}

                            <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_300px] gap-5 items-start">

                                {/* ═══ Sidebar ═══ */}
                                <aside className="lg:sticky lg:top-24 space-y-4">
                                    {/* Mobile: horizontal pills */}
                                    <div className="lg:hidden -mx-3 px-3 overflow-x-auto">
                                        <div className="flex gap-2 w-max pb-1">
                                            {allTabs.map(t => (
                                                <button
                                                    key={t.id}
                                                    type="button"
                                                    onClick={() => setActiveTab(t.id)}
                                                    className={`inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-bold whitespace-nowrap border transition-all ${activeTab === t.id
                                                        ? 'bg-[#2563eb] border-[#2563eb] text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.55)]'
                                                        : 'bg-white border-slate-200 text-slate-600'
                                                        }`}
                                                >
                                                    <t.icon size={15} /> {t.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Desktop nav */}
                                    <nav className={`${CARD} p-2 hidden lg:block`}>
                                        {[...tabs, { id: '__manage', label: '', icon: null as any }, ...manageTabs].map(t => {
                                            if (t.id === '__manage') {
                                                return <p key={t.id} className="px-4 pt-4 pb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Manage</p>;
                                            }
                                            const active = activeTab === t.id;
                                            const count = tabCounts[t.id];
                                            return (
                                                <button
                                                    key={t.id}
                                                    type="button"
                                                    onClick={() => setActiveTab(t.id)}
                                                    className={`group/nav relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${active
                                                        ? 'bg-gradient-to-r from-[#2563eb] to-[#3b82f6] text-white shadow-[0_10px_20px_-8px_rgba(37,99,235,0.7)]'
                                                        : 'text-slate-700 hover:bg-blue-50/70 hover:text-[#2563eb] hover:translate-x-0.5'
                                                        }`}
                                                >
                                                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${active ? 'bg-white/20' : 'bg-slate-100 group-hover/nav:bg-white'}`}>
                                                        <t.icon size={17} className={active ? 'text-white' : 'text-slate-600 group-hover/nav:text-[#2563eb]'} />
                                                    </span>
                                                    <span className="flex-1 text-left">{t.label}</span>
                                                    {count !== undefined && (
                                                        <span className={`min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                                            {count}
                                                        </span>
                                                    )}
                                                    {active && count === undefined && <ChevronRight size={16} className="text-white/80" />}
                                                </button>
                                            );
                                        })}
                                    </nav>

                                    {/* Profile strength */}
                                    {completenessPct < 100 && (
                                        <div className={`${CARD} p-4 hidden lg:block`}>
                                            <div className="flex items-center justify-between mb-2">
                                                <p className="flex items-center gap-1.5 text-sm font-black text-[#0d1d3a]"><ListChecks size={15} className="text-[#2563eb]" /> Profile Strength</p>
                                                <span className="text-xs font-black text-[#2563eb]">{completenessPct}%</span>
                                            </div>
                                            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${completenessPct}%` }}
                                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                                    className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#2563eb]"
                                                />
                                            </div>
                                            <div className="mt-3 space-y-1.5">
                                                {missingItems.map(item => (
                                                    <button
                                                        key={item.label}
                                                        type="button"
                                                        onClick={() => setActiveTab(item.tab)}
                                                        className="w-full flex items-center gap-2 text-left text-[12px] font-semibold text-amber-700 hover:text-[#2563eb] transition-colors"
                                                    >
                                                        <Sparkles size={12} className="shrink-0" /> {item.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Logistics Partner profile — only for Logistics-category businesses */}
                                    {isLogisticsBusiness && (
                                        <div className={`${CARD} p-4`}>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shrink-0">
                                                    <Truck size={16} />
                                                </span>
                                                <p className="text-sm font-black text-[#0d1d3a]">Logistics Partner</p>
                                            </div>
                                            <p className="text-[12px] text-slate-500 font-medium mb-3">
                                                {business?.logisticsProfileStatus === 'submitted'
                                                    ? 'Your logistics services, fleet and pricing are live.'
                                                    : 'Add your services, fleet, routes and pricing to get listed.'}
                                            </p>
                                            <div className="space-y-2">
                                                <Link
                                                    href="/register/logistics"
                                                    className="w-full flex items-center justify-center gap-1.5 h-9 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors"
                                                >
                                                    {business?.logisticsProfileStatus === 'submitted' ? 'Edit Logistics Profile' : 'Complete Logistics Profile'}
                                                </Link>
                                                {business?.logisticsProfileStatus === 'submitted' && (
                                                    <Link
                                                        href={`/business/${business._id}`}
                                                        className="w-full flex items-center justify-center gap-1.5 h-9 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors"
                                                    >
                                                        View my listing <ExternalLink size={13} />
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </aside>

                                {/* ═══ Main content ═══ */}
                                <motion.div
                                    key={activeTab}
                                    id="profile-content"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, ease: "easeOut" }}
                                    className="min-w-0 scroll-mt-24 space-y-5"
                                >
                                    {activeTab === 'overview' && (
                                        <>
                                            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
                                                {/* About Business */}
                                                <div className={`${CARD} p-4 sm:p-5`}>
                                                    <SectionTitle icon={Briefcase}>About Business</SectionTitle>
                                                    {form.description ? (
                                                        <p className={`text-sm text-slate-600 leading-relaxed ${descExpanded ? '' : 'line-clamp-4'}`}>
                                                            <span className="font-semibold text-[#0d1d3a]">{displayName}</span> {form.description}
                                                        </p>
                                                    ) : (
                                                        <p className="text-sm text-slate-400 font-medium">
                                                            No description yet.{' '}
                                                            <button type="button" onClick={() => setActiveTab('basic')} className="text-[#2563eb] font-bold hover:underline">Add one</button>
                                                        </p>
                                                    )}
                                                    {aboutChips.length > 0 && (
                                                        <div className="mt-4 flex flex-wrap gap-2">
                                                            {aboutChips.map(chip => (
                                                                <span key={chip} className="px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-[13px] font-semibold text-[#1d4ed8] hover:bg-[#2563eb] hover:text-white hover:border-[#2563eb] transition-colors cursor-default">{chip}</span>
                                                            ))}
                                                        </div>
                                                    )}
                                                    {form.description && form.description.length > 220 && (
                                                        <button type="button" onClick={() => setDescExpanded(v => !v)} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#2563eb] hover:underline">
                                                            {descExpanded ? 'Show less' : 'Read more'} <ChevronDown size={15} className={`transition-transform ${descExpanded ? 'rotate-180' : ''}`} />
                                                        </button>
                                                    )}

                                                    {/* Business Details */}
                                                    <div className="mt-5 p-3 sm:p-4 rounded-2xl border border-slate-200/80 bg-white">
                                                        <h3 className="flex items-center gap-2 text-base font-black tracking-tight text-[#0d1d3a] mb-3">
                                                            <Briefcase size={17} className="text-[#2563eb]" /> Business Details
                                                        </h3>
                                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                            {[
                                                                { icon: Layers, label: 'Category', value: form.businessCategory },
                                                                { icon: MapPin, label: 'Brand Name', value: form.brandName || form.businessName },
                                                                { icon: Globe, label: 'Website', value: form.website, href: websiteHref },
                                                            ].map(({ icon: Icon, label, value, href }) => (
                                                                <div key={label} className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200/80 bg-white min-w-0 hover:border-blue-200 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_-12px_rgba(37,99,235,0.4)] transition-all">
                                                                    <span className={`w-9 h-9 ${CHIP}`}><Icon size={16} className="text-[#2563eb]" /></span>
                                                                    <div className="min-w-0">
                                                                        <p className="text-[11px] font-semibold text-slate-500">{label}</p>
                                                                        <p className="text-[13px] font-semibold text-[#0d1d3a] truncate">
                                                                            {value ? (href ? <a href={href} target="_blank" rel="noopener noreferrer" className="hover:text-[#2563eb] hover:underline">{value}</a> : value) : <span className="text-slate-400">—</span>}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Cover photo + contact */}
                                                <div className="space-y-4">
                                                    <div className="group/cover relative h-44 rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-br from-[#dbe8f7] to-[#a9c6ea] shadow-[0_10px_28px_-12px_rgba(13,29,58,0.35)]">
                                                        {coverPhoto && <img src={coverPhoto} alt="Cover" className="absolute inset-0 w-full h-full object-cover group-hover/cover:scale-105 transition-transform duration-700" />}
                                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1d3a]/35 via-transparent to-transparent" />
                                                        <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-[#0d1d3a]/80 text-white text-[11px] font-bold">Cover Photo</span>
                                                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-2xl bg-white shadow-[0_14px_30px_-10px_rgba(13,29,58,0.5)] ring-4 ring-white/40 p-1.5 flex items-center justify-center group-hover/cover:-translate-y-[55%] transition-transform duration-500">
                                                            {coverImagePreview
                                                                ? <img src={coverImagePreview} alt="" className="w-full h-full object-contain rounded-xl" />
                                                                : <Building2 size={30} className="text-[#2563eb]/60" />}
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => setActiveTab('media')}
                                                            className="absolute left-2.5 bottom-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d1d3a]/80 hover:bg-[#0d1d3a] text-white text-xs font-bold transition-colors"
                                                        >
                                                            <ImageIcon size={14} /> View Gallery
                                                        </button>
                                                    </div>

                                                    <div className={`${CARD} p-4`}>
                                                        <div className="space-y-1">
                                                            {[
                                                                { key: 'phone', icon: Phone, value: phone, href: phone ? `tel:${phone}` : '' },
                                                                { key: 'email', icon: Mail, value: form.officialEmailAddress, href: form.officialEmailAddress ? `mailto:${form.officialEmailAddress}` : '' },
                                                            ].map(({ key, icon: Icon, value, href }) => (
                                                                <div key={key} className="flex items-center gap-3 py-2 px-1.5 -mx-1.5 rounded-xl hover:bg-slate-50 transition-colors">
                                                                    <span className={`w-9 h-9 ${CHIP}`}><Icon size={16} className="text-[#2563eb]" /></span>
                                                                    {value ? (
                                                                        <a href={href} className="flex-1 min-w-0 truncate text-sm font-semibold text-[#0d1d3a] hover:text-[#2563eb]">{value}</a>
                                                                    ) : (
                                                                        <span className="flex-1 text-sm font-medium text-slate-400">Not added</span>
                                                                    )}
                                                                    {value && (
                                                                        <button type="button" onClick={() => copyValue(key, value)} aria-label={`Copy ${key}`} className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563eb] hover:bg-slate-50 transition-colors">
                                                                            {copiedField === key ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <div className="mt-2 pt-3 border-t border-slate-100 flex items-start gap-3">
                                                            <span className={`w-9 h-9 ${CHIP}`}><Clock size={16} className="text-[#2563eb]" /></span>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-black text-[#0d1d3a]">Business Hours</p>
                                                                {hoursGroups.length ? hoursGroups.slice(0, 2).map(g => (
                                                                    <div key={g.days} className="mt-1">
                                                                        <p className="text-[13px] font-semibold text-slate-600">{g.days}</p>
                                                                        <p className="text-[13px] font-semibold text-slate-600">{g.time}</p>
                                                                    </div>
                                                                )) : <p className="mt-1 text-[13px] font-semibold text-slate-400">Closed all week</p>}
                                                            </div>
                                                            <span className={`self-center px-3 py-1 rounded-full text-xs font-bold border ${isOpenNow ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-600 border-red-200'}`}>
                                                                {isOpenNow ? 'Open' : 'Closed'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <a
                                                        href={directionsUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="w-full h-12 rounded-xl bg-gradient-to-b from-[#3b82f6] to-[#2563eb] hover:to-[#1d4ed8] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_10px_22px_-8px_rgba(37,99,235,0.65),inset_0_1px_0_rgba(255,255,255,0.25)] hover:-translate-y-0.5 active:scale-[0.98] transition-all"
                                                    >
                                                        <MapPin size={17} /> Get Directions
                                                    </a>
                                                </div>
                                            </div>

                                            <ReviewsCard />
                                        </>
                                    )}

                                    {activeTab === 'reviews' && <ReviewsCard />}
                                    {activeTab === 'enquiries' && <EnquiriesCard />}

                                    {/* ─── Basic Info ─── */}
                                    {activeTab === 'basic' && (
                                        <div className={`${CARD} p-4 sm:p-6`}>
                                            <SectionTitle icon={Building2}>Basic Information</SectionTitle>
                                            <div className="space-y-5">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className={LABEL}>Business Name *</label>
                                                        <input value={form.businessName} onChange={e => setForm({ ...form, businessName: e.target.value })} className={INPUT} required />
                                                    </div>
                                                    <div>
                                                        <label className={LABEL}>Brand Name</label>
                                                        <input value={form.brandName} onChange={e => setForm({ ...form, brandName: e.target.value })} className={INPUT} />
                                                    </div>
                                                    <div className="relative" ref={catRef}>
                                                        <label className={LABEL}>Category *</label>
                                                        <div
                                                            onClick={() => setIsCatOpen(!isCatOpen)}
                                                            className={`${INPUT} cursor-pointer flex items-center justify-between`}
                                                        >
                                                            <span className={form.businessCategory ? 'text-[#0d1d3a]' : 'text-slate-400'}>
                                                                {form.businessCategory || 'Select category'}
                                                            </span>
                                                            <ChevronDown size={15} className={`text-slate-400 transition-transform ${isCatOpen ? 'rotate-180' : ''}`} />
                                                        </div>

                                                        {isCatOpen && (
                                                            <div className="absolute z-[100] mt-2 w-full rounded-xl border border-slate-200 bg-white shadow-[0_20px_50px_-16px_rgba(13,29,58,0.35)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                                                <div className="p-2 border-b border-slate-100">
                                                                    <div className="relative">
                                                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                                                        <input
                                                                            type="text"
                                                                            autoFocus
                                                                            placeholder="Search categories..."
                                                                            value={searchTerm}
                                                                            onChange={(e) => setSearchTerm(e.target.value)}
                                                                            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-4 text-xs text-[#0d1d3a] outline-none focus:border-blue-400"
                                                                        />
                                                                    </div>
                                                                </div>
                                                                <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                                                    {filteredCategories.length > 0 ? (
                                                                        filteredCategories.map(c => (
                                                                            <div
                                                                                key={c}
                                                                                onClick={() => {
                                                                                    setForm({ ...form, businessCategory: c });
                                                                                    setIsCatOpen(false);
                                                                                    setSearchTerm("");
                                                                                }}
                                                                                className={`px-4 py-2.5 text-sm cursor-pointer transition-colors flex items-center justify-between ${form.businessCategory === c
                                                                                    ? 'bg-[#2563eb] text-white'
                                                                                    : 'text-[#0d1d3a] hover:bg-blue-50'
                                                                                    }`}
                                                                            >
                                                                                {c}
                                                                                {form.businessCategory === c && <CheckCircle2 size={14} />}
                                                                            </div>
                                                                        ))
                                                                    ) : (
                                                                        <div className="px-4 py-8 text-center text-xs text-slate-400">
                                                                            No categories found
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <label className={LABEL}>Website</label>
                                                        <input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} className={INPUT} placeholder="example.com" />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className={LABEL}>Description</label>
                                                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4}
                                                        className={TEXTAREA}
                                                        placeholder="Tell customers about your business..." />
                                                </div>
                                                <div>
                                                    <label className={LABEL}>Why choose us</label>
                                                    <textarea value={form.whyChooseUs} onChange={e => setForm({ ...form, whyChooseUs: e.target.value })} rows={4}
                                                        className={TEXTAREA}
                                                        placeholder="What makes your business special? Experience, quality, pricing, service promise..." />
                                                </div>
                                                <div>
                                                    <label className={LABEL}>Keywords <span className="normal-case tracking-normal font-semibold text-slate-400">(comma separated)</span></label>
                                                    <input value={form.keywords} onChange={e => setForm({ ...form, keywords: e.target.value })} className={INPUT} placeholder="e.g. IT services, software, web design" />
                                                </div>
                                            </div>
                                            <SaveBar />
                                        </div>
                                    )}

                                    {/* ─── Contact ─── */}
                                    {activeTab === 'contact' && (
                                        <div className={`${CARD} p-4 sm:p-6`}>
                                            <SectionTitle icon={Phone}>Contact Details</SectionTitle>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className={LABEL}>Primary Contact *</label>
                                                    <input type="tel" value={form.primaryContactNumber} onChange={e => setForm({ ...form, primaryContactNumber: e.target.value })} className={INPUT} required />
                                                </div>
                                                <div>
                                                    <label className={LABEL}>WhatsApp Number</label>
                                                    <input type="tel" value={form.officialWhatsAppNumber} onChange={e => setForm({ ...form, officialWhatsAppNumber: e.target.value })} className={INPUT} />
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className={LABEL}>Official Email *</label>
                                                    <input value={form.officialEmailAddress} type="email" onChange={e => setForm({ ...form, officialEmailAddress: e.target.value })} className={INPUT} required />
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className={LABEL}>Registered Office Address *</label>
                                                    <textarea value={form.registeredOfficeAddress} onChange={e => setForm({ ...form, registeredOfficeAddress: e.target.value })} rows={3}
                                                        className={TEXTAREA}
                                                        required placeholder="Full business address..." />
                                                </div>
                                            </div>
                                            <SaveBar />
                                        </div>
                                    )}

                                    {/* ─── Core Specializations ─── */}
                                    {activeTab === 'services' && (
                                        <div className={`${CARD} p-4 sm:p-6`}>
                                            <SectionTitle
                                                icon={Briefcase}
                                                action={
                                                    <button type="button" onClick={() => setServices([...services, { name: '', description: '', price: '' }])} className={OUTLINE_BTN}>
                                                        <Plus size={15} /> Add Module
                                                    </button>
                                                }
                                            >
                                                Core Specializations
                                            </SectionTitle>

                                            {services.length === 0 ? (
                                                <div className="text-center py-10 border border-dashed border-slate-300 rounded-2xl bg-slate-50/60">
                                                    <Briefcase size={32} className="mx-auto mb-3 text-slate-300" />
                                                    <p className="text-sm font-bold text-slate-600">No specializations added.</p>
                                                    <p className="text-xs mt-1 text-slate-500">Add your core services to auto-populate your digital terminal.</p>
                                                </div>
                                            ) : (
                                                <div className="grid gap-4">
                                                    {services.map((s, idx) => (
                                                        <div key={idx} className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/50 relative">
                                                            <button title="Remove" type="button" onClick={() => setServices(services.filter((_, i) => i !== idx))} className="absolute top-3 right-3 p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"><X size={16} /></button>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                <div>
                                                                    <label className={LABEL}>Module/Service Name</label>
                                                                    <input value={s.name} onChange={e => { const ns = [...services]; ns[idx].name = e.target.value; setServices(ns); }} className={INPUT} placeholder="e.g. Web Development" />
                                                                </div>
                                                                <div>
                                                                    <label className={LABEL}>Price <span className="normal-case tracking-normal font-semibold text-slate-400">(optional)</span></label>
                                                                    <input value={s.price || ''} onChange={e => { const ns = [...services]; ns[idx].price = e.target.value; setServices(ns); }} className={INPUT} placeholder="e.g. 999" />
                                                                </div>
                                                                <div className="md:col-span-2">
                                                                    <label className={LABEL}>Description (Short)</label>
                                                                    <textarea value={s.description} onChange={e => { const ns = [...services]; ns[idx].description = e.target.value; setServices(ns); }} rows={2} className={TEXTAREA} placeholder="Brief explanation of this integration/service..." />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            <SaveBar />
                                        </div>
                                    )}

                                    {/* ─── Products ─── */}
                                    {activeTab === 'products' && (
                                        <div className={`${CARD} p-4 sm:p-6`}>
                                            <SectionTitle
                                                icon={Package}
                                                action={
                                                    <button type="button" onClick={() => setProducts([...products, { name: '', description: '', price: '' }])} className={OUTLINE_BTN}>
                                                        <Plus size={15} /> Add Product
                                                    </button>
                                                }
                                            >
                                                Products
                                            </SectionTitle>

                                            {products.length === 0 ? (
                                                <div className="text-center py-10 border border-dashed border-slate-300 rounded-2xl bg-slate-50/60">
                                                    <Package size={32} className="mx-auto mb-3 text-slate-300" />
                                                    <p className="text-sm font-bold text-slate-600">No products added.</p>
                                                    <p className="text-xs mt-1 text-slate-500">Showcase what you sell so customers can browse before they visit.</p>
                                                </div>
                                            ) : (
                                                <div className="grid gap-4">
                                                    {products.map((p, idx) => (
                                                        <div key={idx} className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/50 relative">
                                                            <button title="Remove" type="button" onClick={() => setProducts(products.filter((_, i) => i !== idx))} className="absolute top-3 right-3 p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"><X size={16} /></button>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                <div>
                                                                    <label className={LABEL}>Product Name</label>
                                                                    <input value={p.name} onChange={e => { const np = [...products]; np[idx].name = e.target.value; setProducts(np); }} className={INPUT} placeholder="e.g. Premium Widget" />
                                                                </div>
                                                                <div>
                                                                    <label className={LABEL}>Price <span className="normal-case tracking-normal font-semibold text-slate-400">(optional)</span></label>
                                                                    <input value={p.price || ''} onChange={e => { const np = [...products]; np[idx].price = e.target.value; setProducts(np); }} className={INPUT} placeholder="e.g. 499" />
                                                                </div>
                                                                <div className="md:col-span-2">
                                                                    <label className={LABEL}>Description (Short)</label>
                                                                    <textarea value={p.description} onChange={e => { const np = [...products]; np[idx].description = e.target.value; setProducts(np); }} rows={2} className={TEXTAREA} placeholder="What makes this product worth buying..." />
                                                                </div>
                                                                <div className="md:col-span-2 flex items-center gap-4">
                                                                    <ImagePreview src={p.imagePreview} alt={p.name || `Product ${idx + 1}`} className="w-20 h-20 shrink-0" />
                                                                    <div>
                                                                        <input
                                                                            id={`product-image-${idx}`}
                                                                            type="file" accept="image/*" className="hidden"
                                                                            onChange={e => {
                                                                                const file = e.target.files?.[0] || null;
                                                                                if (!file) return;
                                                                                const reader = new FileReader();
                                                                                reader.onload = ev => {
                                                                                    const np = [...products];
                                                                                    np[idx].imageFile = file;
                                                                                    np[idx].imagePreview = ev.target?.result as string;
                                                                                    setProducts(np);
                                                                                };
                                                                                reader.readAsDataURL(file);
                                                                            }}
                                                                        />
                                                                        <label htmlFor={`product-image-${idx}`} className={`${OUTLINE_BTN} cursor-pointer`}>
                                                                            <Upload size={14} /> {p.imagePreview ? 'Change Photo' : 'Upload Photo'}
                                                                        </label>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            <SaveBar />
                                        </div>
                                    )}

                                    {/* ─── Hours ─── */}
                                    {activeTab === 'hours' && (
                                        <div className={`${CARD} p-4 sm:p-6`}>
                                            <SectionTitle
                                                icon={Clock}
                                                action={
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${isOpenNow ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-600 border-red-200'}`}>
                                                        {isOpenNow ? 'Open now' : 'Closed now'}
                                                    </span>
                                                }
                                            >
                                                Business Hours
                                            </SectionTitle>

                                            <div className="space-y-3">
                                                {Object.entries(form.businessHours).map(([day, data]) => (
                                                    <div key={day} className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${data.isOpen ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-200 opacity-70'}`}>
                                                        <div className="flex items-center justify-between gap-3">
                                                            <div className="flex items-center gap-2.5">
                                                                <span className={`w-2 h-2 rounded-full ${data.isOpen ? 'bg-[#2563eb]' : 'bg-slate-300'}`} />
                                                                <span className={`text-sm font-bold capitalize ${data.isOpen ? 'text-[#0d1d3a]' : 'text-slate-500'}`}>{day}</span>
                                                            </div>
                                                            <div className="flex items-center gap-3 sm:gap-4">
                                                                {data.isOpen && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => copyToAllHours(day)}
                                                                        className="text-[11px] font-bold text-[#2563eb] hover:underline flex items-center gap-1"
                                                                    >
                                                                        <Copy size={11} /> <span className="hidden sm:inline">Copy to all</span>
                                                                    </button>
                                                                )}
                                                                <div className="flex items-center gap-2">
                                                                    <span className={`text-[11px] font-bold ${data.isOpen ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                                        {data.isOpen ? 'Open' : 'Closed'}
                                                                    </span>
                                                                    <Switch
                                                                        checked={data.isOpen}
                                                                        onCheckedChange={() => handleToggleDay(day)}
                                                                        className="data-[state=checked]:bg-[#2563eb] data-[state=unchecked]:bg-slate-200"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {data.isOpen && (
                                                            <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                                                                {data.slots.map((slot, idx) => (
                                                                    <div key={idx} className="flex items-center gap-2">
                                                                        <div className="flex-1 grid grid-cols-2 gap-2">
                                                                            <input
                                                                                type="time"
                                                                                value={slot.open}
                                                                                onChange={(e) => handleSlotChange(day, idx, 'open', e.target.value)}
                                                                                className={INPUT}
                                                                                style={{ colorScheme: 'light' }}
                                                                                aria-label={`${day} opening time`}
                                                                            />
                                                                            <input
                                                                                type="time"
                                                                                value={slot.close}
                                                                                onChange={(e) => handleSlotChange(day, idx, 'close', e.target.value)}
                                                                                className={INPUT}
                                                                                style={{ colorScheme: 'light' }}
                                                                                aria-label={`${day} closing time`}
                                                                            />
                                                                        </div>
                                                                        {data.slots.length > 1 && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => removeSlot(day, idx)}
                                                                                className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
                                                                                aria-label="Remove shift"
                                                                            >
                                                                                <X size={15} />
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => addSlot(day)}
                                                                    className="text-xs text-[#2563eb] hover:underline font-bold flex items-center gap-1"
                                                                >
                                                                    <Plus size={13} /> Add Shift
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
                                                <p className="text-sm text-slate-600">Tip: <span className="font-semibold text-[#0d1d3a]">Use the &quot;Copy to all&quot; button to quickly apply timings to all other open days.</span></p>
                                            </div>
                                            <SaveBar />
                                        </div>
                                    )}

                                    {/* ─── Media ─── */}
                                    {activeTab === 'media' && (
                                        <div className={`${CARD} p-4 sm:p-6`}>
                                            <SectionTitle icon={ImageIcon}>Photos &amp; Media</SectionTitle>
                                            <div className="space-y-7">
                                                {/* Cover Photo */}
                                                <div>
                                                    <label className={LABEL}>Logo / Cover Photo</label>
                                                    <div className="flex items-center gap-4">
                                                        <ImagePreview src={coverImagePreview} alt="Cover" className="w-32 h-24 sm:w-40 sm:h-28" />
                                                        <button type="button" onClick={() => coverRef.current?.click()} className={OUTLINE_BTN}>
                                                            <Upload size={15} /> {coverImagePreview ? 'Change Photo' : 'Upload Photo'}
                                                        </button>
                                                        <input ref={coverRef} type="file" accept="image/*" className="hidden"
                                                            onChange={e => handleFileChange(e.target.files?.[0] || null, setCoverImageFile, setCoverImagePreview)} />
                                                    </div>
                                                </div>

                                                {/* Banner Photo */}
                                                <div>
                                                    <label className={LABEL}>Banner Photo</label>
                                                    <div className="flex flex-col sm:flex-row items-start gap-4">
                                                        <ImagePreview src={bannerImagePreview} alt="Banner" className="w-full sm:w-64 h-28" />
                                                        <div className="flex flex-col gap-2">
                                                            <button type="button" onClick={() => bannerRef.current?.click()} className={OUTLINE_BTN}>
                                                                <Upload size={15} /> {bannerImagePreview ? 'Change Banner' : 'Upload Banner'}
                                                            </button>
                                                            <p className="text-xs text-slate-500">Optimal ratio: 3:1 or 4:1 (e.g. 1200x400).</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Gallery */}
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <label className={`${LABEL} !mb-0`}>Gallery <span className="normal-case tracking-normal font-semibold text-slate-400">(up to 10 photos)</span></label>
                                                        <span className="text-[11px] font-bold text-slate-500">{existingGallery.length + galleryPreviews.length} / 10</span>
                                                    </div>
                                                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3 mb-2">
                                                        {Array.from({ length: 10 }).map((_, idx) => {
                                                            const existingCount = existingGallery.length;
                                                            const newCount = galleryPreviews.length;
                                                            const totalUsed = existingCount + newCount;

                                                            let content = null;
                                                            if (idx < existingCount) {
                                                                content = (
                                                                    <>
                                                                        <img src={`${BASE_URL}/${existingGallery[idx]}`} className="w-full h-full object-cover" alt={`gallery-exist-${idx}`} />
                                                                        <div className="absolute inset-0 bg-[#0d1d3a]/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                                                                            <button type="button" onClick={() => removeImage(idx, 'gallery')} className="p-1.5 bg-red-500 text-white rounded-full hover:scale-110 transition-transform">
                                                                                <X size={14} />
                                                                            </button>
                                                                        </div>
                                                                    </>
                                                                );
                                                            } else if (idx < totalUsed) {
                                                                const newIdx = idx - existingCount;
                                                                content = (
                                                                    <>
                                                                        <img src={galleryPreviews[newIdx]} className="w-full h-full object-cover" alt={`gallery-new-${newIdx}`} />
                                                                        <div className="absolute inset-x-0 bottom-0 bg-[#2563eb] py-0.5 text-center z-10">
                                                                            <span className="text-[8px] font-bold text-white uppercase tracking-tight">New</span>
                                                                        </div>
                                                                        <div className="absolute inset-0 bg-[#0d1d3a]/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                                                                            <button type="button" onClick={() => removeImage(idx, 'gallery')} className="p-1.5 bg-red-500 text-white rounded-full hover:scale-110 transition-transform">
                                                                                <X size={14} />
                                                                            </button>
                                                                        </div>
                                                                    </>
                                                                );
                                                            } else if (idx === totalUsed) {
                                                                content = (
                                                                    <div className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 transition-colors" onClick={() => galleryRef.current?.click()}>
                                                                        <Plus className="text-[#2563eb] mb-1" size={22} />
                                                                        <p className="text-[9px] font-bold text-[#2563eb] uppercase tracking-widest text-center">Upload</p>
                                                                    </div>
                                                                );
                                                            }

                                                            return (
                                                                <div key={`gallery-${idx}`} className={`relative aspect-square rounded-xl overflow-hidden border-2 border-dashed flex flex-col items-center justify-center transition-all ${content ? 'border-blue-200 bg-white' : 'border-slate-200 bg-slate-50'}`}>
                                                                    {content}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                    <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={e => handleMultipleFileChange(e.target.files, 'gallery')} />
                                                    {galleryFiles.length > 0 && <p className="text-xs text-[#2563eb] font-bold">{galleryFiles.length} new photos pending upload</p>}
                                                </div>

                                                {/* Catalog */}
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <label className={`${LABEL} !mb-0`}>Catalog / Menu / Pricing <span className="normal-case tracking-normal font-semibold text-slate-400">(up to 10 files)</span></label>
                                                        <span className="text-[11px] font-bold text-slate-500">{existingCatalog.length + catalogPreviews.length} / 10</span>
                                                    </div>
                                                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3 mb-2">
                                                        {Array.from({ length: 10 }).map((_, idx) => {
                                                            const existingCount = existingCatalog.length;
                                                            const newCount = catalogPreviews.length;
                                                            const totalUsed = existingCount + newCount;

                                                            let content = null;
                                                            if (idx < existingCount) {
                                                                const isImage = /\.(jpg|jpeg|png|webp)$/i.test(existingCatalog[idx]);
                                                                content = (
                                                                    <>
                                                                        {isImage ? (
                                                                            <img src={`${BASE_URL}/${existingCatalog[idx]}`} className="w-full h-full object-cover" alt={`catalog-exist-${idx}`} />
                                                                        ) : (
                                                                            <div className="w-full h-full flex flex-col items-center justify-center bg-blue-50">
                                                                                <FileText className="text-[#2563eb]/60 mb-1" size={22} />
                                                                                <p className="text-[8px] text-[#2563eb] font-bold uppercase text-center px-1 truncate w-full">{existingCatalog[idx].split('/').pop()}</p>
                                                                            </div>
                                                                        )}
                                                                        <div className="absolute inset-0 bg-[#0d1d3a]/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                                                                            <button type="button" onClick={() => removeImage(idx, 'catalog')} className="p-1.5 bg-red-500 text-white rounded-full hover:scale-110 transition-transform">
                                                                                <X size={14} />
                                                                            </button>
                                                                        </div>
                                                                    </>
                                                                );
                                                            } else if (idx < totalUsed) {
                                                                const newIdx = idx - existingCount;
                                                                const file = catalogFiles[newIdx];
                                                                const isImage = file?.type.startsWith('image/');
                                                                content = (
                                                                    <>
                                                                        {isImage ? (
                                                                            <img src={catalogPreviews[newIdx]} className="w-full h-full object-cover" alt={`catalog-new-${newIdx}`} />
                                                                        ) : (
                                                                            <div className="w-full h-full flex flex-col items-center justify-center bg-blue-50">
                                                                                <FileText className="text-[#2563eb]/60 mb-1" size={22} />
                                                                                <p className="text-[8px] text-[#2563eb] font-bold uppercase text-center px-1 truncate w-full">{file?.name}</p>
                                                                            </div>
                                                                        )}
                                                                        <div className="absolute inset-x-0 bottom-0 bg-[#2563eb] py-0.5 text-center z-10">
                                                                            <span className="text-[8px] font-bold text-white uppercase tracking-tight">New</span>
                                                                        </div>
                                                                        <div className="absolute inset-0 bg-[#0d1d3a]/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                                                                            <button type="button" onClick={() => removeImage(idx, 'catalog')} className="p-1.5 bg-red-500 text-white rounded-full hover:scale-110 transition-transform">
                                                                                <X size={14} />
                                                                            </button>
                                                                        </div>
                                                                    </>
                                                                );
                                                            } else if (idx === totalUsed) {
                                                                content = (
                                                                    <div className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 transition-colors" onClick={() => catalogRef.current?.click()}>
                                                                        <Plus className="text-[#2563eb] mb-1" size={22} />
                                                                        <p className="text-[9px] font-bold text-[#2563eb] uppercase tracking-widest text-center">Upload</p>
                                                                    </div>
                                                                );
                                                            }

                                                            return (
                                                                <div key={`catalog-${idx}`} className={`relative aspect-square rounded-xl overflow-hidden border-2 border-dashed flex flex-col items-center justify-center transition-all ${content ? 'border-blue-200 bg-white' : 'border-slate-200 bg-slate-50'}`}>
                                                                    {content}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                    <input ref={catalogRef} type="file" accept=".pdf,image/*" multiple className="hidden" onChange={e => handleMultipleFileChange(e.target.files, 'catalog')} />
                                                    {catalogFiles.length > 0 && <p className="text-xs text-[#2563eb] font-bold">{catalogFiles.length} new files pending upload</p>}
                                                </div>
                                            </div>
                                            <SaveBar />
                                        </div>
                                    )}

                                    <AnimatePresence mode="wait">
                                        {activeTab === 'orders' && (
                                            <motion.div
                                                key="orders"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className={`${CARD} p-4 sm:p-6`}
                                            >
                                                <SectionTitle
                                                    icon={ShoppingBag}
                                                    action={
                                                        <div className="flex items-center gap-3">
                                                            <button type="button" onClick={fetchBusinessOrders} className="text-xs font-bold text-slate-500 hover:text-[#2563eb] transition-colors">
                                                                Refresh
                                                            </button>
                                                            <button type="button" onClick={() => window.open(`${process.env.NEXT_PUBLIC_FOOD_DASHBOARD_URL}`, '_blank')} className={OUTLINE_BTN}>
                                                                Full Console <ExternalLink size={13} />
                                                            </button>
                                                        </div>
                                                    }
                                                >
                                                    Incoming Orders
                                                </SectionTitle>

                                                {ordersLoading ? (
                                                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                                                        <Loader2 className="w-8 h-8 text-[#2563eb] animate-spin" />
                                                        <p className="text-slate-500 text-sm font-medium">Fetching real-time orders...</p>
                                                    </div>
                                                ) : orders.length === 0 ? (
                                                    <div className="rounded-2xl p-10 text-center border border-dashed border-slate-300 bg-slate-50/60">
                                                        <PackageIcon className="text-[#2563eb]/50 mx-auto mb-4" size={40} />
                                                        <h3 className="text-lg font-black text-[#0d1d3a] mb-2">Manage your sales here</h3>
                                                        <p className="text-slate-500 text-sm max-w-sm mx-auto mb-6">
                                                            Track incoming takeaway and dine-in orders from your customers in real-time.
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() => window.open(`${process.env.NEXT_PUBLIC_FOOD_DASHBOARD_URL}`, '_blank')}
                                                            className="h-12 px-8 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] transition-all"
                                                        >
                                                            Open Live Order Queue
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-3">
                                                        {orders.map((order) => (
                                                            <motion.div
                                                                key={order._id}
                                                                layout
                                                                className="border border-slate-200 rounded-2xl overflow-hidden bg-white"
                                                            >
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                                                                    className="w-full flex items-center gap-3 sm:gap-4 p-4 text-left"
                                                                >
                                                                    <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                                                                        <Utensils size={18} className="text-[#2563eb]" />
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="flex items-center gap-2 flex-wrap">
                                                                            <p className="text-sm font-black text-[#0d1d3a]">{order.orderId || order.id}</p>
                                                                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${STATUS_COLORS[order.status] || "bg-slate-100 text-slate-500 border-slate-200"}`}>
                                                                                {order.status}
                                                                            </span>
                                                                            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border bg-slate-50 text-slate-500 border-slate-200">
                                                                                {order.orderType}
                                                                            </span>
                                                                        </div>
                                                                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                                                                            {order.customerName} · {Array.isArray(order.items) ? order.items.map((it: any) => it.name).join(", ") : order.items}
                                                                        </p>
                                                                    </div>
                                                                    <div className="text-right shrink-0">
                                                                        <p className="text-sm sm:text-base font-black text-[#0d1d3a]">₹{order.totalAmount?.toFixed(2) || order.total?.toFixed(2)}</p>
                                                                        <p className="text-[10px] text-slate-400 mt-0.5">
                                                                            {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}
                                                                        </p>
                                                                    </div>
                                                                    <ChevronDown size={16} className={`text-slate-400 shrink-0 transition-transform ${expandedOrder === order._id ? 'rotate-180' : ''}`} />
                                                                </button>

                                                                <AnimatePresence>
                                                                    {expandedOrder === order._id && (
                                                                        <motion.div
                                                                            initial={{ height: 0, opacity: 0 }}
                                                                            animate={{ height: 'auto', opacity: 1 }}
                                                                            exit={{ height: 0, opacity: 0 }}
                                                                            className="overflow-hidden border-t border-slate-100"
                                                                        >
                                                                            <div className="p-4 space-y-4 bg-slate-50/50">
                                                                                <div>
                                                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Items Ordered</p>
                                                                                    <div className="space-y-2">
                                                                                        {order.itemsArray?.map((item: any, i: number) => (
                                                                                            <div key={i} className="flex items-center justify-between">
                                                                                                <div className="flex items-center gap-2">
                                                                                                    <span className="min-w-6 h-6 px-1 rounded-md bg-blue-50 border border-blue-200 text-[#2563eb] text-[10px] font-black flex items-center justify-center">
                                                                                                        {item.quantity}x
                                                                                                    </span>
                                                                                                    <span className="text-sm font-medium text-slate-700">{item.name}</span>
                                                                                                </div>
                                                                                                <span className="text-sm font-bold text-[#0d1d3a]">₹{(item.price * item.quantity).toFixed(2)}</span>
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                </div>
                                                                                <div className="p-3.5 rounded-xl border border-slate-200 bg-white flex justify-between text-xs text-slate-500">
                                                                                    <span>Total Paid</span>
                                                                                    <span className="font-black text-[#0d1d3a] text-sm">₹{Number(order.totalAmount || order.total).toFixed(2)}</span>
                                                                                </div>
                                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                                    {order.tableNumber && (
                                                                                        <span className="text-[11px] font-bold px-3 py-1.5 rounded-full border bg-blue-50 text-[#2563eb] border-blue-200">
                                                                                            Table #{order.tableNumber}
                                                                                        </span>
                                                                                    )}
                                                                                    <span className={`text-[11px] font-bold px-3 py-1.5 rounded-full border ${order.payment === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                                                                        {order.payment === 'Paid' ? '✓ Paid Online' : 'Cash on Delivery'}
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        </motion.div>
                                                                    )}
                                                                </AnimatePresence>
                                                            </motion.div>
                                                        ))}
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}

                                        {activeTab === 'bookings' && (
                                            <motion.div
                                                key="bookings"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className={`${CARD} p-4 sm:p-6`}
                                            >
                                                <SectionTitle
                                                    icon={Calendar}
                                                    action={
                                                        <div className="flex items-center gap-3">
                                                            <button type="button" onClick={fetchBusinessBookings} className="text-xs font-bold text-slate-500 hover:text-[#2563eb] transition-colors">
                                                                Refresh
                                                            </button>
                                                            <button type="button" onClick={() => window.open(`${process.env.NEXT_PUBLIC_FOOD_DASHBOARD_URL}/dineout`, '_blank')} className={OUTLINE_BTN}>
                                                                Full Console <ExternalLink size={13} />
                                                            </button>
                                                        </div>
                                                    }
                                                >
                                                    Dine-in Bookings
                                                </SectionTitle>

                                                {bookingsLoading ? (
                                                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                                                        <Loader2 className="w-8 h-8 text-[#2563eb] animate-spin" />
                                                        <p className="text-slate-500 text-sm font-medium">Loading reservations...</p>
                                                    </div>
                                                ) : bookings.length === 0 ? (
                                                    <div className="rounded-2xl p-10 text-center border border-dashed border-slate-300 bg-slate-50/60">
                                                        <Utensils className="text-[#2563eb]/50 mx-auto mb-4" size={40} />
                                                        <h3 className="text-lg font-black text-[#0d1d3a] mb-2">Reservation Center</h3>
                                                        <p className="text-slate-500 text-sm max-w-sm mx-auto mb-6">
                                                            Keep track of your table reservations and customer arrival times.
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() => window.open(`${process.env.NEXT_PUBLIC_FOOD_DASHBOARD_URL}/dineout`, '_blank')}
                                                            className="h-12 px-8 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] transition-all"
                                                        >
                                                            Open Booking System
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        {bookings.map((booking) => (
                                                            <motion.div
                                                                key={booking._id}
                                                                whileHover={{ y: -2 }}
                                                                className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-blue-200 transition-colors"
                                                            >
                                                                <div className="flex items-start justify-between mb-4">
                                                                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center font-black text-[#2563eb] text-xs">
                                                                        ID
                                                                    </div>
                                                                    <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${BOOKING_STATUS_COLORS[booking.status] || "bg-slate-100 text-slate-500 border-slate-200"}`}>
                                                                        {booking.status}
                                                                    </span>
                                                                </div>

                                                                <h3 className="font-black text-[#0d1d3a] text-base">{booking.bookingId || booking._id.slice(-6).toUpperCase()}</h3>
                                                                <p className="text-slate-500 text-xs mt-1">{booking.customerName} · {booking.customerPhone}</p>

                                                                <div className="mt-4 space-y-2.5">
                                                                    <div className="flex items-center gap-2.5 text-xs">
                                                                        <Calendar size={13} className="text-[#2563eb] shrink-0" />
                                                                        <span className="text-slate-600 font-medium">
                                                                            {booking.date ? new Date(booking.date).toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long' }) : '—'}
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
                                                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Booking Fee</span>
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
                                </motion.div>

                                {/* ═══ Right column ═══ */}
                                <aside className="lg:col-start-2 xl:col-start-auto grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-5">
                                    <LocationCard />
                                    <QuickInfoCard />
                                </aside>
                            </div>
                        </form>
                    </div>
                </main>

                <Footer />
            </div>
        </div>
    );
}
