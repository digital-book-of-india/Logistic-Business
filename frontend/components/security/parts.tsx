"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, MessageCircle, Check, X as XIcon, Mail } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EnquiryForm, type EnquiryProduct } from "@/components/ask/EnquiryForm";

export type Accent = { main: string; dark: string; soft: string };

export function PageShell({ children }: { children: React.ReactNode }) {
    return (
        <div
            className="min-h-screen bg-gradient-to-b from-[#f3f7fb] via-white to-[#f3f7fb] text-slate-900 [&_*]:font-[inherit]"
            style={{ fontFamily: "var(--font-poppins), 'Poppins', sans-serif" }}
        >
            <Navbar />
            <main className="pb-20 pt-32 sm:pt-36">{children}</main>
            <Footer />
        </div>
    );
}

export function Wrap({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

export function BackLink() {
    return (
        <Link href="/" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900">
            <ArrowLeft size={16} /> Back to home
        </Link>
    );
}

export function Section({
    id,
    eyebrow,
    title,
    subtitle,
    accent,
    children,
    className = "",
}: {
    id?: string;
    eyebrow?: string;
    title: React.ReactNode;
    subtitle?: string;
    accent: Accent;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <section id={id} className={`mt-16 scroll-mt-32 sm:mt-24 ${className}`}>
            <Wrap>
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.45 }}
                    className="mx-auto mb-8 max-w-3xl text-center sm:mb-10"
                >
                    {eyebrow && (
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: accent.main }}>
                            {eyebrow}
                        </p>
                    )}
                    <h2 className="text-2xl font-black leading-tight tracking-tight text-[#0d1d3a] sm:text-4xl">
                        {typeof title === "string" && title.trim().split(" ").length > 3 ? (
                            <>
                                {title.trim().split(" ").slice(0, -2).join(" ")}{" "}
                                <span className="font-serif font-normal italic" style={{ color: accent.main }}>
                                    {title.trim().split(" ").slice(-2).join(" ")}
                                </span>
                            </>
                        ) : (
                            title
                        )}
                    </h2>
                    {subtitle && <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">{subtitle}</p>}
                </motion.div>
                {children}
            </Wrap>
        </section>
    );
}

// a photo / screenshot with a soft frame, sized by its own aspect ratio
export function Shot({
    src,
    alt,
    className = "",
    priority = false,
}: {
    src: string;
    alt: string;
    className?: string;
    priority?: boolean;
}) {
    return (
        <div className={`overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_44px_-18px_rgba(15,42,92,0.35)] ${className}`}>
            <Image src={src} alt={alt} width={0} height={0} sizes="(max-width: 1024px) 100vw, 560px" priority={priority} unoptimized style={{ width: "100%", height: "auto" }} />
        </div>
    );
}

export function HeroActions({
    accent,
    pdf,
    askQuery,
}: {
    accent: Accent;
    pdf: string;
    askQuery: string;
}) {
    return (
        <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
                href="#enquiry"
                style={{ background: accent.main }}
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
            >
                Get pricing &amp; details <ArrowRight size={16} />
            </a>
            <Link
                href={`/?ask=${encodeURIComponent(askQuery)}`}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-400 active:scale-95"
            >
                <MessageCircle size={16} /> Ask DBI AI
            </Link>
        </div>
    );
}

export function Chips({ items, accent }: { items: string[]; accent: Accent }) {
    return (
        <div className="mt-6 flex flex-wrap gap-2">
            {items.map((c) => (
                <span
                    key={c}
                    className="inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm"
                    style={{ borderColor: accent.soft }}
                >
                    <Check size={13} style={{ color: accent.main }} strokeWidth={3} /> {c}
                </span>
            ))}
        </div>
    );
}

export function IconCards({
    items,
    accent,
    cols = 4,
}: {
    items: { icon: React.ReactNode; title: string; text: string }[];
    accent: Accent;
    cols?: 3 | 4;
}) {
    return (
        <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${cols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {items.map((it, i) => (
                <motion.div
                    key={it.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, ${accent.main}, ${accent.dark})` }}>
                        {it.icon}
                    </span>
                    <h3 className="mt-4 text-base font-black leading-tight text-[#0d1d3a]">{it.title}</h3>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-600">{it.text}</p>
                </motion.div>
            ))}
        </div>
    );
}

// numbered steps
export function Steps({ items, accent }: { items: { title: string; text: string }[]; accent: Accent }) {
    return (
        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((s, i) => (
                <motion.li
                    key={s.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="relative rounded-3xl border border-slate-200/80 bg-white p-5 pt-7 shadow-sm"
                >
                    <span
                        className="absolute -top-4 left-5 flex h-9 w-9 items-center justify-center rounded-full text-base font-bold text-white shadow-md"
                        style={{ background: `linear-gradient(135deg, ${accent.main}, ${accent.dark})` }}
                    >
                        {i + 1}
                    </span>
                    <h3 className="text-base font-black text-[#0d1d3a]">{s.title}</h3>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-600">{s.text}</p>
                </motion.li>
            ))}
        </ol>
    );
}

export function CheckList({ items, tone }: { items: string[]; tone: "good" | "bad" }) {
    return (
        <ul className="space-y-2.5">
            {items.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm font-semibold text-slate-700">
                    <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white ${tone === "good" ? "bg-emerald-500" : "bg-red-500"}`}
                    >
                        {tone === "good" ? <Check size={12} strokeWidth={3.5} /> : <XIcon size={12} strokeWidth={3.5} />}
                    </span>
                    {t}
                </li>
            ))}
        </ul>
    );
}

