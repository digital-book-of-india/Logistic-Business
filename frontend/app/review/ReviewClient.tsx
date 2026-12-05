




"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { 
    Star, 
    CheckCircle2, 
    ArrowLeft, 
    User, 
    Phone, 
    Mail, 
    Briefcase, 
    MessageSquare, 
    Send, 
    Sparkles, 
    AlertCircle 
} from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/hooks/useAuth";

const RATING_LABELS: { [key: number]: { title: string; color: string } } = {
    1: { title: "Needs Improvement", color: "text-rose-500" },
    2: { title: "Fair Experience", color: "text-amber-500" },
    3: { title: "Good & Reliable", color: "text-blue-500" },
    4: { title: "Very Satisfied", color: "text-indigo-600" },
    5: { title: "Exceptional Service", color: "text-emerald-600" },
};

export default function ReviewClient() {
    const { isLoggedIn, user, type, loading: authLoading } = useAuth();
    const { theme } = useTheme();
    const router = useRouter();
    const pathname = usePathname();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [hoverRating, setHoverRating] = useState<number | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        role: '',
        quote: '',
        rating: 5,
        fax: '',      // Honeypot
        website: ''   // Honeypot
    });

    // 3D Card Physics
    const cardRef = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseXSpring = useSpring(x, { stiffness: 220, damping: 20 });
    const mouseYSpring = useSpring(y, { stiffness: 220, damping: 20 });
    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current || window.innerWidth < 768) return;
        const rect = cardRef.current.getBoundingClientRect();
        x.set((e.clientX - rect.left) / rect.width - 0.5);
        y.set((e.clientY - rect.top) / rect.height - 0.5);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    // Pre-fill form when user logs in
    useEffect(() => {
        if (isLoggedIn && user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || user.businessName || "",
                email: user.email || "",
                phone: user.phone || "",
                role: user.industry || user.role || ""
            }));
        }
    }, [isLoggedIn, user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isLoggedIn) {
            router.push(`/login?redirect=${pathname}`);
            return;
        }

        setIsSubmitting(true);
        setSubmitStatus('idle');

        try {
            const submissionData = {
                ...formData,
                submittedBy: user?._id || user?.id,
                submittedByModel: type === 'business' ? 'Business' : 'User'
            };

            const API = process.env.NEXT_PUBLIC_API_URL;
            const res = await fetch(`${API}/testimonials`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(submissionData)
            });
            const data = await res.json();
            
            await new Promise(resolve => setTimeout(resolve, 800));

            if (data.success) {
                setSubmitStatus('success');
                setFormData({ name: '', email: '', phone: '', role: '', quote: '', rating: 5, fax: '', website: '' });
            } else {
                setSubmitStatus('error');
            }
        } catch (err) {
            setSubmitStatus('error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const activeRating = hoverRating !== null ? hoverRating : formData.rating;

    return (
        <main className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] text-slate-800 select-none">
            <Navbar />
            
            {/* Ambient Background Auras */}
            <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-[#e8f1fb] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/4 left-[5%] -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#cce1f8]/45 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute top-1/3 right-[5%] w-[480px] h-[480px] rounded-full bg-[#dbe8f7]/55 blur-[130px] pointer-events-none -z-0" />
            <div className="absolute bottom-10 left-1/3 w-[500px] h-[220px] rounded-full bg-[#b9d5f5]/30 blur-[120px] pointer-events-none -z-0" />

            <div className="flex-grow flex items-center justify-center pt-28 sm:pt-32 pb-16 px-4 sm:px-6 relative z-10 w-full">
                <div className="w-full max-w-[680px] mx-auto">
                    
                    {/* Back Navigation Button */}
                    <button 
                        onClick={() => router.back()} 
                        className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-white/80 hover:bg-white border border-slate-200/90 shadow-xs text-xs font-bold text-slate-600 hover:text-[#2563eb] hover:shadow-sm active:scale-95 transition-all"
                    >
                        <ArrowLeft className="w-4 h-4 text-[#2563eb]" />
                        <span>Back</span>
                    </button>

                    {/* 3D Form Card */}
                    <motion.div 
                        ref={cardRef}
                        onMouseMove={handleMouseMove}
                        onMouseLeave={handleMouseLeave}
                        style={{
                            rotateX,
                            rotateY,
                            transformStyle: "preserve-3d",
                        }}
                        className="relative rounded-3xl p-6 sm:p-10 md:p-12 bg-white/95 backdrop-blur-2xl border border-slate-200/90 shadow-[0_20px_60px_-15px_rgba(27,59,122,0.08)] overflow-hidden"
                    >
                        {/* Shimmer Ambient Glow */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl pointer-events-none -z-10" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none -z-10" />

                        <AnimatePresence mode="wait">
                            {submitStatus === 'success' ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.94 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.94 }}
                                    transition={{ duration: 0.45, ease: "easeOut" }}
                                    className="text-center py-8 sm:py-12"
                                >
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.15 }}
                                        className="w-20 h-20 sm:w-24 sm:h-24 bg-emerald-50 border border-emerald-200/80 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_8px_24px_rgba(16,185,129,0.18)]"
                                    >
                                        <CheckCircle2 size={48} className="text-emerald-600" />
                                    </motion.div>
                                    
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest mb-3 border border-emerald-200/70">
                                        <Sparkles size={11} className="text-emerald-600" />
                                        Review Received
                                    </div>

                                    <h2 className="text-2xl sm:text-3xl font-black text-[#0d1d3a] font-display mb-3">
                                        Thank You for Sharing!
                                    </h2>
                                    <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed mb-8 font-medium">
                                        Your feedback has been successfully submitted and will be reviewed shortly. Your input empowers India&apos;s growing logistics network!
                                    </p>

                                    <Link href="/">
                                        <button className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#1b3b7a] hover:bg-[#152e60] text-white text-xs sm:text-sm font-extrabold shadow-[0_8px_20px_rgba(27,59,122,0.28)] hover:shadow-[0_12px_24px_rgba(27,59,122,0.38)] active:scale-95 transition-all">
                                            Return to Homepage
                                        </button>
                                    </Link>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="form"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    {/* Header Section */}
                                    <div className="text-center mb-8 sm:mb-10">
                                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#dbeafe] border border-[#bfdbfe] shadow-xs text-[10px] font-black uppercase tracking-[0.16em] text-[#1d4ed8] mb-3.5">
                                            <Sparkles size={12} className="text-[#1d4ed8]" />
                                            <span>COMMUNITY FEEDBACK</span>
                                        </div>
                                        <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-black text-[#0d1d3a] font-display tracking-tight leading-tight">
                                            Share Your <span className="text-[#2563eb]">Experience</span>
                                        </h1>
                                        <p className="mt-2.5 text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed font-medium">
                                            How has Pincode Partner helped you connect with transporters, courier partners, and logistics businesses? Let others learn from your verified journey.
                                        </p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6 relative z-10">
                                        
                                        {/* Honeypot fields (anti-spam) */}
                                        <div className="hidden" aria-hidden="true">
                                            <input
                                                type="text"
                                                name="fax"
                                                value={formData.fax}
                                                onChange={(e) => setFormData({ ...formData, fax: e.target.value })}
                                                tabIndex={-1}
                                                autoComplete="off"
                                            />
                                            <input
                                                type="text"
                                                name="website"
                                                value={formData.website}
                                                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                                tabIndex={-1}
                                                autoComplete="off"
                                            />
                                        </div>

                                        {/* 3D Rating Selector Card */}
                                        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#f8fafc] to-[#edf3fa] border border-slate-200/90 shadow-xs flex flex-col items-center justify-center gap-2">
                                            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                                Rate Your Overall Experience
                                            </span>
                                            
                                            <div className="flex items-center gap-2 my-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        type="button"
                                                        key={star}
                                                        onClick={() => setFormData({ ...formData, rating: star })}
                                                        onMouseEnter={() => setHoverRating(star)}
                                                        onMouseLeave={() => setHoverRating(null)}
                                                        className="p-1 rounded-lg transition-transform hover:scale-125 active:scale-95 focus:outline-none"
                                                    >
                                                        <Star 
                                                            size={28}
                                                            className={`transition-colors duration-200 ${
                                                                star <= activeRating 
                                                                    ? "fill-amber-400 text-amber-400 drop-shadow-[0_2px_8px_rgba(251,191,36,0.5)]" 
                                                                    : "text-slate-300"
                                                            }`} 
                                                        />
                                                    </button>
                                                ))}
                                            </div>

                                            <span className={`text-xs font-black tracking-wide ${RATING_LABELS[activeRating]?.color || "text-slate-600"}`}>
                                                {RATING_LABELS[activeRating]?.title} ({activeRating}.0)
                                            </span>
                                        </div>

                                        {/* Row 1: Full Name & Phone */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                            <div className="space-y-1.5">
                                                <label className="text-[11px] font-bold text-slate-700 ml-1 flex items-center gap-1.5">
                                                    <User size={13} className="text-[#2563eb]" />
                                                    <span>Full Name</span>
                                                </label>
                                                <input
                                                    required
                                                    type="text"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    placeholder="e.g. Rahul Sharma"
                                                    className="w-full bg-white border border-slate-200/90 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 shadow-2xs transition-all"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-[11px] font-bold text-slate-700 ml-1 flex items-center gap-1.5">
                                                    <Phone size={13} className="text-[#2563eb]" />
                                                    <span>Phone Number</span>
                                                </label>
                                                <input
                                                    required
                                                    type="tel"
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    placeholder="e.g. 9876543210"
                                                    className="w-full bg-white border border-slate-200/90 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 shadow-2xs transition-all"
                                                />
                                            </div>
                                        </div>

                                        {/* Row 2: Email & Role */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                            <div className="space-y-1.5">
                                                <label className="text-[11px] font-bold text-slate-700 ml-1 flex items-center gap-1.5">
                                                    <Mail size={13} className="text-[#2563eb]" />
                                                    <span>Email Address</span>
                                                </label>
                                                <input
                                                    required
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    placeholder="e.g. rahul@example.com"
                                                    className="w-full bg-white border border-slate-200/90 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 shadow-2xs transition-all"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-[11px] font-bold text-slate-700 ml-1 flex items-center gap-1.5">
                                                    <Briefcase size={13} className="text-[#2563eb]" />
                                                    <span>Your Role / Business</span>
                                                </label>
                                                <input
                                                    required
                                                    type="text"
                                                    value={formData.role}
                                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                                    placeholder="e.g. Fleet Owner, Warehouse Manager"
                                                    className="w-full bg-white border border-slate-200/90 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 shadow-2xs transition-all"
                                                />
                                            </div>
                                        </div>

                                        {/* Review Message Textarea */}
                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-bold text-slate-700 ml-1 flex items-center gap-1.5">
                                                <MessageSquare size={13} className="text-[#2563eb]" />
                                                <span>Your Detailed Feedback</span>
                                            </label>
                                            <textarea
                                                required
                                                rows={4}
                                                value={formData.quote}
                                                onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                                                placeholder="Tell us about the impact on your business, ease of connection, and opportunities created..."
                                                className="w-full bg-white border border-slate-200/90 rounded-xl p-4 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 shadow-2xs transition-all resize-none leading-relaxed"
                                            />
                                        </div>

                                        {/* Submit Action Button */}
                                        <button
                                            disabled={isSubmitting}
                                            type="submit"
                                            className="w-full mt-2 py-3.5 sm:py-4 rounded-full bg-[#1b3b7a] hover:bg-[#152e60] text-white text-xs sm:text-sm font-black tracking-wide shadow-[0_10px_24px_rgba(27,59,122,0.28)] hover:shadow-[0_14px_28px_rgba(27,59,122,0.38)] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                                        >
                                            {isSubmitting ? (
                                                <span className="flex items-center gap-2">
                                                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                                                        <Star size={16} />
                                                    </motion.div>
                                                    <span>Submitting Review...</span>
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-2">
                                                    <span>Submit Review</span>
                                                    <Send size={15} />
                                                </span>
                                            )}
                                        </button>

                                        {/* Error Notice */}
                                        {submitStatus === 'error' && (
                                            <motion.div 
                                                initial={{ opacity: 0, y: -6 }} 
                                                animate={{ opacity: 1, y: 0 }} 
                                                className="flex items-center justify-center gap-2 text-xs font-bold py-2.5 px-4 rounded-xl bg-red-50 text-red-600 border border-red-200/70"
                                            >
                                                <AlertCircle size={15} />
                                                <span>Something went wrong while submitting. Please try again.</span>
                                            </motion.div>
                                        )}
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            </div>
            
            <Footer />
        </main>
    );
}