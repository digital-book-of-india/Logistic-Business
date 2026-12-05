"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
    ShieldCheck,
    Calendar,
    Hash,
    User,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Award,
    Clock,
    Tag,
    ArrowLeft,
} from "lucide-react";

interface BusinessData {
    _id?: string;
    businessName: string;
    brandName?: string;
    businessCategory?: string;
    ownerName?: string;
    ownerPhoto?: string;
    certificateId?: string;
    certificateIssuedAt?: string;
    certificateExpiryDate?: string;
    certificateStatus?: string;
    isVerified?: boolean;
    approvalStatus?: string;
    createdAt?: string;
}

const API = process.env.NEXT_PUBLIC_API_URL || "/api";

const formatDate = (value?: string) =>
    value
        ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
        : null;

export default function CertificateVerificationClient() {
    const params = useParams();
    const id = params.id as string;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [business, setBusiness] = useState<BusinessData | null>(null);

    useEffect(() => {
        if (!id) return;
        let cancelled = false;

        const load = async () => {
            try {
                // 1) The id may be a certificate id
                const certRes = await fetch(`${API}/business/verify-certificate/${id}`);
                const certData = await certRes.json();
                if (certData.success && certData.data) {
                    if (!cancelled) setBusiness(certData.data);
                    return;
                }

                // 2) Business pages link here with the business id, so fall back to the public listing
                const bizRes = await fetch(`${API}/business/public/${id}`);
                const bizData = await bizRes.json();
                if (bizData.success && bizData.data && bizData.data.approvalStatus === "approved") {
                    if (!cancelled) setBusiness(bizData.data);
                    return;
                }

                if (!cancelled) setError(certData.error || "Certificate not found");
            } catch (err) {
                if (!cancelled) setError("Failed to connect to verification server");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();
        return () => {
            cancelled = true;
        };
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f3f7fb] flex flex-col items-center justify-center">
                <Loader2 className="w-12 h-12 text-[#2563eb] animate-spin mb-4" />
                <p className="text-slate-500 font-semibold animate-pulse">Verifying credentials...</p>
            </div>
        );
    }

    const issued = formatDate(business?.certificateIssuedAt || business?.createdAt);
    const expiry = formatDate(business?.certificateExpiryDate);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] text-[#0d1d3a] selection:bg-blue-100">
            <Navbar />

            <main className="container mx-auto px-4 pt-32 sm:pt-36 pb-20 max-w-4xl">
                {error ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-24 h-24 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-500 mb-6 shadow-sm">
                            <AlertCircle size={46} />
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-black text-[#0d1d3a] mb-3">Verification Failed</h1>
                        <p className="text-slate-600 max-w-md mx-auto mb-8 font-medium leading-relaxed">
                            {error}. Please ensure the Certificate ID is correct and has not been revoked.
                        </p>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#1e3a8a] hover:bg-[#1d4ed8] text-white font-black text-sm shadow-[0_10px_24px_-8px_rgba(30,58,138,0.6)] transition-all"
                        >
                            <ArrowLeft size={16} /> Back to Home
                        </Link>
                    </div>
                ) : business ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
                        {/* Status Header */}
                        <div className="rounded-[2rem] p-7 md:p-10 bg-white border border-emerald-200 shadow-[0_16px_40px_-18px_rgba(16,185,129,0.35)] relative overflow-hidden">
                            <div className="absolute -top-6 -right-6 opacity-[0.07] text-emerald-600">
                                <Award size={200} />
                            </div>
                            <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-8 text-center md:text-left">
                                <div className="w-24 h-24 md:w-28 md:h-28 rounded-[1.75rem] bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white shadow-xl shadow-emerald-500/30 shrink-0">
                                    <ShieldCheck size={56} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 font-black text-[11px] uppercase tracking-widest mb-3">
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                        </span>
                                        Authentic &amp; Verified
                                    </div>
                                    <h1 className="text-3xl md:text-5xl font-black text-[#0d1d3a] mb-2 leading-tight break-words">
                                        {business.brandName || business.businessName}
                                    </h1>
                                    {business.businessCategory && (
                                        <p className="text-lg text-slate-500 font-semibold">{business.businessCategory}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
                            <DetailCard
                                icon={<Hash className="text-blue-600" size={22} />}
                                tone="bg-blue-50"
                                label="Certificate ID"
                                value={business.certificateId || (business._id ? `DBI-${business._id.slice(-8).toUpperCase()}` : "-")}
                            />
                            <DetailCard
                                icon={<Tag className="text-purple-600" size={22} />}
                                tone="bg-purple-50"
                                label="Registered Name"
                                value={business.businessName}
                            />
                            {business.ownerName && (
                                <DetailCard
                                    icon={<User className="text-pink-600" size={22} />}
                                    tone="bg-pink-50"
                                    label="Authorized Representative"
                                    value={business.ownerName}
                                />
                            )}
                            {issued && (
                                <DetailCard
                                    icon={<Calendar className="text-orange-600" size={22} />}
                                    tone="bg-orange-50"
                                    label="Verification Date"
                                    value={issued}
                                />
                            )}
                            {expiry && (
                                <DetailCard
                                    icon={<Clock className="text-rose-600" size={22} />}
                                    tone="bg-rose-50"
                                    label="Validity Until"
                                    value={expiry}
                                />
                            )}
                        </div>

                        {/* Trust Seal */}
                        <div className="p-8 sm:p-10 rounded-[2rem] bg-white border border-slate-200/80 shadow-sm flex flex-col items-center justify-center text-center gap-5">
                            <div className="relative group">
                                <div className="absolute -inset-4 bg-blue-200/50 rounded-full blur-2xl group-hover:bg-blue-300/50 transition-all"></div>
                                <Image
                                    src="/premium_verified_badge.webp"
                                    alt="Pincode Partner Verified"
                                    width={160}
                                    height={160}
                                    className="w-36 h-36 relative z-10 drop-shadow-xl"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = "/assets/icon-square-512.png";
                                    }}
                                />
                            </div>
                            <div className="max-w-md">
                                <h3 className="text-2xl font-black text-[#0d1d3a] mb-2">Pincode Partner Trust Seal</h3>
                                <p className="text-slate-600 text-sm leading-relaxed font-medium">
                                    This business has been reviewed and approved. It is a recognized member of Pincode Partner&apos;s verified logistics network.
                                </p>
                            </div>
                        </div>

                        {/* Footer Info */}
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-2">
                            <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                                <CheckCircle2 size={16} className="text-emerald-500" />
                                <span>Real-time database verification complete.</span>
                            </div>
                            <button
                                onClick={() => window.print()}
                                className="px-6 py-2.5 rounded-full border border-slate-300 bg-white text-sm font-bold text-[#0d1d3a] hover:bg-[#1e3a8a] hover:text-white hover:border-[#1e3a8a] transition-colors cursor-pointer"
                            >
                                Download Verification Report
                            </button>
                        </div>
                    </div>
                ) : null}
            </main>

            <Footer />
        </div>
    );
}

function DetailCard({
    icon,
    tone,
    label,
    value,
}: {
    icon: React.ReactNode;
    tone: string;
    label: string;
    value: string;
}) {
    return (
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-blue-200 transition-all">
            <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${tone}`}>{icon}</div>
                <div className="min-w-0">
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
                    <p className="text-lg sm:text-xl font-black text-[#0d1d3a] break-words">{value}</p>
                </div>
            </div>
        </div>
    );
}
