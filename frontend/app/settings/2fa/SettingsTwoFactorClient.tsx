"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OtpInput from "@/components/OtpInput";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
    ShieldCheck, ShieldAlert, KeyRound, QrCode, CheckCircle2, Smartphone, Copy, Check,
    ArrowLeft, Loader2, ShieldOff, Lock, AlertCircle, Building2
} from "lucide-react";

const CARD = "rounded-3xl border border-slate-200/80 bg-white/90 backdrop-blur-sm shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)]";
const ICON_CHIP = "rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center shrink-0 shadow-[0_4px_10px_-2px_rgba(37,99,235,0.25),inset_0_1px_0_rgba(255,255,255,0.9)]";
const PRIMARY_BTN = "h-12 sm:h-[52px] rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-50 disabled:translate-y-0 disabled:cursor-not-allowed";
const SECONDARY_BTN = "h-12 sm:h-[52px] rounded-2xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all inline-flex items-center justify-center gap-2";

export default function SettingsTwoFactorClient() {
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [isEnabled, setIsEnabled] = useState(false);
    const [setupData, setSetupData] = useState<{ secret: string; qrCodeUrl: string } | null>(null);
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);

    const API = process.env.NEXT_PUBLIC_API_URL;

    useEffect(() => {
        fetch(`${API}/business/me`, { credentials: 'include' })
            .then(r => r.json())
            .then(res => {
                if (res.success && res.data) {
                    setIsEnabled(res.data.isTwoFactorEnabled);
                } else {
                    router.push('/login?type=business');
                }
            })
            .catch(() => router.push('/login?type=business'))
            .finally(() => setLoading(false));
    }, [router]);

    const handleEnableClick = async () => {
        setActionLoading(true);
        setError('');
        try {
            const res = await fetch(`${API}/business/2fa/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                setSetupData({ secret: data.secret, qrCodeUrl: data.qrCodeUrl });
                setOtp('');
            } else {
                setError(data.error || 'Failed to generate 2FA setup');
            }
        } catch (err) {
            setError('Network error. Please try again later.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleVerifyAndEnable = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!setupData || otp.length < 6) return;
        setActionLoading(true);
        setError('');
        try {
            const res = await fetch(`${API}/business/2fa/verify-enable`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ token: otp, secret: setupData.secret })
            });
            const data = await res.json();
            if (data.success) {
                setIsEnabled(true);
                setSetupData(null);
                setOtp('');
            } else {
                setError(data.error || 'Invalid OTP code');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDisable = async (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.length < 6) return;
        setActionLoading(true);
        setError('');
        try {
            const res = await fetch(`${API}/business/2fa/disable`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ token: otp })
            });
            const data = await res.json();
            if (data.success) {
                setIsEnabled(false);
                setOtp('');
            } else {
                setError(data.error || 'Invalid OTP code');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCopy = () => {
        if (!setupData) return;
        navigator.clipboard.writeText(setupData.secret);
        setCopied(true);
        toast.success("Copied!");
        setTimeout(() => setCopied(false), 2000);
    };

    const cancelSetup = () => {
        setSetupData(null);
        setOtp('');
        setError('');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <Loader2 className="w-12 h-12 text-[#2563eb] animate-spin" />
            </div>
        );
    }

    const setupSteps = [
        { n: 1, label: "Install app", icon: Smartphone },
        { n: 2, label: "Scan QR", icon: QrCode },
        { n: 3, label: "Verify code", icon: KeyRound },
    ];
    const currentSetupStep = !setupData ? 1 : otp.length > 0 ? 3 : 2;

    return (
        <div className="min-h-screen bg-white relative overflow-hidden text-[#0d1d3a] font-sans antialiased">
            {/* Background geometry */}
            <div className="absolute -top-10 sm:-top-12 -right-10 sm:-right-14 w-44 sm:w-60 lg:w-72 h-44 sm:h-60 lg:h-72 rounded-full bg-[#cadbec]/70 pointer-events-none z-0" />
            <div className="absolute top-[34%] -left-16 sm:-left-24 w-52 sm:w-72 lg:w-80 h-52 sm:h-72 lg:h-80 rounded-full bg-[#d2e2f0]/60 pointer-events-none z-0" />
            <div className="absolute top-[40%] -left-6 sm:-left-10 w-28 sm:w-36 h-28 sm:h-36 rounded-full border-[8px] sm:border-[12px] border-[#c0d5e8]/45 pointer-events-none z-0" />
            <div className="absolute top-[64%] -right-16 sm:-right-24 w-48 sm:w-64 lg:w-72 h-48 sm:h-64 lg:h-72 rounded-full bg-[#d6e5f3]/60 pointer-events-none z-0" />

            <div className="relative z-10 flex flex-col min-h-screen">
                <Navbar />

                <main className="pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-24 flex-1">
                    <div className="container mx-auto px-4 sm:px-6 max-w-2xl">

                        {/* Back */}
                        <div className="mb-6 sm:mb-8">
                            <Link
                                href="/profile"
                                className="inline-flex items-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full shadow-[0_4px_14px_rgba(59,130,246,0.32)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.45)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                            >
                                <ArrowLeft size={15} strokeWidth={2.6} />
                                <span>Back to Dashboard</span>
                            </Link>
                        </div>

                        {/* Header */}
                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-center mb-8 sm:mb-10"
                        >
                            <div className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-5">
                                <div className="absolute inset-0 rounded-[1.75rem] bg-blue-300/40 blur-xl" />
                                <div className="relative w-full h-full rounded-[1.75rem] bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] flex items-center justify-center shadow-[0_16px_34px_-8px_rgba(37,99,235,0.6),inset_0_2px_0_rgba(255,255,255,0.25)]">
                                    <ShieldCheck className="w-10 h-10 sm:w-12 sm:h-12 text-white" strokeWidth={2.2} />
                                </div>
                                <span className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full border-[3px] border-white flex items-center justify-center shadow-md ${isEnabled ? "bg-emerald-500" : "bg-amber-400"}`}>
                                    {isEnabled ? <Check size={15} className="text-white" strokeWidth={3} /> : <Lock size={13} className="text-white" strokeWidth={3} />}
                                </span>
                            </div>
                            <p className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold text-[#2563eb] tracking-[0.2em] uppercase mb-2">
                                <Building2 size={13} /> Business · Security
                            </p>
                            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight font-display leading-[1.1]">
                                2-Step <span className="font-serif italic font-normal text-[#2563eb]">Verification</span>
                            </h1>
                            <p className="text-slate-500 text-sm sm:text-base font-medium mt-3 max-w-md mx-auto">
                                {isEnabled ? 'Your account is protected.' : 'Add an extra layer of security to your account.'}
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className={`${CARD} p-5 sm:p-8`}
                        >
                            {/* Status row */}
                            <div className={`flex items-center gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl border ${isEnabled ? "bg-emerald-50/60 border-emerald-200" : "bg-slate-50/80 border-slate-200"}`}>
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isEnabled ? "bg-white text-emerald-600 border border-emerald-200 shadow-[0_4px_10px_-2px_rgba(16,185,129,0.3)]" : ICON_CHIP}`}>
                                    <Smartphone className={`w-6 h-6 ${isEnabled ? "" : "text-[#2563eb]"}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-black text-base sm:text-lg tracking-tight">Authenticator App</h3>
                                    <p className="text-xs sm:text-sm text-slate-500 font-medium">Google Authenticator, Authy or Microsoft Authenticator</p>
                                </div>
                                <span className={`text-[10px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-full border shrink-0 flex items-center gap-1.5 bg-white ${isEnabled ? "text-emerald-700 border-emerald-200" : "text-red-600 border-red-200"}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${isEnabled ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
                                    {isEnabled ? "On" : "Off"}
                                </span>
                            </div>

                            {/* Stepper (setup flow only) */}
                            {!isEnabled && (
                                <div className="flex items-center mt-6 sm:mt-8">
                                    {setupSteps.map((s, idx) => {
                                        const done = currentSetupStep > s.n;
                                        const active = currentSetupStep === s.n;
                                        return (
                                            <div key={s.n} className="flex items-center flex-1 last:flex-none">
                                                <div className="flex flex-col items-center gap-1.5">
                                                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all ${done
                                                        ? "bg-[#2563eb] border-[#2563eb] text-white"
                                                        : active
                                                            ? "bg-white border-[#2563eb] text-[#2563eb] shadow-[0_0_0_4px_rgba(37,99,235,0.12)]"
                                                            : "bg-white border-slate-200 text-slate-400"
                                                        }`}>
                                                        {done ? <Check size={16} strokeWidth={3} /> : <s.icon size={16} />}
                                                    </div>
                                                    <span className={`text-[10px] sm:text-[11px] font-bold whitespace-nowrap ${active || done ? "text-[#0d1d3a]" : "text-slate-400"}`}>{s.label}</span>
                                                </div>
                                                {idx < setupSteps.length - 1 && (
                                                    <div className="flex-1 h-0.5 mx-2 sm:mx-3 mb-5 rounded-full bg-slate-200 overflow-hidden">
                                                        <div className={`h-full bg-[#2563eb] transition-all duration-500 ${done ? "w-full" : "w-0"}`} />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {error && (
                                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm font-medium flex items-center gap-3">
                                    <AlertCircle size={16} className="shrink-0" />
                                    {error}
                                </div>
                            )}

                            <AnimatePresence mode="wait">
                                {isEnabled ? (
                                    <motion.div
                                        key="enabled"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="mt-6 sm:mt-8 space-y-6"
                                    >
                                        <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                                            <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-sm font-black text-emerald-800">2FA is Currently Enabled</p>
                                                <p className="text-[13px] text-emerald-800/80 font-medium mt-0.5">
                                                    You&apos;ll be asked for a code from your authenticator app whenever you sign in.
                                                </p>
                                            </div>
                                        </div>

                                        <form onSubmit={handleDisable} className="pt-6 border-t border-slate-100 space-y-5">
                                            <div>
                                                <div className="flex items-center gap-2.5 mb-1">
                                                    <ShieldOff size={18} className="text-red-500" />
                                                    <h4 className="font-black text-base tracking-tight">Turn off 2-Step Verification</h4>
                                                </div>
                                                <p className="text-sm text-slate-500 font-medium">
                                                    To disable 2FA, please enter a code from your authenticator app to verify it&apos;s you.
                                                </p>
                                            </div>
                                            <OtpInput value={otp} onChange={setOtp} danger />
                                            <button
                                                type="submit"
                                                disabled={actionLoading || otp.length < 6}
                                                className="w-full h-12 sm:h-[52px] rounded-2xl border border-red-200 bg-white text-red-600 hover:bg-red-50 font-bold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {actionLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</> : <><ShieldOff className="w-4 h-4" /> Disable 2FA</>}
                                            </button>
                                        </form>
                                    </motion.div>
                                ) : setupData ? (
                                    <motion.form
                                        key="setup"
                                        onSubmit={handleVerifyAndEnable}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="mt-6 sm:mt-8 space-y-7"
                                    >
                                        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-5 sm:gap-6 items-center">
                                            <div className="relative mx-auto">
                                                <div className="absolute -inset-2 rounded-[1.75rem] bg-gradient-to-br from-blue-200/60 to-sky-100/60 blur-md" />
                                                <div className="relative p-3 bg-white rounded-3xl border border-slate-200 shadow-[0_14px_34px_-10px_rgba(13,29,58,0.3)]">
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img src={setupData.qrCodeUrl} alt="QR Code" className="w-44 h-44 sm:w-48 sm:h-48" />
                                                </div>
                                            </div>
                                            <div className="text-center sm:text-left space-y-4 min-w-0">
                                                <div>
                                                    <h3 className="text-lg sm:text-xl font-black tracking-tight">
                                                        Scan the <span className="font-serif italic font-normal text-[#2563eb]">QR Code</span>
                                                    </h3>
                                                    <p className="text-sm text-slate-500 font-medium mt-1">
                                                        Open an authenticator app (like Google Authenticator or Authy) and scan this QR code.
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold mb-2">Secret Key</p>
                                                    <div className="flex items-center gap-2 bg-slate-50 p-2 pl-4 rounded-2xl border border-slate-200">
                                                        <code className="flex-1 text-[#1d4ed8] font-mono font-bold text-xs sm:text-sm tracking-wider break-all text-left">{setupData.secret}</code>
                                                        <button
                                                            type="button"
                                                            onClick={handleCopy}
                                                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all border ${copied ? "bg-emerald-50 border-emerald-200 text-emerald-600" : "bg-white border-slate-200 text-slate-500 hover:text-[#2563eb] hover:border-blue-200"}`}
                                                            aria-label="Copy secret key"
                                                        >
                                                            {copied ? <Check size={16} /> : <Copy size={15} />}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-6 border-t border-slate-100">
                                            <p className="text-center text-sm font-bold text-slate-700 mb-4">Verify the 6-digit code from your app</p>
                                            <OtpInput value={otp} onChange={setOtp} />
                                        </div>

                                        <div className="flex flex-col-reverse sm:flex-row gap-3">
                                            <button type="button" onClick={cancelSetup} className={`${SECONDARY_BTN} sm:flex-1`}>
                                                Cancel setup
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={actionLoading || otp.length < 6}
                                                className={`${PRIMARY_BTN} sm:flex-[2]`}
                                            >
                                                {actionLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</> : <><CheckCircle2 className="w-4 h-4" /> Enable</>}
                                            </button>
                                        </div>
                                    </motion.form>
                                ) : (
                                    <motion.div
                                        key="intro"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="mt-6 sm:mt-8 space-y-6"
                                    >
                                        <p className="text-sm sm:text-[15px] text-slate-600 font-medium leading-relaxed">
                                            Protect your account with Time-Based One-Time Passwords (TOTP).
                                            When enabled, you&apos;ll need to enter a verification code from your authenticator app every time you sign in.
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                            <div className="p-4 sm:p-5 rounded-2xl flex gap-3.5 bg-white border border-slate-200/80 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                                                <div className={`w-10 h-10 ${ICON_CHIP}`}><KeyRound size={18} className="text-[#2563eb]" /></div>
                                                <div>
                                                    <h4 className="font-black text-sm mb-1">Stronger Security</h4>
                                                    <p className="text-xs text-slate-500 font-medium leading-relaxed">Requires both your password and your phone to sign in.</p>
                                                </div>
                                            </div>
                                            <div className="p-4 sm:p-5 rounded-2xl flex gap-3.5 bg-white border border-slate-200/80 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                                                <div className={`w-10 h-10 ${ICON_CHIP}`}><QrCode size={18} className="text-[#2563eb]" /></div>
                                                <div>
                                                    <h4 className="font-black text-sm mb-1">Authenticator App</h4>
                                                    <p className="text-xs text-slate-500 font-medium leading-relaxed">Use apps like Google Authenticator, Authy, or Microsoft Authenticator.</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
                                            <ShieldAlert size={18} className="text-amber-600 shrink-0 mt-0.5" />
                                            <p className="text-[13px] text-amber-800 font-medium">
                                                Your business account is currently protected by password only.
                                            </p>
                                        </div>

                                        <button
                                            onClick={handleEnableClick}
                                            disabled={actionLoading}
                                            className={`${PRIMARY_BTN} w-full`}
                                        >
                                            {actionLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Loading...</> : <><ShieldCheck className="w-4 h-4" /> Setup 2-Step Verification</>}
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        <p className="text-center text-xs text-slate-400 font-medium mt-6">
                            Lost access to your authenticator? Contact <Link href="/support" className="text-[#2563eb] font-bold hover:underline">support</Link>.
                        </p>
                    </div>
                </main>

                <Footer />
            </div>
        </div>
    );
}
