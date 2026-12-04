"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, Facebook, Instagram, Linkedin, Twitter, Loader2, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getApiBase } from "@/lib/askDbi";

// Pincode Partner's own channels (same links as the site footer), each with its brand colour
const CHANNELS = [
    { label: "X", href: "https://x.com/DigitalBookOfIN", Icon: Twitter, color: "#0f172a" },
    { label: "Facebook", href: "https://www.facebook.com/digitalbookofindia", Icon: Facebook, color: "#1877f2" },
    { label: "Instagram", href: "https://www.instagram.com/digitalbookofindia4", Icon: Instagram, color: "#e1306c" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/digitalbookofindia/", Icon: Linkedin, color: "#0a66c2" },
];

const PLATFORMS = [
    { value: "youtube", label: "YouTube" },
    { value: "instagram", label: "Instagram" },
    { value: "facebook", label: "Facebook" },
    { value: "x", label: "X" },
    { value: "linkedin", label: "LinkedIn" },
    { value: "other", label: "Other" },
];

const inputCls =
    "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium outline-none transition-colors placeholder:text-muted-foreground focus:border-[#6d28d9] focus:ring-2 focus:ring-[#6d28d9]/20";
const labelCls = "mb-1 block text-xs font-bold text-muted-foreground";

function CreatorEnquiryForm() {
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [platform, setPlatform] = useState("youtube");
    const [channelLink, setChannelLink] = useState("");
    const [message, setMessage] = useState("");
    const [trap, setTrap] = useState(""); // honeypot: real visitors never see or fill this
    const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
    const [error, setError] = useState("");

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        const mobile = phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
        if (name.trim().length < 2) return setError("Please enter your name.");
        if (!/^[6-9]\d{9}$/.test(mobile)) return setError("Please enter a valid 10-digit mobile number.");
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Please enter a valid email address.");

        setState("sending");
        try {
            const res = await fetch(`${getApiBase()}/creator-enquiries`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: name.trim(),
                    phone: mobile,
                    email: email.trim(),
                    platform,
                    channelLink: channelLink.trim(),
                    message: message.trim(),
                    website: trap,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || data.success === false) throw new Error(data.error || "Could not send your enquiry.");
            setState("sent");
        } catch (err: any) {
            setState("idle");
            setError(err?.message || "Could not send your enquiry. Please try again.");
        }
    };

    if (state === "sent") {
        return (
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/40">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <p className="mt-3 text-xl font-black text-emerald-900 dark:text-emerald-200">Thank you, we have your enquiry.</p>
                <p className="mt-1 text-sm font-medium text-emerald-800 dark:text-emerald-300">The Pincode Partner team will get back to you. We have also sent a confirmation to your email.</p>
            </div>
        );
    }

    return (
        <form onSubmit={submit} noValidate className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold sm:text-2xl">Want to collaborate? Send us an enquiry</h2>
            <p className="mt-1 text-sm text-muted-foreground">Tell us about your channel and the Pincode Partner team will contact you.</p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelCls} htmlFor="cs-name">Your name *</label>
                    <input id="cs-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={200} />
                </div>
                <div>
                    <label className={labelCls} htmlFor="cs-phone">Mobile number *</label>
                    <input id="cs-phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="10 digit number" maxLength={20} />
                </div>
                <div>
                    <label className={labelCls} htmlFor="cs-email">Email *</label>
                    <input id="cs-email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={200} />
                </div>
                <div>
                    <label className={labelCls} htmlFor="cs-platform">Your main channel</label>
                    <select id="cs-platform" className={inputCls} value={platform} onChange={(e) => setPlatform(e.target.value)}>
                        {PLATFORMS.map((p) => (
                            <option key={p.value} value={p.value}>{p.label}</option>
                        ))}
                    </select>
                </div>
                <div className="sm:col-span-2">
                    <label className={labelCls} htmlFor="cs-link">Link to your channel or profile</label>
                    <input id="cs-link" className={inputCls} value={channelLink} onChange={(e) => setChannelLink(e.target.value)} placeholder="https://" maxLength={500} />
                </div>
                <div className="sm:col-span-2">
                    <label className={labelCls} htmlFor="cs-msg">Message (optional)</label>
                    <textarea id="cs-msg" rows={4} className={inputCls} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} placeholder="Tell us how you would like to collaborate" />
                </div>
            </div>

            {/* honeypot */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
            </div>

            {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-600">{error}</p>}

            <button
                type="submit"
                disabled={state === "sending"}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6d28d9] px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-[#5b21b6] active:scale-95 disabled:opacity-60 sm:w-auto"
            >
                {state === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending</> : "Send enquiry"}
            </button>
        </form>
    );
}

export default function CreatorStudioClient() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            <main className="pt-36 pb-24">
                <div className="mx-auto w-full max-w-6xl px-4">
                    <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
                        <ArrowLeft size={16} /> Back to home
                    </Link>

                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                        <h1 className="sr-only">Pincode Partner Creator Studio: coming soon</h1>
                        <Image
                            src="/assets/creator-studio/banner.webp"
                            alt="Pincode Partner Creator Studio, coming soon. If you are a creator and want to collaborate with us, you can connect with us on any of our channels: X, Facebook, Instagram and LinkedIn."
                            width={1600}
                            height={533}
                            priority
                            sizes="(max-width: 1152px) 100vw, 1152px"
                            className="h-auto w-full rounded-[1.5rem] border border-border shadow-lg"
                        />
                    </motion.div>

                    {/* The banner text is small on a phone, so the same words are repeated here as real text. */}
                    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-8 text-center">
                        <p className="mx-auto max-w-xl text-base text-muted-foreground sm:text-lg">
                            If you are a creator and want to <strong className="text-foreground">collaborate</strong> with us, you can connect with us on any of our channels.
                        </p>
                        <ul className="mt-5 flex flex-wrap items-center justify-center gap-2.5" aria-label="Pincode Partner channels">
                            {CHANNELS.map(({ label, href, Icon, color }) => (
                                <li key={label}>
                                    <a
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2 text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                                    >
                                        <Icon size={18} style={{ color }} aria-hidden="true" />
                                        {label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </motion.section>

                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="relative mx-auto mt-10 max-w-3xl">
                        <CreatorEnquiryForm />
                    </motion.div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
