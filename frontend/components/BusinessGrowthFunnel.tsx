

"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowRight, CheckCircle2, ChevronRight, Users, TrendingUp, BarChart3, Megaphone,
    Briefcase, Layout, Globe, MoreHorizontal, DollarSign, Rocket, Target, ShieldCheck,
    Mail, Phone, User, Store, ArrowLeft, Loader2, Building2, ShoppingCart, Award,
    IdCard, File, Building, Cpu, Database, Sparkles, Shield, Search, Package,
    CalendarClock, Cloud, Gift, X, Layers, CreditCard, Home, GraduationCap,
    Smile, Truck, Navigation, MapPin, Map, Route, BookOpen, Film, Monitor,
    Handshake, Zap, Wallet, Clock, Utensils, Smartphone, MessageCircle, Bell,
    Heart, Image, Video, Eye, Star, Minus, FileCheck, FileX, Scale,
    RefreshCw, Settings, StarOff, UserCheck, ShieldX, PackageX, UserX,
    Activity, FileText, Filter, Calendar, Scan, Lock, Trash2, ShieldAlert,
    FileSearch, AlertTriangle, HelpCircle as HelpIcon, AlertCircle as AlertIcon
} from "lucide-react";
import { QUESTION_DIRECTORY, FunnelStep } from "@/constants/funnelQuestions";
import { useAuth } from "@/hooks/useAuth";

// Color palettes array for rich dynamic option variety with solid visibility
const OPTION_PALETTES = [
    { bg: "bg-gradient-to-br from-[#0284c7] to-[#0369a1]", shadow: "shadow-[0_8px_20px_rgba(2,132,199,0.30)]", glow: "from-sky-500/15" },
    { bg: "bg-gradient-to-br from-[#8b5cf6] to-[#7c3aed]", shadow: "shadow-[0_8px_20px_rgba(139,92,246,0.30)]", glow: "from-purple-500/15" },
    { bg: "bg-gradient-to-br from-[#059669] to-[#047857]", shadow: "shadow-[0_8px_20px_rgba(5,150,105,0.30)]", glow: "from-emerald-500/15" },
    { bg: "bg-gradient-to-br from-[#d97706] to-[#b45309]", shadow: "shadow-[0_8px_20px_rgba(217,119,6,0.30)]", glow: "from-amber-500/15" },
    { bg: "bg-gradient-to-br from-[#e11d48] to-[#be123c]", shadow: "shadow-[0_8px_20px_rgba(225,29,72,0.30)]", glow: "from-rose-500/15" },
    { bg: "bg-gradient-to-br from-[#4f46e5] to-[#4338ca]", shadow: "shadow-[0_8px_20px_rgba(79,70,229,0.30)]", glow: "from-indigo-500/15" },
];

// Fallback steps if API fails
const FALLBACK_STEPS: FunnelStep[] = [
    {
        _id: "1",
        question: "What type of business do you run?",
        options: [
            { label: "Service-based (Agency, Freelancer, Consultant)", icon: "Briefcase", color: "from-sky-500 to-blue-600" },
            { label: "Product-based (Physical products)", icon: "Store", color: "from-purple-500 to-indigo-600" },
            { label: "Online/Digital (Courses, SaaS, etc.)", icon: "Globe", color: "from-emerald-500 to-teal-600" },
            { label: "Local business (Shop, Salon, Gym, etc.)", icon: "Building2", color: "from-amber-500 to-orange-600" },
            { label: "Other", icon: "MoreHorizontal", color: "from-rose-500 to-pink-600" }
        ]
    }
];

const DynamicIcon = ({ name, size = 20, className = "" }: { name: string, size?: number, className?: string }) => {
    const icons: Record<string, any> = {
        Users, TrendingUp, BarChart3, Megaphone, Briefcase, Layout, Globe, 
        MoreHorizontal, DollarSign, Rocket, Target, ShieldCheck, Mail, 
        Phone, User, Store, ArrowLeft, Building2, ShoppingCart, Award,
        IdCard, File, Building, Search, Shield, Zap, Truck, Navigation, 
        BookOpen, Film, Monitor, Cpu, Database, Sparkles, Package, 
        CalendarClock, Cloud, Gift, X, Layers, CreditCard, Home, 
        GraduationCap, Smile, MapPin, Map, Route, Handshake, Wallet,
        Clock, Utensils, Smartphone, MessageCircle, Bell, Heart,
        Image, Video, Eye, Star, Minus, HelpCircle: HelpIcon, FileCheck,
        FileX, Scale, AlertCircle: AlertIcon, RefreshCw, Settings,
        StarOff, UserCheck, ShieldX, PackageX, UserX,
        Activity, FileText, Filter, Calendar, Scan, Lock, Trash2,
        ShieldAlert, FileSearch, AlertTriangle
    };
    const IconComponent = icons[name] || MoreHorizontal;
    return <IconComponent size={size} className={className} />;
};

