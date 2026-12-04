"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
    FileWarning, Phone, MapPin, Store, HelpCircle, Search, Send, Loader2,
    CheckCircle2, Mail, ShieldCheck, ClipboardCheck, ArrowLeft
} from "lucide-react";

const CARD = "rounded-3xl border border-slate-200/80 bg-white/90 backdrop-blur-sm shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)]";
const LABEL = "block text-slate-600 text-[11px] font-extrabold uppercase tracking-widest mb-2";

const ERROR_TYPES = [
    { value: "phone", label: "Incorrect Phone Number", icon: Phone },
    { value: "address", label: "Wrong Address", icon: MapPin },
    { value: "closed", label: "Business is Permanently Closed", icon: Store },
    { value: "other", label: "Other", icon: HelpCircle },
];

export default function ReportErrorClient() {
    const { isLoggedIn, user, type, loading: authLoading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        businessNameOrUrl: '',
        errorType: '',
        details: '',
        fax: '',      // Honeypot
        website: ''   // Honeypot
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isLoggedIn) {
            router.push(`/login?redirect=${pathname}`);
            return;
        }

        setLoading(true);

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            const submissionData = {
                ...formData,
                submittedBy: user?._id || user?.id,
                submittedByModel: type === 'business' ? 'Business' : 'User'
            };
            await axios.post(`${API_URL}/data-reports`, submissionData);
            setSubmitted(true);
            toast.success("Report submitted successfully");
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Failed to submit report");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white relative overflow-hidden text-[#0d1d3a] font-sans antialiased">
            {/* Background geometry */}
            <div className="absolute -top-10 sm:-top-12 -right-10 sm:-right-14 w-44 sm:w-60 lg:w-72 h-44 sm:h-60 lg:h-72 rounded-full bg-[#cadbec]/70 pointer-events-none z-0" />
            <div className="absolute top-[32%] -left-16 sm:-left-24 w-52 sm:w-72 lg:w-80 h-52 sm:h-72 lg:h-80 rounded-full bg-[#d2e2f0]/60 pointer-events-none z-0" />
            <div className="absolute top-[38%] -left-6 sm:-left-10 w-28 sm:w-36 h-28 sm:h-36 rounded-full border-[8px] sm:border-[12px] border-[#c0d5e8]/45 pointer-events-none z-0" />
            <div className="absolute top-[64%] -right-16 sm:-right-24 w-48 sm:w-64 lg:w-72 h-48 sm:h-64 lg:h-72 rounded-full bg-[#d6e5f3]/60 pointer-events-none z-0" />

            <div className="relative z-10 flex flex-col min-h-screen">
                <Navbar />

                <main className="pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-24 flex-1">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">

                        {/* ─── Hero ─── */}
                        <motion.header
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-center mb-8 sm:mb-10"
                        >
                            <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-5">
                                <div className="absolute inset-0 rounded-[1.5rem] bg-blue-300/40 blur-xl" />
                                <div className="relative w-full h-full rounded-[1.5rem] bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] flex items-center justify-center shadow-[0_16px_34px_-8px_rgba(37,99,235,0.6),inset_0_2px_0_rgba(255,255,255,0.25)]">
                                    <FileWarning className="w-8 h-8 sm:w-10 sm:h-10 text-white" strokeWidth={2.2} />
                                </div>
                            </div>
                            <p className="text-[11px] sm:text-xs font-extrabold text-[#2563eb] tracking-[0.2em] uppercase mb-2">Data Accuracy</p>
                            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black tracking-tight font-display leading-[1.08]">
                                Report a <span className="font-serif italic font-normal text-[#2563eb]">Data Error</span>
                            </h1>
                            <p className="mt-4 text-sm sm:text-base font-medium text-slate-600 leading-relaxed max-w-xl mx-auto">
                                Help us keep our business listings accurate. If you found incorrect information, please let us know below, or email{" "}
                                <ObfuscatedEmail user="report" domain="digitalbookofindia.com" className="text-[#2563eb] font-semibold underline decoration-blue-300 underline-offset-2 hover:decoration-[#2563eb]" />.
                            </p>
                        </motion.header>

                        {/* ─── How it works strip ─── */}
                        {!submitted && (
                            <motion.div
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.05 }}
                                className="grid grid-cols-3 gap-2 sm:gap-3 mb-6"
                            >
                                {[
                                    { icon: Search, t: "You report" },
                                    { icon: ShieldCheck, t: "We verify" },
                                    { icon: ClipboardCheck, t: "We correct" },
                                ].map(({ icon: I, t }, i) => (
                                    <div key={t} className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 p-3 sm:p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_8px_rgba(15,23,42,0.04)] text-center sm:text-left">
                                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center shrink-0 shadow-[0_4px_10px_-2px_rgba(37,99,235,0.25)]">
                                            <I size={16} className="text-[#2563eb]" />
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Step {i + 1}</p>
                                            <p className="text-xs sm:text-[13px] font-extrabold">{t}</p>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        )}

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className={`${CARD} p-5 sm:p-8`}
                        >
                            {submitted ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="py-8 sm:py-10 flex flex-col items-center gap-5 text-center"
                                >
                                    <div className="relative">
                                        <div className="absolute inset-0 rounded-full bg-emerald-300/40 blur-xl" />
                                        <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[0_14px_30px_-8px_rgba(16,185,129,0.6)]">
                                            <CheckCircle2 size={40} className="text-white" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                                            Thank <span className="font-serif italic font-normal text-[#2563eb]">you!</span>
                                        </h2>
                                        <p className="text-slate-600 font-medium max-w-md">
                                            Your report has been submitted successfully. Our team will verify and correct the information shortly.
                                        </p>
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mt-2">
                                        <button
                                            onClick={() => {
                                                setSubmitted(false);
                                                setFormData({ businessNameOrUrl: '', errorType: '', details: '', fax: '', website: '' });
                                            }}
                                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-sm shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-95 transition-all"
                                        >
                                            Report Another Issue
                                        </button>
                                        <Link
                                            href="/"
                                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all"
                                        >
                                            <ArrowLeft size={15} /> Back to Home
                                        </Link>
                                    </div>
                                </motion.div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Honeypot fields - Hidden from users */}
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

                                    <div>
                                        <label htmlFor="report-business" className={LABEL}>Business Name or URL</label>
                                        <div className="relative">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                id="report-business"
                                                type="text"
                                                required
                                                value={formData.businessNameOrUrl}
                                                onChange={(e) => setFormData({ ...formData, businessNameOrUrl: e.target.value })}
                                                placeholder="e.g. Business Name or URL of the page"
                                                className="w-full h-12 sm:h-[52px] rounded-xl bg-slate-50/80 border border-slate-200 text-[#0d1d3a] text-sm font-medium placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 pl-11 pr-4"
                                            />
                                        </div>
                                    </div>

                                    <fieldset>
                                        <legend className={LABEL}>What is incorrect?</legend>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            {ERROR_TYPES.map(({ value, label, icon: Icon }) => {
                                                const selected = formData.errorType === value;
                                                return (
                                                    <label
                                                        key={value}
                                                        className={`relative flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-blue-100 ${selected
                                                            ? "bg-blue-50 border-[#2563eb] shadow-[0_8px_20px_-10px_rgba(37,99,235,0.55)]"
                                                            : "bg-white border-slate-200 hover:border-blue-200 hover:bg-slate-50/60"
                                                            }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="errorType"
                                                            value={value}
                                                            required
                                                            checked={selected}
                                                            onChange={(e) => setFormData({ ...formData, errorType: e.target.value })}
                                                            className="sr-only"
                                                        />
                                                        <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${selected
                                                            ? "bg-[#2563eb] text-white shadow-[0_6px_14px_-4px_rgba(37,99,235,0.6)]"
                                                            : "bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 text-[#2563eb]"
                                                            }`}>
                                                            <Icon size={17} />
                                                        </span>
                                                        <span className={`text-sm font-bold leading-snug ${selected ? "text-[#1d4ed8]" : "text-[#0d1d3a]"}`}>{label}</span>
                                                        <span className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selected ? "border-[#2563eb] bg-[#2563eb]" : "border-slate-300"}`}>
                                                            {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </fieldset>

                                    <div>
                                        <label htmlFor="report-details" className={LABEL}>Additional Details</label>
                                        <textarea
                                            id="report-details"
                                            rows={4}
                                            value={formData.details}
                                            onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                                            placeholder="Provide more details to help us verify the correction..."
                                            className="w-full min-h-[130px] rounded-xl bg-slate-50/80 border border-slate-200 text-[#0d1d3a] text-sm font-medium placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 resize-none p-4"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full h-14 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-base inline-flex items-center justify-center gap-2.5 shadow-[0_10px_24px_-8px_rgba(37,99,235,0.65)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-60 disabled:translate-y-0"
                                    >
                                        {loading ? <><Loader2 className="animate-spin" size={20} /> Submitting...</> : <><Send size={18} /> Submit Report</>}
                                    </button>
                                </form>
                            )}
                        </motion.div>

                        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500 font-medium text-center flex-wrap">
                            <Mail size={14} className="text-[#2563eb]" />
                            <span>Have a general question instead?</span>
                            <Link href="/contact" className="text-[#2563eb] font-bold hover:underline">Contact us</Link>
                        </div>
                    </div>
                </main>

                <Footer />
            </div>
        </div>
    );
}
