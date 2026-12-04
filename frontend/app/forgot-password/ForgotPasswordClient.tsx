"use client";

import { useState, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Mail, Lock, ChevronRight, AlertCircle, UserCircle, CheckCircle2, ArrowLeft, KeyRound, Building2, Eye, EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function ForgotPasswordContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [step, setStep] = useState<"email" | "otp" | "reset" | "success">("email");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [accountType, setAccountType] = useState<"user" | "business">("user");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        const type = searchParams.get("type");
        if (type === "business") setAccountType("business");
        else setAccountType("user");
    }, [searchParams]);

    const [formData, setFormData] = useState({
        email: "",
        otp: "",
        password: "",
        confirmPassword: ""
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const endpoint = accountType === "user" 
            ? `${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`
            : `${process.env.NEXT_PUBLIC_API_URL}/business/forgot-password`;

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                // user reset-password looks the OTP up by lowercased email, so store it under the same form
                body: JSON.stringify({ email: accountType === "user" ? formData.email.trim().toLowerCase() : formData.email })
            });

            const data = await res.json();

            if (data.success) {
                setStep("otp");
            } else {
                let errorMsg = data.error || "Failed to send OTP. Please check your email.";
                const lowerError = errorMsg.toLowerCase();
                if (lowerError.includes("not listed") || lowerError.includes("not registered") || lowerError.includes("not found") || lowerError.includes("no user found") || lowerError.includes("no business found")) {
                    errorMsg = `Email is not registered yet. ${accountType === "business" ? "Business" : "User"} registered first, thankyou.`;
                }
                setError(errorMsg);
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.otp.length === 6) {
            setStep("reset");
            setError(null);
        } else {
            setError("Please enter a valid 6-digit code.");
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);
        setError(null);

        const endpoint = accountType === "user" 
            ? `${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`
            : `${process.env.NEXT_PUBLIC_API_URL}/business/reset-password`;

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: accountType === "user" ? formData.email.trim().toLowerCase() : formData.email,
                    otp: formData.otp,
                    password: formData.password
                })
            });

            const data = await res.json();

            if (data.success) {
                setStep("success");
            } else {
                setError(data.error || "Reset failed. Please try again.");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-6"
            >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 text-[#1d4ed8] border border-blue-100 mb-3 shadow-xs">
                    {accountType === "business" ? (
                        <Building2 className="w-7 h-7 stroke-[2.2]" />
                    ) : (
                        <KeyRound className="w-7 h-7 stroke-[2.2]" />
                    )}
                </div>
                <div className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1d4ed8] text-[11px] font-bold uppercase tracking-wider mb-2">
                    {accountType === "business" ? "Business Recovery" : "Personal Account Recovery"}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#0d1d3a] tracking-tight font-display">
                    Reset Password
                </h1>
                <p className="text-slate-500 text-xs sm:text-sm mt-1 font-medium">
                    Follow the steps to recover access to your account
                </p>
            </motion.div>

            {/* Elevated Card */}
            <div className="bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
                
                {/* Error Banner */}
                {error && (
                    <motion.div 
                        initial={{ opacity: 0, y: -8 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-red-700 text-xs font-medium"
                    >
                        <AlertCircle size={16} className="shrink-0 text-red-600" />
                        <span className="flex-1">{error}</span>
                    </motion.div>
                )}

                <AnimatePresence mode="wait">
                    {step === "email" && (
                        <motion.form
                            key="email"
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -15 }}
                            onSubmit={handleSendOTP}
                            className="space-y-5"
                        >
                            {/* Segmented Switcher */}
                            <div className="flex p-1.5 rounded-2xl bg-slate-100/90 border border-slate-200/80 mb-5">
                                <button
                                    type="button"
                                    onClick={() => setAccountType("user")}
                                    className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                                        accountType === "user"
                                            ? "bg-[#1d4ed8] text-white shadow-md shadow-blue-600/25"
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    Personal
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAccountType("business")}
                                    className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                                        accountType === "business"
                                            ? "bg-[#1d4ed8] text-white shadow-md shadow-blue-600/25"
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    Business
                                </button>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                    {accountType === "business" ? "Official Business Email" : "Registered Personal Email"}
                                </Label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" />
                                    <Input
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className="h-12 pl-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium"
                                        placeholder="name@example.com"
                                        required
                                    />
                                </div>
                                <p className="text-slate-500 text-[11.5px] mt-1.5 ml-1">
                                    We will send a 6-digit secure recovery code to this email.
                                </p>
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all"
                            >
                                {loading ? "Sending OTP..." : "Send Verification Code"}
                            </Button>

                            <div className="pt-2 text-center">
                                <Link 
                                    href="/login" 
                                    className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors font-semibold"
                                >
                                    <ArrowLeft size={13} /> Back to Sign In
                                </Link>
                            </div>
                        </motion.form>
                    )}

                    {step === "otp" && (
                        <motion.form
                            key="otp"
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -15 }}
                            onSubmit={handleVerifyOTP}
                            className="space-y-5 text-center"
                        >
                            <div className="space-y-2">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Enter 6-Digit Code
                                </Label>
                                <Input
                                    name="otp"
                                    type="text"
                                    maxLength={6}
                                    value={formData.otp}
                                    onChange={(e) => setFormData(prev => ({ ...prev, otp: e.target.value.replace(/\D/g, '') }))}
                                    className="h-16 bg-slate-50/80 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 text-slate-900 text-center text-3xl font-mono tracking-[0.4em] font-bold"
                                    placeholder="000000"
                                    required
                                />
                                <p className="text-slate-500 text-xs mt-2">
                                    Code sent to <span className="font-semibold text-slate-800">{formData.email}</span>
                                </p>
                            </div>

                            <Button
                                type="submit"
                                disabled={formData.otp.length < 6}
                                className="w-full h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Verify Identity
                            </Button>

                            <div className="pt-2 text-center">
                                <button
                                    type="button"
                                    onClick={() => setStep("email")}
                                    className="text-xs text-slate-500 hover:text-slate-800 font-semibold transition-colors"
                                >
                                    Change Email Address
                                </button>
                            </div>
                        </motion.form>
                    )}

                    {step === "reset" && (
                        <motion.form
                            key="reset"
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -15 }}
                            onSubmit={handleResetPassword}
                            className="space-y-5"
                        >
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                    New Password
                                </Label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" />
                                    <Input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        className="h-12 pl-11 pr-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                    Confirm New Password
                                </Label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" />
                                    <Input
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={formData.confirmPassword}
                                        onChange={handleInputChange}
                                        className="h-12 pl-11 pr-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 transition-colors"
                                    >
                                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={loading || !formData.password || formData.password !== formData.confirmPassword}
                                className="w-full h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? "Updating Account..." : "Finalize Password Reset"}
                            </Button>
                        </motion.form>
                    )}

                    {step === "success" && (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center space-y-5 py-2"
                        >
                            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto border border-emerald-200 text-emerald-600">
                                <CheckCircle2 className="w-8 h-8 stroke-[2.2]" />
                            </div>
                            <div className="space-y-1.5">
                                <h2 className="text-xl font-black text-[#0d1d3a] tracking-tight font-display">
                                    Password Reset Successful!
                                </h2>
                                <p className="text-slate-500 text-xs leading-relaxed font-medium">
                                    Your password has been securely updated. {accountType === "business" ? "Your business portal is now accessible." : "You can now log in to your account."}
                                </p>
                            </div>
                            <Button
                                className="w-full h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all"
                                asChild
                            >
                                <Link href="/login">Return to Sign In</Link>
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

export default function ForgotPasswordClient() {
    const router = useRouter();
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const timeoutId = setTimeout(() => setIsCheckingAuth(false), 3000);
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
                    credentials: 'include'
                });
                const data = await res.json();
                if (data.success && data.data) {
                    const isBusiness = !!data.data.businessName || !!data.data.officialEmailAddress;
                    router.push(isBusiness ? '/profile' : '/user-profile');
                    return;
                }
            } catch (err) {
            } finally {
                clearTimeout(timeoutId);
                setIsCheckingAuth(false);
            }
        };
        checkAuth();
    }, [router]);

    return (
        <div className="min-h-screen bg-[#f3f7fb] flex flex-col relative overflow-hidden text-slate-800 select-none">
            {/* Ambient Background Glows matching Home theme */}
            <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/4 left-[5%] w-[500px] h-[500px] rounded-full bg-[#cce1f8]/40 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute top-1/2 right-[5%] w-[450px] h-[450px] rounded-full bg-[#dbe8f7]/50 blur-[130px] pointer-events-none -z-0" />

            {/* Subtle Dot Matrix Accents */}
            <div className="hidden xl:block absolute left-6 top-24 w-24 h-24 opacity-25 bg-[radial-gradient(#2563eb_1.5px,transparent_1.5px)] [background-size:14px_14px] pointer-events-none" />
            <div className="hidden xl:block absolute right-6 bottom-24 w-24 h-24 opacity-25 bg-[radial-gradient(#2563eb_1.5px,transparent_1.5px)] [background-size:14px_14px] pointer-events-none" />

            {isCheckingAuth ? (
                <div className="flex-1 flex flex-col items-center justify-center relative z-10">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#1d4ed8] shadow-xs mb-3">
                        <KeyRound className="animate-pulse" size={24} />
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-400 animate-pulse">
                        Establishing Secure Session
                    </p>
                </div>
            ) : (
                <>
                    <Navbar />
                    <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12 md:py-16 relative z-10 pt-28 md:pt-32">
                        <Suspense fallback={
                            <div className="w-8 h-8 border-3 border-blue-200 border-t-[#1d4ed8] rounded-full animate-spin" />
                        }>
                            <ForgotPasswordContent />
                        </Suspense>
                    </main>
                    <Footer />
                </>
            )}
        </div>
    );
}