export default function BusinessGrowthFunnel({ aspect }: { aspect?: string }) {
    const { isLoggedIn, user, type } = useAuth();
    const [started, setStarted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [steps, setSteps] = useState(FALLBACK_STEPS);
    const [step, setStep] = useState(1);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [showResult, setShowResult] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        businessName: "",
        description: "",
        fax: "",      // Honeypot
        website: ""   // Honeypot
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const API = process.env.NEXT_PUBLIC_API_URL;

    useEffect(() => {
        const fetchSteps = async () => {
            if (aspect && QUESTION_DIRECTORY[aspect]) {
                setSteps(QUESTION_DIRECTORY[aspect]);
                setLoading(false);
                return;
            }

            if (aspect) {
                const keys = Object.keys(QUESTION_DIRECTORY);
                const match = keys.find(k => aspect.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(aspect.toLowerCase()));
                if (match) {
                    setSteps(QUESTION_DIRECTORY[match]);
                    setLoading(false);
                    return;
                }
            }

            try {
                const res = await fetch(`${API}/funnel/questions`);
                const data = await res.json();
                if (data.success && data.data.length > 0) {
                    setSteps(data.data);
                }
            } catch (err) {
                // Ignore
            } finally {
                setLoading(false);
            }
        };
        fetchSteps();
    }, [API, aspect]);

    useEffect(() => {
        if (isLoggedIn && user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || user.businessName || "",
                email: user.email || "",
                phone: user.phone || "",
                businessName: user.businessName || user.brandName || ""
            }));
        }
    }, [isLoggedIn, user]);

    const progress = started ? (showResult ? 100 : (step / steps.length) * 100) : 0;

    const handleOptionSelect = (option: string) => {
        setAnswers({ ...answers, [steps[step - 1].question]: option });
        if (step < steps.length) {
            setStep(step + 1);
        } else {
            setShowResult(true);
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isLoggedIn) {
            import("sonner").then(({ toast }) => toast.error("Please login to submit your analysis"));
            return;
        }

        setSubmitting(true);
        try {
            const submissionData = {
                ...formData,
                answers,
                submittedBy: user?._id || user?.id,
                submittedByModel: type === 'business' ? 'Business' : 'User'
            };

            const res = await fetch(`${API}/funnel/leads`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(submissionData)
            });
            if (res.ok) {
                setSubmitted(true);
            }
        } catch (err) {
            // Ignore
        } finally {
            setSubmitting(false);
        }
    };

    const reset = () => {
        setStarted(false);
        setStep(1);
        setAnswers({});
        setShowResult(false);
        setSubmitted(false);
    };

    if (submitted) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl mx-auto my-12 p-12 text-center rounded-[2.5rem] border border-blue-100 bg-white shadow-2xl relative overflow-hidden"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-transparent to-transparent opacity-60 pointer-events-none" />
                <div className="relative z-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-50 text-green-600 mb-6 border border-green-200 shadow-sm">
                        <CheckCircle2 size={32} />
                    </div>
                    <h2 className="text-3xl font-display font-black text-[#1B3358] mb-4 tracking-tight">
                        Strategy{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                            Locked In
                        </span>
                    </h2>
                    <p className="text-lg text-slate-500 mb-8 max-w-md mx-auto font-medium">
                        Thank you! Our experts are now crafting your personalized plan. We&apos;ll contact you shortly!
                    </p>
                    <button
                        onClick={reset}
                        className="px-8 h-12 bg-[#1B3358] hover:opacity-90 text-white text-sm font-bold rounded-xl transition-all"
                    >
                        Close Funnel
                    </button>
                </div>
            </motion.div>
        );
    }

    return (
        <section className="relative w-full max-w-5xl mx-auto px-4 py-8">
            {!started ? (
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="relative py-16 sm:py-20 px-8 rounded-[3rem] overflow-hidden border border-blue-200/60 bg-gradient-to-b from-[#f0f6ff] via-[#e5efff] to-[#d4e5ff] shadow-xl text-center text-slate-900"
                >
                    <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-to-br from-blue-300/40 to-transparent rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute bottom-0 right-0 w-64 h-64 bg-gradient-to-tl from-blue-400/30 to-transparent rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 max-w-3xl mx-auto">
                        <div className="inline-flex items-center gap-3 px-5 py-1.5 rounded-full border border-blue-300 bg-white/90 backdrop-blur-md text-[#2563eb] text-[10px] font-black uppercase tracking-[0.25em] mb-6 shadow-sm">
                            <span className="w-3 h-[1px] bg-blue-400" />
                            INTERACTIVE STRATEGY
                            <span className="w-3 h-[1px] bg-blue-400" />
                        </div>

                        <h2 className="text-4xl md:text-6xl font-display font-black text-[#1B3358] mb-6 tracking-tight leading-tight">
                            Grow Your Business{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                                Smarter
                            </span>
                        </h2>

                        <p className="text-sm md:text-base text-slate-600 mb-8 leading-relaxed max-w-lg mx-auto font-medium">
                            Answer a few quick questions to get a personalized growth plan tailored to your goals.
                        </p>

                        <button
                            onClick={() => setStarted(true)}
                            className="inline-flex items-center gap-2.5 h-14 px-10 bg-[#4272bf] hover:bg-[#1c5cbd] text-white font-extrabold uppercase tracking-wider rounded-full hover:scale-105 active:scale-95 transition-all shadow-lg shadow-blue-900/20 text-xs"
                        >
                            <span>Start Analysis</span>
                            <ArrowRight size={16} />
                        </button>
                    </div>
                </motion.div>
            ) : (
                <div className="relative min-h-[500px] rounded-[2.5rem] border border-blue-100 bg-white shadow-xl p-6 md:p-10">
                    <div className="flex items-center justify-between mb-8">
                        <button
                            onClick={step === 1 ? () => setStarted(false) : () => setStep(step - 1)}
                            className="flex items-center gap-2 text-slate-400 hover:text-[#1B3358] transition-colors group"
                        >
                            <ArrowLeft size={15} />
                            <span className="uppercase tracking-widest text-[10px]">Back</span>
                        </button>

                        <div className="flex-1 max-w-xs mx-6">
                            <div className="flex justify-between items-end mb-1.5">
                                <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">
                                    Step {showResult ? steps.length : step}/{steps.length}
                                </span>
                                <span className="text-[10px] font-bold text-blue-600">{Math.round(progress)}%</span>
                            </div>
                            <div className="h-1 w-full bg-blue-50 rounded-full overflow-hidden border border-blue-100">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-blue-500 to-[#1B3358] rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{ duration: 0.3 }}
                                />
                            </div>
                        </div>

                        <div className="w-12" />
                    </div>

                    <AnimatePresence mode="wait">
                        {!showResult ? (
                            <motion.div
                                key={`step-${step}`}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                className="grid gap-4"
                            >
                                <h3 className="text-2xl md:text-3xl font-display font-black text-[#1B3358] mb-6 tracking-tight text-center max-w-2xl mx-auto px-4">
                                    {steps[step - 1].question}
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto w-full px-4">
                                    {steps[step - 1].options.map((opt, idx) => {
                                        const palette = OPTION_PALETTES[idx % OPTION_PALETTES.length];
                                        return (
                                            <motion.button
                                                key={`${step}-${opt.label}`}
                                                initial={{ opacity: 0, y: 12 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: idx * 0.04 }}
                                                whileHover={{ y: -5, scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => handleOptionSelect(opt.label)}
                                                className="group relative min-h-[96px] p-4.5 rounded-2xl border border-slate-200/90 bg-white hover:border-[#2563eb] shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_32px_rgba(37,99,235,0.14)] transition-all duration-300 text-left flex items-center justify-between overflow-hidden cursor-pointer"
                                            >
                                                <div className={`absolute -right-8 -top-8 w-24 h-24 bg-gradient-to-br ${palette.glow} to-transparent rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />

                                                <div className="flex items-center gap-4 min-w-0 pr-3 relative z-10">
                                                    <div className={`w-12 h-12 shrink-0 rounded-2xl ${palette.bg} ${palette.shadow} flex items-center justify-center text-white group-hover:scale-110 group-hover:rotate-1 transition-all duration-300 border border-white/30`}>
                                                        <DynamicIcon name={opt.icon} size={22} className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)] text-white" />
                                                    </div>
                                                    <div className="text-sm font-bold text-[#1B3358] group-hover:text-[#2563eb] transition-colors leading-snug">
                                                        {opt.label}
                                                    </div>
                                                </div>

                                                <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-blue-50 flex items-center justify-center transition-colors shrink-0 relative z-10">
                                                    <ChevronRight className="text-slate-400 group-hover:text-[#2563eb] group-hover:translate-x-0.5 transition-all" size={18} strokeWidth={2.4} />
                                                </div>
                                            </motion.button>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="max-w-2xl mx-auto px-4"
                            >
                                <div className="p-8 md:p-10 rounded-[2.5rem] border border-blue-100 bg-white shadow-xl relative overflow-hidden mb-4">
                                    <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-transparent to-indigo-50 opacity-70 pointer-events-none" />
                                    <div className="relative z-10 text-center mb-8">
                                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest mb-3 border border-blue-100">
                                            <Rocket size={12} /> Strategy Ready
                                        </div>
                                        <h3 className="text-2xl md:text-3xl font-display font-black text-[#1B3358] mb-2 tracking-tight">
                                            Growth Plan{" "}
                                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                                                Generated
                                            </span>
                                        </h3>
                                        <div className="p-3 bg-blue-50/80 rounded-2xl border border-blue-100 text-xs md:text-sm text-slate-600 font-medium italic mb-2">
                                            👉 &quot;You&apos;re just one step away from your personalized growth plan.&quot;
                                        </div>
                                    </div>

                                    <form onSubmit={handleFormSubmit} className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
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

                                        <div className="space-y-1.5">
                                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Name</label>
                                            <input
                                                required
                                                type="text"
                                                placeholder="John Doe"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm text-[#1B3358] placeholder:text-slate-400 focus:border-blue-400 outline-none transition-all focus:bg-white"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Phone</label>
                                            <input
                                                required
                                                type="tel"
                                                placeholder="+91 00000 00000"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm text-[#1B3358] placeholder:text-slate-400 focus:border-blue-400 outline-none transition-all focus:bg-white"
                                            />
                                        </div>
                                        <div className="md:col-span-2 space-y-1.5">
                                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Business Email</label>
                                            <input
                                                required
                                                type="email"
                                                placeholder="Enter your business email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm text-[#1B3358] placeholder:text-slate-400 focus:border-blue-400 outline-none transition-all focus:bg-white"
                                            />
                                        </div>
                                        <div className="md:col-span-2 space-y-1.5">
                                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Business Name</label>
                                            <input
                                                required
                                                type="text"
                                                placeholder="Your Company Name"
                                                value={formData.businessName}
                                                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                                                className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm text-[#1B3358] placeholder:text-slate-400 focus:border-blue-400 outline-none transition-all focus:bg-white"
                                            />
                                        </div>
                                        <div className="md:col-span-2 space-y-1.5">
                                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Tell us more (Optional)</label>
                                            <textarea
                                                rows={2}
                                                placeholder="Briefly describe your business goals..."
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-[#1B3358] placeholder:text-slate-400 focus:border-blue-400 outline-none transition-all focus:bg-white resize-none"
                                            />
                                        </div>
                                        <button
                                            disabled={submitting}
                                            type="submit"
                                            className="md:col-span-2 h-14 bg-[#1B3358] text-white font-black uppercase tracking-widest rounded-xl hover:opacity-90 active:scale-95 transition-all text-xs flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg mt-2 cursor-pointer"
                                        >
                                            {submitting ? <Loader2 className="animate-spin" size={16} /> : "Get Personalized Plan"}
                                            {!submitting && <ArrowRight size={15} />}
                                        </button>
                                    </form>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </section>
    );
}