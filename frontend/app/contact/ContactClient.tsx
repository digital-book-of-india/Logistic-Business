"use client";

import React from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import {
    CheckCircle2, Loader2, Send, User, Mail, Phone, MessageSquare, AlertCircle,
    LifeBuoy, FileWarning, ShieldCheck, ArrowRight, Headphones, Handshake, Lightbulb
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";

const CARD = "rounded-3xl border border-slate-200/80 bg-white/90 backdrop-blur-sm shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)]";
const INPUT = "w-full h-12 sm:h-[52px] rounded-xl bg-slate-50/80 border border-slate-200 text-[#0d1d3a] text-sm font-medium placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100";
const LABEL = "block text-slate-600 text-[11px] font-extrabold uppercase tracking-widest mb-2";
const LINK = "text-[#2563eb] font-semibold underline decoration-blue-300 underline-offset-2 hover:decoration-[#2563eb] transition-colors";

const QUICK_LINKS = [
    { href: "/support", icon: LifeBuoy, title: "Support", desc: "Registration and verification questions" },
    { href: "/report-error", icon: FileWarning, title: "Report an Error", desc: "Flag incorrect listing data" },
    { href: "/safety", icon: ShieldCheck, title: "Safety", desc: "How Pincode Partner protects users from fraud" },
];

export default function ContactClient() {
    const { isLoggedIn, user, type, loading: authLoading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [isLoading, setIsLoading] = React.useState(false);
    const [isSubmitted, setIsSubmitted] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [formData, setFormData] = React.useState({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        fax: "",      // Honeypot
        website: "",  // Honeypot
    });

    // Pre-fill form when user logs in
    useEffect(() => {
        if (isLoggedIn && user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || user.businessName || "",
                email: user.email || "",
                phone: user.phone || ""
            }));
        }
    }, [isLoggedIn, user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isLoggedIn) {
            router.push(`/login?redirect=${pathname}`);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const submissionData = {
                ...formData,
                submittedBy: user?._id || user?.id,
                submittedByModel: type === 'business' ? 'Business' : 'User'
            };

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contact`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(submissionData),
            });

            const data = await response.json();

            if (data.success) {
                setIsSubmitted(true);
            } else {
                setError(data.error || "Something went wrong. Please try again.");
            }
        } catch (err) {
            setError("Connection error. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white relative overflow-hidden text-[#0d1d3a] font-sans antialiased">
            {/* Background geometry */}
            <div className="absolute -top-10 sm:-top-12 -right-10 sm:-right-14 w-44 sm:w-60 lg:w-72 h-44 sm:h-60 lg:h-72 rounded-full bg-[#cadbec]/70 pointer-events-none z-0" />
            <div className="absolute top-[30%] -left-16 sm:-left-24 w-52 sm:w-72 lg:w-80 h-52 sm:h-72 lg:h-80 rounded-full bg-[#d2e2f0]/60 pointer-events-none z-0" />
            <div className="absolute top-[36%] -left-6 sm:-left-10 w-28 sm:w-36 h-28 sm:h-36 rounded-full border-[8px] sm:border-[12px] border-[#c0d5e8]/45 pointer-events-none z-0" />
            <div className="absolute top-[62%] -right-16 sm:-right-24 w-48 sm:w-64 lg:w-72 h-48 sm:h-64 lg:h-72 rounded-full bg-[#d6e5f3]/60 pointer-events-none z-0" />

            <Navbar />

            <main className="pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-24 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">

                    {/* ─── Hero ─── */}
                    <motion.header
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-center mb-10 sm:mb-14 max-w-3xl mx-auto"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#2563eb] text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.18em] mb-5">
                            <Headphones size={14} /> Contact Us
                        </div>
                        <h1 className="text-3xl sm:text-5xl lg:text-[58px] font-black tracking-tight font-display leading-[1.08]">
                            We&apos;re Here to <span className="font-serif italic font-normal text-[#2563eb]">Help You</span>
                        </h1>
                        <p className="mt-5 text-base sm:text-lg font-medium text-slate-600 leading-relaxed">
                            Feel free to reach out to us with any inquiries or concerns. We&apos;re dedicated to connecting shippers with trusted transporters, fleet operators, warehouses and courier partners across India.
                        </p>
                    </motion.header>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

                        {/* ─── Info panel ─── */}
                        <motion.aside
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="lg:col-span-5 space-y-5 order-2 lg:order-1"
                        >
                            <div className="rounded-3xl p-6 sm:p-8 relative overflow-hidden bg-gradient-to-br from-[#2563eb] via-[#3b82f6] to-[#1d4ed8] text-white shadow-[0_20px_44px_-14px_rgba(37,99,235,0.6)]">
                                <div className="absolute -bottom-16 -right-10 w-48 h-48 rounded-full border-[16px] border-white/10 pointer-events-none" />
                                <div className="absolute -top-10 -left-10 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />
                                <div className="relative">
                                    <h2 className="text-xl sm:text-2xl font-black tracking-tight mb-3">
                                        Talk to the <span className="font-serif italic font-normal">Pincode Partner Team</span>
                                    </h2>
                                    <p className="text-sm text-blue-50 font-medium leading-relaxed mb-6">
                                        This form goes directly to the Pincode Partner team for general questions, partnership inquiries, and platform feedback.
                                    </p>
                                    <div className="grid grid-cols-3 gap-2 mb-6">
                                        {[{ icon: MessageSquare, t: "Questions" }, { icon: Handshake, t: "Partnerships" }, { icon: Lightbulb, t: "Feedback" }].map(({ icon: I, t }) => (
                                            <div key={t} className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white/10 border border-white/15 text-center">
                                                <I size={18} className="text-white" />
                                                <span className="text-[10px] sm:text-[11px] font-bold">{t}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/10 border border-white/20">
                                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-md">
                                            <Mail size={18} className="text-[#2563eb]" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[10px] uppercase tracking-widest font-extrabold text-blue-100">Or email us at</p>
                                            <ObfuscatedEmail user="contact" domain="pincodepartner.com" className="text-sm sm:text-base font-bold text-white underline decoration-white/40 underline-offset-2 hover:decoration-white break-all" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className={`${CARD} p-5 sm:p-6`}>
                                <p className="text-sm font-black tracking-tight mb-1">Looking for something specific?</p>
                                <p className="text-[13px] text-slate-500 font-medium mb-4">
                                    Visit <Link href="/support" className={LINK}>Support</Link> for registration and verification questions, <Link href="/report-error" className={LINK}>Report an Error</Link> to flag incorrect listing data, or <Link href="/safety" className={LINK}>Safety</Link> to learn how Pincode Partner protects users from fraud.
                                </p>
                                <div className="space-y-2">
                                    {QUICK_LINKS.map(({ href, icon: Icon, title, desc }) => (
                                        <Link
                                            key={href}
                                            href={href}
                                            className="group flex items-center gap-3 p-3 rounded-2xl border border-slate-200/80 bg-white hover:border-blue-200 hover:bg-blue-50/40 transition-all"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center shrink-0 shadow-[0_4px_10px_-2px_rgba(37,99,235,0.25)]">
                                                <Icon size={17} className="text-[#2563eb]" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-extrabold">{title}</p>
                                                <p className="text-xs text-slate-500 font-medium truncate">{desc}</p>
                                            </div>
                                            <ArrowRight size={16} className="text-slate-300 group-hover:text-[#2563eb] group-hover:translate-x-0.5 transition-all shrink-0" />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </motion.aside>

                        {/* ─── Form ─── */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.15 }}
                            className="lg:col-span-7 order-1 lg:order-2"
                        >
                            <div className={`${CARD} p-5 sm:p-8 lg:p-10`}>
                                {!isSubmitted ? (
                                    <form onSubmit={handleSubmit} className="space-y-5">
                                        {/* Honeypot fields - Hidden from users */}
                                        <div className="hidden" aria-hidden="true">
                                            <input
                                                type="text"
                                                name="fax"
                                                value={formData.fax}
                                                onChange={handleChange}
                                                tabIndex={-1}
                                                autoComplete="off"
                                            />
                                            <input
                                                type="text"
                                                name="website"
                                                value={formData.website}
                                                onChange={handleChange}
                                                tabIndex={-1}
                                                autoComplete="off"
                                            />
                                        </div>

                                        <div className="mb-2">
                                            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                                                Send us a <span className="font-serif italic font-normal text-[#2563eb]">Message</span>
                                            </h2>
                                            <p className="text-sm text-slate-500 font-medium mt-1">Fill in the details below and our team will get back to you.</p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div>
                                                <label htmlFor="contact-name" className={LABEL}>Your Name</label>
                                                <div className="relative">
                                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                    <input id="contact-name" name="name" required value={formData.name} onChange={handleChange} placeholder="Enter your name" autoComplete="name" className={`${INPUT} pl-11 pr-4`} />
                                                </div>
                                            </div>
                                            <div>
                                                <label htmlFor="contact-email" className={LABEL}>Your Email</label>
                                                <div className="relative">
                                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                    <input id="contact-email" name="email" type="email" required value={formData.email} onChange={handleChange} placeholder="Enter your email" autoComplete="email" className={`${INPUT} pl-11 pr-4`} />
                                                </div>
                                            </div>
                                            <div>
                                                <label htmlFor="contact-phone" className={LABEL}>Phone Number</label>
                                                <div className="relative">
                                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                    <input id="contact-phone" name="phone" type="tel" inputMode="tel" required value={formData.phone} onChange={handleChange} placeholder="Enter your phone number" autoComplete="tel" className={`${INPUT} pl-11 pr-4`} />
                                                </div>
                                            </div>
                                            <div>
                                                <label htmlFor="contact-subject" className={LABEL}>Subject</label>
                                                <div className="relative">
                                                    <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                    <input id="contact-subject" name="subject" required value={formData.subject} onChange={handleChange} placeholder="How can we help?" className={`${INPUT} pl-11 pr-4`} />
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <label htmlFor="contact-message" className={`${LABEL} !mb-0`}>Message</label>
                                                <span className="text-[11px] font-semibold text-slate-400">{formData.message.length} chars</span>
                                            </div>
                                            <textarea
                                                id="contact-message"
                                                name="message"
                                                required
                                                value={formData.message}
                                                onChange={handleChange}
                                                placeholder="Type your message here..."
                                                className="w-full min-h-[170px] rounded-xl bg-slate-50/80 border border-slate-200 text-[#0d1d3a] text-sm font-medium placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 resize-none p-4"
                                            />
                                        </div>

                                        {error && (
                                            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center gap-3">
                                                <AlertCircle size={16} className="shrink-0" />
                                                <span className="text-sm font-medium">{error}</span>
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="w-full h-14 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-base inline-flex items-center justify-center gap-2.5 shadow-[0_10px_24px_-8px_rgba(37,99,235,0.65)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-60 disabled:translate-y-0"
                                        >
                                            {isLoading ? (
                                                <><Loader2 className="animate-spin" size={20} /> Submitting...</>
                                            ) : (
                                                <><Send size={18} /> Submit</>
                                            )}
                                        </button>
                                    </form>
                                ) : (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="py-10 sm:py-14 flex flex-col items-center gap-5 text-center"
                                    >
                                        <div className="relative">
                                            <div className="absolute inset-0 rounded-full bg-emerald-300/40 blur-xl" />
                                            <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[0_14px_30px_-8px_rgba(16,185,129,0.6)]">
                                                <CheckCircle2 size={40} className="text-white" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
                                                Message <span className="font-serif italic font-normal text-[#2563eb]">Sent!</span>
                                            </h3>
                                            <p className="text-slate-600 font-medium">Thank you for reaching out. We&apos;ll get back to you shortly.</p>
                                        </div>
                                        <button
                                            onClick={() => setIsSubmitted(false)}
                                            className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-full border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all"
                                        >
                                            Send Another Message
                                        </button>
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