// "Your CCTV -> DBI hardware device -> AI -> you" connection diagram
export function FlowDiagram({
    nodes,
    accent,
}: {
    nodes: { icon: React.ReactNode; title: string; text: string }[];
    accent: Accent;
}) {
    return (
        <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
            {nodes.map((n, i) => (
                <React.Fragment key={n.title}>
                    <div className="flex flex-1 flex-col items-center rounded-3xl border border-slate-200/80 bg-white p-5 text-center shadow-sm">
                        <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, ${accent.main}, ${accent.dark})` }}>
                            {n.icon}
                        </span>
                        <h3 className="mt-3 text-sm font-black text-[#0d1d3a]">{n.title}</h3>
                        <p className="mt-1 text-xs font-medium leading-relaxed text-slate-600">{n.text}</p>
                    </div>
                    {i < nodes.length - 1 && (
                        <ArrowRight className="mx-auto h-6 w-6 shrink-0 rotate-90 text-slate-300 lg:rotate-0" />
                    )}
                </React.Fragment>
            ))}
        </div>
    );
}

export function Panel({
    title,
    tone,
    children,
}: {
    title: string;
    tone: "good" | "bad" | "plain";
    children: React.ReactNode;
}) {
    const border = tone === "good" ? "border-emerald-200 bg-emerald-50/50" : tone === "bad" ? "border-red-200 bg-red-50/50" : "border-slate-200 bg-white";
    const head = tone === "good" ? "text-emerald-700" : tone === "bad" ? "text-red-700" : "text-[#0d1d3a]";
    return (
        <div className={`rounded-3xl border p-5 shadow-sm sm:p-6 ${border}`}>
            <h3 className={`mb-4 text-lg font-black ${head}`}>{title}</h3>
            {children}
        </div>
    );
}

// pricing enquiry + presentation + ask AI. No price is shown anywhere.
export function CtaBlock({
    accent,
    product,
    pdf,
    name,
    askQuery,
    otherHref,
    otherName,
}: {
    accent: Accent;
    product: EnquiryProduct;
    pdf: string;
    name: string;
    askQuery: string;
    otherHref: string;
    otherName: string;
}) {
    return (
        <section id="enquiry" className="mt-16 scroll-mt-28 sm:mt-24">
            <Wrap>
                <div className="grid grid-cols-1 gap-6 overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-[0_24px_60px_-24px_rgba(15,42,92,0.4)] sm:p-8 lg:grid-cols-5 lg:gap-10">
                    <div className="lg:col-span-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: accent.main }}>
                            Interested?
                        </p>
                        <h2 className="mt-2 text-2xl font-black leading-tight text-[#0d1d3a] sm:text-3xl">
                            Get pricing for your shop
                        </h2>
                        <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600">
                            {name} runs on the DBI hardware device and works with the cameras you already have. Pricing is different for each product and shop, so fill the form and your question will reach the DBI team.
                        </p>
                        <div className="mt-5 space-y-2.5">
                            <Link
                                href={`/?ask=${encodeURIComponent(askQuery)}`}
                                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100"
                            >
                                <MessageCircle size={18} style={{ color: accent.main }} /> Ask DBI AI your questions
                            </Link>
                            <a
                                href="mailto:contact@digitalbookofindia.com"
                                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100"
                            >
                                <Mail size={18} style={{ color: accent.main }} /> contact@digitalbookofindia.com
                            </a>
                        </div>
                    </div>
                    <div className="lg:col-span-3">
                        <EnquiryForm initialProduct={product} />
                    </div>
                </div>

                <p className="mt-6 text-center text-sm font-semibold text-slate-600">
                    Also see{" "}
                    <Link href={otherHref} className="font-bold underline underline-offset-4" style={{ color: accent.main }}>
                        {otherName}
                    </Link>
                </p>
            </Wrap>
        </section>
    );
}
