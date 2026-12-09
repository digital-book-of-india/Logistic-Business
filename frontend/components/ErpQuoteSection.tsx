"use client";

import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Boxes, Send, Loader2, CheckCircle2, X, ArrowRight } from "lucide-react";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";

const LABEL = "block text-[12px] font-bold uppercase tracking-[0.1em] text-slate-500 mb-1.5";
const FIELD =
    "w-full h-12 rounded-xl bg-slate-50/80 border border-slate-200 text-[#0d1d3a] text-sm font-medium placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-[#1d4ed8] focus:ring-4 focus:ring-blue-100 px-4";

const TEAM_SIZES = ["1–5", "6–20", "21–50", "51–100", "100+"];

const EMPTY_FORM = {
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    businessCategory: "",
    businessLocation: "",
    teamSize: "",
    erpRequirements: "",
    message: "",
    fax: "", // honeypot
    website: "", // honeypot
};

export default function ErpQuoteSection() {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);

    const update = (key: keyof typeof EMPTY_FORM, value: string) => setForm((f) => ({ ...f, [key]: value }));

    const resetAndClose = () => {
        setOpen(false);
        setSubmitted(false);
        setForm(EMPTY_FORM);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
            toast.error("Please fill in your name, email and mobile number.");
            return;
        }
        const emailOk = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(form.email.trim());
        if (!emailOk) {
            toast.error("Please enter a valid email address.");
            return;
        }
        const phoneDigits = form.phone.replace(/\D/g, "");
        if (phoneDigits.length < 10) {
            toast.error("Please enter a valid mobile number.");
            return;
        }

        setLoading(true);
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            await axios.post(`${API_URL}/erp-quotes`, form);
            setSubmitted(true);
            toast.success("Your ERP quote request has been received.");
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Failed to submit your request. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="relative z-10 overflow-hidden bg-white pb-20 sm:pb-28">
            <div className="container mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                    className="relative overflow-hidden rounded-3xl border border-[#1d4ed8]/20 bg-gradient-to-br from-[#1d4ed8] via-[#1e40af] to-[#1e3a8a] px-6 py-10 text-center shadow-[0_18px_40px_rgba(29,78,216,0.28)] sm:px-12 sm:py-14"
                >
                    <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10" />
                    <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/5" />

                    <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
                        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                            <Boxes size={26} className="text-white" />
                        </div>
                        <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.18em] text-blue-200">For growing logistics businesses</p>
                        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                            Need a full <span className="font-serif italic font-normal">ERP for logistics?</span>
                        </h2>
                        <p className="mt-3 max-w-xl text-[15px] font-medium leading-relaxed text-blue-100 sm:text-base">
                            Fleet, freight, dispatch, billing and compliance in one system — tailored to your business size.
                            Tell us what you need and our team will send you a custom ERP quote.
                        </p>

                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-base font-semibold tracking-wide text-[#1d4ed8] shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition-all hover:bg-blue-50 active:scale-95"
                        >
                            Request ERP Quote
                            <ArrowRight size={18} />
                        </button>
                    </div>
                </motion.div>
            </div>

            <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : resetAndClose())}>
                <DialogPortal>
                    <DialogOverlay />
                    <DialogPrimitive.Content
                        className="fixed left-[50%] top-[50%] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-slate-200 bg-white p-0 shadow-[0_24px_60px_rgba(15,23,42,0.25)] duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 max-h-[88vh] overflow-y-auto"
                    >
                        <DialogPrimitive.Title className="sr-only">Request ERP Quote</DialogPrimitive.Title>
                        <DialogPrimitive.Close className="absolute right-5 top-5 z-10 rounded-full bg-slate-100 p-1.5 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700">
                            <X size={16} />
                            <span className="sr-only">Close</span>
                        </DialogPrimitive.Close>

                        <div className="p-6 sm:p-8">
                            {submitted ? (
                                <div className="flex flex-col items-center gap-5 py-6 text-center">
                                    <div className="relative">
                                        <div className="absolute inset-0 rounded-full bg-emerald-300/40 blur-xl" />
                                        <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_14px_30px_-8px_rgba(16,185,129,0.6)]">
                                            <CheckCircle2 size={40} className="text-white" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-extrabold tracking-tight text-[#0d1d3a]">
                                            Request <span className="font-serif italic font-normal text-[#1d4ed8]">received!</span>
                                        </h3>
                                        <p className="max-w-sm font-medium text-slate-600">
                                            Thank you. Our team will review your ERP requirements and get back to you shortly.
                                        </p>
                                    </div>
                                    <button
                                        onClick={resetAndClose}
                                        className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#1d4ed8] px-7 py-3 text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(29,78,216,0.5)] transition-all hover:bg-[#1e40af] active:scale-95"
                                    >
                                        Close
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="mb-6 text-center">
                                        <h3 className="text-2xl font-extrabold tracking-tight text-[#0d1d3a]">
                                            Request <span className="font-serif italic font-normal text-[#1d4ed8]">ERP Quote</span>
                                        </h3>
                                        <p className="mt-1.5 text-sm font-medium text-slate-500">
                                            Share a few details and we&apos;ll send you a tailored ERP quote for your logistics business.
                                        </p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="hidden" aria-hidden="true">
                                            <input type="text" tabIndex={-1} autoComplete="off" value={form.fax} onChange={(e) => update("fax", e.target.value)} />
                                            <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)} />
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className={LABEL}>Full Name *</label>
                                                <input required className={FIELD} placeholder="Your full name" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} />
                                            </div>
                                            <div>
                                                <label className={LABEL}>Business / Company Name</label>
                                                <input className={FIELD} placeholder="Your company name" value={form.companyName} onChange={(e) => update("companyName", e.target.value)} />
                                            </div>
                                            <div>
                                                <label className={LABEL}>Email Address *</label>
                                                <input required type="email" className={FIELD} placeholder="you@company.com" value={form.email} onChange={(e) => update("email", e.target.value)} />
                                            </div>
                                            <div>
                                                <label className={LABEL}>Mobile Number *</label>
                                                <input required type="tel" className={FIELD} placeholder="10-digit mobile number" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
                                            </div>
                                            <div>
                                                <label className={LABEL}>Business Category</label>
                                                <input className={FIELD} placeholder="e.g. Fleet owner, Courier, 3PL, Warehouse" value={form.businessCategory} onChange={(e) => update("businessCategory", e.target.value)} />
                                            </div>
                                            <div>
                                                <label className={LABEL}>Business Location</label>
                                                <input className={FIELD} placeholder="City, State" value={form.businessLocation} onChange={(e) => update("businessLocation", e.target.value)} />
                                            </div>
                                        </div>

                                        <div>
                                            <label className={LABEL}>Number of Users / Employees</label>
                                            <div className="flex flex-wrap gap-2">
                                                {TEAM_SIZES.map((size) => {
                                                    const selected = form.teamSize === size;
                                                    return (
                                                        <button
                                                            type="button"
                                                            key={size}
                                                            onClick={() => update("teamSize", size)}
                                                            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                                                                selected
                                                                    ? "border-[#1d4ed8] bg-[#1d4ed8] text-white shadow-[0_6px_14px_-4px_rgba(29,78,216,0.5)]"
                                                                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-200 hover:bg-blue-50"
                                                            }`}
                                                        >
                                                            {size}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div>
                                            <label className={LABEL}>ERP Requirements</label>
                                            <textarea
                                                rows={3}
                                                className={`${FIELD} h-auto min-h-[90px] resize-none py-3`}
                                                placeholder="What kind of ERP do you need? e.g. fleet tracking, freight billing, dispatch management, warehouse management..."
                                                value={form.erpRequirements}
                                                onChange={(e) => update("erpRequirements", e.target.value)}
                                            />
                                        </div>

                                        <div>
                                            <label className={LABEL}>Additional Message (optional)</label>
                                            <textarea
                                                rows={2}
                                                className={`${FIELD} h-auto min-h-[64px] resize-none py-3`}
                                                placeholder="Anything else we should know?"
                                                value={form.message}
                                                onChange={(e) => update("message", e.target.value)}
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="mt-2 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#1d4ed8] py-3.5 text-base font-bold text-white shadow-[0_10px_24px_-8px_rgba(29,78,216,0.65)] transition-all hover:-translate-y-0.5 hover:bg-[#1e40af] active:scale-[0.98] disabled:translate-y-0 disabled:opacity-60"
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader2 className="animate-spin" size={20} /> Submitting...
                                                </>
                                            ) : (
                                                <>
                                                    <Send size={18} /> Submit Request
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </>
                            )}
                        </div>
                    </DialogPrimitive.Content>
                </DialogPortal>
            </Dialog>
        </section>
    );
}
