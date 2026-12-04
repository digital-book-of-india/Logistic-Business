"use client";

import React, { useState } from "react";
import { Loader2, CheckCircle2, X } from "lucide-react";
import { getApiBase, type SecurityProduct } from "@/lib/askDbi";

// Pricing / question enquiry for DBI CounterGuard and DBI WatchGuard.
// No price is ever shown: the DBI team shares pricing after the enquiry (saved as a product enquiry the admin sees in the
// DBI CounterGuard / DBI WatchGuard sections; it also notifies the team and emails the customer).
export type EnquiryProduct = SecurityProduct | "both" | "unsure";

const PRODUCT_LABEL: Record<EnquiryProduct, string> = {
    counterguard: "DBI CounterGuard",
    watchguard: "DBI WatchGuard",
    both: "DBI CounterGuard + DBI WatchGuard",
    unsure: "Not sure yet",
};

const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const labelCls = "mb-1 block text-xs font-bold text-slate-600";

export function EnquiryForm({
    initialProduct = "unsure",
    onDone,
    className = "",
}: {
    initialProduct?: EnquiryProduct;
    onDone?: () => void;
    className?: string;
}) {
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [shop, setShop] = useState("");
    const [product, setProduct] = useState<EnquiryProduct>(initialProduct);
    const [question, setQuestion] = useState("");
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
            const res = await fetch(`${getApiBase()}/security-enquiries`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    product,
                    name: name.trim(),
                    phone: mobile,
                    email: email.trim(),
                    shop: shop.trim(),
                    question: question.trim(),
                    source: "website",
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
            <div className={`rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center ${className}`}>
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <p className="mt-3 text-lg font-black text-emerald-900">Thank you, we have your enquiry.</p>
                <p className="mt-1 text-sm font-medium text-emerald-800">
                    The DBI team will contact you with the pricing and details. We have also sent a confirmation to your email.
                </p>
                {onDone && (
                    <button
                        type="button"
                        onClick={onDone}
                        className="mt-4 rounded-full bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                        Close
                    </button>
                )}
            </div>
        );
    }

    return (
        <form onSubmit={submit} className={`space-y-3.5 text-left ${className}`} style={{ fontFamily: "var(--font-poppins), 'Poppins', sans-serif" }} noValidate>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                    <label className={labelCls} htmlFor="enq-name">Your name *</label>
                    <input id="enq-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" />
                </div>
                <div>
                    <label className={labelCls} htmlFor="enq-phone">Mobile number *</label>
                    <input id="enq-phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" inputMode="numeric" autoComplete="tel" />
                </div>
                <div>
                    <label className={labelCls} htmlFor="enq-email">Email *</label>
                    <input id="enq-email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
                </div>
                <div>
                    <label className={labelCls} htmlFor="enq-shop">Shop / business and city</label>
                    <input id="enq-shop" className={inputCls} value={shop} onChange={(e) => setShop(e.target.value)} placeholder="e.g. Mobile shop, Delhi" />
                </div>
            </div>
            <div>
                <label className={labelCls} htmlFor="enq-product">Which product are you interested in?</label>
                <select id="enq-product" className={inputCls} value={product} onChange={(e) => setProduct(e.target.value as EnquiryProduct)}>
                    {(Object.keys(PRODUCT_LABEL) as EnquiryProduct[]).map((k) => (
                        <option key={k} value={k}>{PRODUCT_LABEL[k]}</option>
                    ))}
                </select>
            </div>
            <div>
                <label className={labelCls} htmlFor="enq-q">Your question (optional)</label>
                <textarea id="enq-q" rows={3} className={inputCls} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask anything about pricing, the DBI hardware device, installation or your cameras." />
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600">{error}</p>}
            <button
                type="submit"
                disabled={state === "sending"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-5 py-3 text-sm font-black text-white shadow-md transition-all hover:bg-[#1e40af] active:scale-[0.99] disabled:opacity-60"
            >
                {state === "sending" ? <Loader2 size={16} className="animate-spin" /> : null}
                Send enquiry
            </button>
            <p className="text-center text-[11px] font-medium text-slate-500">
                Pricing is shared by the DBI team for your shop. We will not share your details.
            </p>
        </form>
    );
}

export function EnquiryModal({
    product,
    onClose,
}: {
    product: EnquiryProduct;
    onClose: () => void;
}) {
    return (
        <div
            className="fixed inset-0 z-[10002] flex items-end justify-center bg-slate-900/55 p-3 backdrop-blur-sm sm:items-center"
            onClick={onClose}
            role="presentation"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Pricing enquiry"
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 shadow-[0_24px_60px_-16px_rgba(15,23,42,0.45)] sm:p-7"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                >
                    <X size={16} />
                </button>
                <h3 className="pr-8 text-xl font-black text-[#0d1d3a]">Get pricing and details</h3>
                <p className="mb-4 mt-1 text-sm font-medium text-slate-600">
                    Pricing is different for each product and shop. Fill this form and your question will reach the DBI team.
                </p>
                <EnquiryForm initialProduct={product} onDone={onClose} />
            </div>
        </div>
    );
}
