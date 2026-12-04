"use client";

import { useState, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, ChevronRight, AlertCircle, ShieldCheck, Mail, Phone, Loader2, CheckCircle2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function VerifyOTPInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [step, setStep] = useState<"email" | "mobile">("email");
    const [emailOtp, setEmailOtp] = useState("");
    const [mobileOtp, setMobileOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [pendingReg, setPendingReg] = useState<any>(null);
    
    // Mobile OTP specific state
    const [mobileOtpSent, setMobileOtpSent] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    useEffect(() => {
        const stored = sessionStorage.getItem("pendingRegistration");
        if (!stored) {
            router.push("/register");
            return;
        }
        setPendingReg(JSON.parse(stored));
    }, [router]);

    // Resend timer effect
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (resendCooldown > 0) {
            timer = setInterval(() => {
                setResendCooldown(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [resendCooldown]);

    const handleVerifyEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: pendingReg.email, otp: emailOtp })
            });
            const verifyData = await verifyRes.json();

            if (!verifyData.success) {
                setError(verifyData.error || "Invalid email verification code.");
                setLoading(false);
                return;
            }

            // Email verified! Now move to mobile
            setStep("mobile");
            setLoading(false);
            setMessage("Email verified successfully! Now please verify your mobile number.");
        } catch (err) {
            setError("Something went wrong with email verification.");
            setLoading(false);
        }
    };

    const handleSendMobileOtp = async () => {
        if (!pendingReg?.phone) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: pendingReg.phone })
            });
            const data = await res.json();
            if (data.success) {
                setMobileOtpSent(true);
                setResendCooldown(600); // 10 minutes
                setMessage(`OTP sent to +91 ${pendingReg.phone}`);
            } else {
                setError(data.error || "Failed to send mobile OTP.");
            }
        } catch (err) {
            setError("Connection failed. Try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyMobileAndRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // 1. Verify Mobile OTP
            const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: pendingReg.phone, otp: mobileOtp })
            });
            const verifyData = await verifyRes.json();

            if (!verifyData.success) {
                setError(verifyData.error || "Invalid mobile OTP.");
                setLoading(false);
                return;
            }

            // 2. Finalize Registration
            const regRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register-user`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...pendingReg, isEmailVerified: true, isPhoneVerified: true })
            });
            const regData = await regRes.json();

            if (regData.success) {
                sessionStorage.removeItem("pendingRegistration");
                const redirectParam = searchParams.get("redirect");
                const redirectQuery = redirectParam ? `&redirect=${encodeURIComponent(redirectParam)}` : "";
                router.push(`/login?message=Account created successfully! Please login.${redirectQuery}`);
            } else {
                setError(regData.error || "Registration failed.");
                setLoading(false);
            }
        } catch (err) {
            setError("Something went wrong during final registration.");
            setLoading(false);
        }
    };

    if (!pendingReg) return null;

    return (
        <div className="min-h-screen bg-[#f3f7fb] flex flex-col relative overflow-hidden text-slate-800 select-none">
            {/* Ambient Background Glows matching Home theme */}
            <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/4 left-[5%] w-[500px] h-[500px] rounded-full bg-[#cce1f8]/40 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute top-1/2 right-[5%] w-[450px] h-[450px] rounded-full bg-[#dbe8f7]/50 blur-[130px] pointer-events-none -z-0" />

            {/* Subtle Dot Matrix Accents */}
            <div className="hidden xl:block absolute left-6 top-24 w-24 h-24 opacity-25 bg-[radial-gradient(#2563eb_1.5px,transparent_1.5px)] [background-size:14px_14px] pointer-events-none" />
            <div className="hidden xl:block absolute right-6 bottom-24 w-24 h-24 opacity-25 bg-[radial-gradient(#2563eb_1.5px,transparent_1.5px)] [background-size:14px_14px] pointer-events-none" />

            <Navbar />

            <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12 md:py-16 relative z-10 pt-28 md:pt-32">
                <div className="w-full max-w-lg">
                    
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-6"
                    >
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white text-[#1d4ed8] border border-slate-200 mb-3 shadow-xs">
                            {step === "email" ? (
                                <Mail className="w-7 h-7 stroke-[2.2]" />
                            ) : (
                                <Phone className="w-7 h-7 stroke-[2.2]" />
                            )}
                        </div>
                        <div className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1d4ed8] text-[11px] font-bold uppercase tracking-wider mb-2">
                            Step {step === "email" ? "1" : "2"} of 2: Security Verification
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black text-[#0d1d3a] tracking-tight font-display">
                            {step === "email" ? "Verify Your Email" : "Verify Your Mobile"}
                        </h1>
                        <p className="text-slate-500 text-xs sm:text-sm mt-1 font-medium">
                            {step === "email" 
                                ? `Enter the 6-digit code sent to ${pendingReg.email}` 
                                : `Enter the verification code sent to +91 ${pendingReg.phone}`}
                        </p>
                    </motion.div>

                    {/* Elevated Card */}
                    <div className="bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_12px_40px_rgba(15,23,42,0.06)] text-center">
                        
                        {/* Alerts */}
                        {error && (
                            <motion.div 
                                initial={{ opacity: 0, y: -8 }} 
                                animate={{ opacity: 1, y: 0 }} 
                                className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-red-700 text-xs font-medium text-left"
                            >
                                <AlertCircle size={16} className="shrink-0 text-red-600" />
                                <span className="flex-1">{error}</span>
                            </motion.div>
                        )}

                        {message && (
                            <motion.div 
                                initial={{ opacity: 0, y: -8 }} 
                                animate={{ opacity: 1, y: 0 }} 
                                className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-emerald-700 text-xs font-medium text-left"
                            >
                                <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                                <span className="flex-1">{message}</span>
                            </motion.div>
                        )}

                        <AnimatePresence mode="wait">
                            {step === "email" ? (
                                <motion.div 
                                    key="email-step" 
                                    initial={{ opacity: 0, x: 15 }} 
                                    animate={{ opacity: 1, x: 0 }} 
                                    exit={{ opacity: 0, x: -15 }}
                                >
                                    <form onSubmit={handleVerifyEmail} className="space-y-6">
                                        <div className="space-y-2">
                                            <Label className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
                                                Enter 6-Digit Email Code
                                            </Label>
                                            <Input
                                                type="text"
                                                maxLength={6}
                                                value={emailOtp}
                                                onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ''))}
                                                className="h-16 bg-slate-50/80 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 text-slate-900 text-center text-3xl font-mono tracking-[0.4em] font-bold"
                                                placeholder="000000"
                                                required
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            disabled={loading || emailOtp.length < 6}
                                            className="w-full h-12 rounded-2xl font-bold text-xs uppercase tracking-wider bg-[#1d4ed8] hover:bg-[#1e40af] text-white shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2 inline" /> : null}
                                            {loading ? "Verifying..." : "Verify Email & Continue"}
                                        </Button>

                                        <div className="pt-2">
                                            <button
                                                type="button"
                                                onClick={() => router.push("/register")}
                                                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-semibold transition-colors"
                                            >
                                                <ArrowLeft size={13} /> Wrong Email? Back to Sign Up
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            ) : (
                                <motion.div 
                                    key="mobile-step" 
                                    initial={{ opacity: 0, x: 15 }} 
                                    animate={{ opacity: 1, x: 0 }}
                                >
                                    {!mobileOtpSent ? (
                                        <div className="space-y-5">
                                            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/70 text-slate-700 text-xs text-left leading-relaxed">
                                                <p className="font-bold text-[#1d4ed8] mb-1">Mobile Verification</p>
                                                For account security and password recovery, we will verify your mobile number (<strong>+91 {pendingReg.phone}</strong>) via SMS OTP.
                                            </div>

                                            <Button
                                                onClick={handleSendMobileOtp}
                                                disabled={loading}
                                                className="w-full h-12 rounded-2xl font-bold text-xs uppercase tracking-wider bg-[#1d4ed8] hover:bg-[#1e40af] text-white shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all"
                                            >
                                                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2 inline" /> : null}
                                                Send OTP to Mobile
                                            </Button>
                                        </div>
                                    ) : (
                                        <form onSubmit={handleVerifyMobileAndRegister} className="space-y-6">
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center px-1">
                                                    <Label className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
                                                        Enter Mobile OTP
                                                    </Label>
                                                    {resendCooldown > 0 && (
                                                        <span className="text-[11px] font-semibold text-slate-400">
                                                            Resend in {Math.floor(resendCooldown / 60)}:{(resendCooldown % 60).toString().padStart(2, '0')}
                                                        </span>
                                                    )}
                                                </div>
                                                <Input
                                                    type="text"
                                                    maxLength={6}
                                                    value={mobileOtp}
                                                    onChange={(e) => setMobileOtp(e.target.value.replace(/\D/g, ''))}
                                                    className="h-16 bg-slate-50/80 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 text-slate-900 text-center text-3xl font-mono tracking-[0.4em] font-bold"
                                                    placeholder="000000"
                                                    required
                                                />
                                                {resendCooldown === 0 && (
                                                    <div className="text-right">
                                                        <button
                                                            type="button"
                                                            onClick={handleSendMobileOtp}
                                                            className="text-xs font-bold text-[#1d4ed8] hover:underline"
                                                        >
                                                            Resend Code
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            <Button
                                                type="submit"
                                                disabled={loading || mobileOtp.length < 6}
                                                className="w-full h-12 rounded-2xl font-bold text-xs uppercase tracking-wider bg-[#1d4ed8] hover:bg-[#1e40af] text-white shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2 inline" /> : null}
                                                {loading ? "Verifying..." : "Verify & Complete Registration"}
                                            </Button>
                                        </form>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>

                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default function VerifyOtpClient() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-[#f3f7fb] flex items-center justify-center">
                <div className="w-8 h-8 border-3 border-blue-200 border-t-[#1d4ed8] rounded-full animate-spin" />
            </div>
        }>
            <VerifyOTPInner />
        </Suspense>
    );
}
