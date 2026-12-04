"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const API = process.env.NEXT_PUBLIC_API_URL || "/api";

// Always-available enquiry topics, shown with the business's own products/services
const DEFAULT_TOPICS = [
    "General enquiry",
    "Price / quotation",
    "Product details",
    "Service booking",
    "Bulk / corporate order",
    "Timings & availability",
    "Other",
];

export default function BusinessEnquiryForm({
    businessId,
    businessName,
    items = [],
}: {
    businessId: string;
    businessName: string;
    items?: string[];
}) {
    const auth = useAuth();
    const [form, setForm] = useState({ item: "", message: "" });
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [key]: e.target.value }));

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (!form.message.trim()) {
            setError("Please write your enquiry.");
            return;
        }
        setSending(true);
        try {
            const res = await fetch(`${API}/business/public/${businessId}/enquiry`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (data.success) {
                setSent(true);
                setForm({ item: "", message: "" });
            } else {
                setError(res.status === 401 ? "Please log in to send an enquiry." : data.error || "Could not send your enquiry. Please try again.");
            }
        } catch {
            setError("Could not connect. Please try again.");
        } finally {
            setSending(false);
        }
    };


    // Login is required to send an enquiry
    if (!auth.loading && !auth.isLoggedIn) {
        return (
            // id="enquiry" so "Send Enquiry" / "Request a quote" scroll here when logged out too
            <section id="enquiry" className="scroll-mt-28 rounded-2xl border border-blue-100 bg-blue-50/60 px-5 py-6 text-center">
                <p className="text-sm font-bold text-[#0d1d3a]">Please log in to send an enquiry.</p>
                <p className="mt-1 text-xs text-slate-500">Your name and contact details are taken from your account.</p>
                <Link
                    href={`/login?redirect=${encodeURIComponent(typeof window !== "undefined" ? window.location.pathname + "#enquiry" : "/")}`}
                    className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-black text-sm uppercase tracking-wider px-8 py-3 shadow-md shadow-blue-500/20 transition-all"
                >
                    Login to continue
                </Link>
            </section>
        );
    }

    const field =
        "w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all";

    return (
        <section id="enquiry" className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs scroll-mt-28">
            <div className="flex items-center gap-3 mb-2">
                <div className="h-6 w-1.5 rounded-full bg-[#2563eb]" />
                <h3 className="text-lg md:text-xl font-black uppercase tracking-wider text-[#0d1d3a]">Send an Enquiry</h3>
            </div>
            <p className="text-sm text-slate-500 mb-6">
                Ask <span className="font-bold text-slate-700">{businessName}</span> about their products, services or pricing. The
                business will see your enquiry in its dashboard and contact you.
            </p>

            {sent ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-6 text-center">
                    <CheckCircle2 className="mx-auto mb-2 text-emerald-600" size={34} />
                    <p className="font-black text-emerald-800">Enquiry sent!</p>
                    <p className="text-sm text-emerald-700 mt-1">The business will get back to you on the number you gave.</p>
                    <button
                        type="button"
                        onClick={() => setSent(false)}
                        className="mt-4 text-sm font-bold text-emerald-700 underline cursor-pointer"
                    >
                        Send another enquiry
                    </button>
                </div>
            ) : (
                <form onSubmit={submit} className="grid gap-4">
                    <p className="text-xs font-semibold text-slate-500">
                        Sending as <span className="text-slate-800">{auth.user?.name || auth.user?.businessName || "your account"}</span>. Your account contact details will be shared with the business.
                    </p>
                    <select className={field} value={form.item} onChange={set("item")}>
                            <option value="">Enquiring about (optional)</option>
                            <optgroup label="Topic">
                                {DEFAULT_TOPICS.map((name) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </optgroup>
                            {items.length > 0 && (
                                <optgroup label="Their products & services">
                                    {items.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                        </select>
                    <textarea
                        className={`${field} h-28 py-3 resize-none`}
                        placeholder="Write your enquiry, quantity or budget... *"
                        value={form.message}
                        onChange={set("message")}
                        maxLength={1500}
                    />
                    {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
                    <button
                        type="submit"
                        disabled={sending}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white font-black text-sm uppercase tracking-wider px-8 py-3.5 shadow-md shadow-blue-500/20 transition-all cursor-pointer sm:w-fit"
                    >
                        {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                        {sending ? "Sending..." : "Send Enquiry"}
                    </button>
                </form>
            )}
        </section>
    );
}
