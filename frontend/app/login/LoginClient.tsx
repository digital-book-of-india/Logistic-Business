"use client";

import { setEncryptedItem, getDecryptedItem, getDecryptedJSON, removeEncryptedItem } from "@/lib/storage";
import { useState, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Mail, Lock, ChevronRight, AlertCircle, Eye, EyeOff, LogIn, CheckCircle2, ShieldCheck, KeyRound, ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function LoginContent({ setIsCheckingAuthGlobal }: { setIsCheckingAuthGlobal: (val: boolean) => void }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [loginType, setLoginType] = useState<"user" | "business">("user");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    // 2FA state
    const [requires2fa, setRequires2fa] = useState(false);
    const [tempToken, setTempToken] = useState("");
    const [otp, setOtp] = useState("");

    // Mobile OTP state
    const [useOtpLogin, setUseOtpLogin] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    useEffect(() => {
        const msg = searchParams.get("message");
        if (msg) setMessage(msg);

        const type = searchParams.get("type");
        if (type === "business") setLoginType("business");
        else if (type === "user") setLoginType("user");
    }, [searchParams]);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (resendCooldown > 0) {
            timer = setInterval(() => {
                setResendCooldown(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [resendCooldown]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSendOtp = async () => {
        if (!formData.email) {
            setError("Please enter your email address first.");
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: formData.email })
            });
            const data = await res.json();
            if (data.success) {
                setOtpSent(true);
                setResendCooldown(600);
                setMessage("Verification code sent to your email.");
            } else {
                setError(data.error || "Failed to send OTP.");
            }
        } catch (err) {
            setError("Failed to connect to authentication service.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: formData.email, otp }),
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                // So the destination page's auth check (Navbar/CartContext) knows to
                // actually verify the new session instead of assuming it's anonymous.
                localStorage.setItem('dbi_has_session', '1');
                window.location.href = searchParams.get("redirect") || (loginType === "business" ? "/profile" : "/user-profile");
                return;
            } else {
                setError(data.error || "Invalid verification code.");
            }
        } catch (err) {
            setError("Failed to verify OTP.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerify2fa = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const endpoint = loginType === "business" ? "/business/2fa/verify-login" : "/auth/2fa/verify-login";
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tempToken, token: otp }),
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                localStorage.setItem('dbi_has_session', '1');
                if (loginType === "business" && data.kycStatus === 'pending') {
                    window.location.href = "/community/register?mode=kyc";
                    return;
                }
                window.location.href = searchParams.get("redirect") || (loginType === "business" ? "/profile" : "/user-profile");
                return;
            } else {
                setError(data.error || "Invalid 2FA code.");
            }
        } catch (err) {
            setError("Failed to verify 2FA code.");
        } finally {
            setLoading(false);
        }
    };

    /**
     * Same account, either platform: a Marketplace-only account has no
     * record in Pincode Partner's own database, so this verifies the credentials
     * directly against the Marketplace backend, then mirrors the resulting
     * session into a local Pincode Partner user via /auth/session/sync-marketplace (see
     * backend/models/User.js's authProvider: 'Marketplace'). The sync
     * response sets the same httpOnly Pincode Partner session cookie a normal login
     * does (credentials: 'include'), so this browser ends up signed in to
     * Pincode Partner exactly as if it had logged in there directly.
     */
    const loginWithMarketplace = async (email: string, password: string): Promise<boolean> => {
        try {
            const marketplaceApiUrl = process.env.NEXT_PUBLIC_MARKETPLACE_API_URL || "http://localhost:5003/api/v1";
            const res = await fetch(`${marketplaceApiUrl}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ emailOrPhone: email, password })
            });
            const body = await res.json();
            const marketplaceToken = body?.data?.token;
            if (!body.success || !marketplaceToken) return false;

            const syncRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/session/sync-marketplace`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${marketplaceToken}` },
                credentials: 'include'
            });
            const syncBody = await syncRes.json();
            return !!(syncBody.success && syncBody.token);
        } catch {
            return false;
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const endpoint = loginType === "business" ? "/business/login" : "/auth/login-user";
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                if (data.requires2fa) {
                    setRequires2fa(true);
                    setTempToken(data.tempToken);
                } else {
                    localStorage.setItem('dbi_has_session', '1');
                    // Registered + paid but KYC not done yet: land straight on "Please complete your KYC"
                    if (loginType === "business" && data.kycStatus === 'pending') {
                        window.location.href = "/community/register?mode=kyc";
                        return;
                    }
                    window.location.href = searchParams.get("redirect") || (loginType === "business" ? "/profile" : "/user-profile");
                }
                return;
            }

            // No Pincode Partner account with these credentials -- the same email/password
            // may still be a Marketplace account.
            if (loginType === "user") {
                const synced = await loginWithMarketplace(formData.email, formData.password);
                if (synced) {
                    localStorage.setItem('dbi_has_session', '1');
                    window.location.href = searchParams.get("redirect") || "/user-profile";
                    return;
                }
            }

            setError(data.error || "Invalid credentials.");
        } catch (err) {
            setError("Failed to login.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                
                {/* LEFT COLUMN: Brand Trust & Ecosystem Info (Home page theme) */}
                <div className="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-6 pr-4">
                    {/* Official badge */}
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/80 text-[#1d4ed8] text-xs font-bold w-fit shadow-xs">
                        <span className="w-2 h-2 rounded-full bg-[#1d4ed8] animate-pulse" />
                        India&apos;s Verified Logistics Network
                    </div>

                    {/* Headline */}
                    <div>
                        <h2 className="text-3xl xl:text-4xl font-black text-[#0d1d3a] tracking-tight font-display leading-[1.18]">
                            Discover, Connect &amp; <br />
                            <span className="text-[#2563eb]">Grow Together</span>
                        </h2>
                        <p className="mt-3 text-sm text-slate-600 leading-relaxed font-medium">
                            Pincode Partner is India&apos;s verified logistics network connecting shippers with transporters, fleet operators, warehouses and courier partners on one trusted platform.
                        </p>
                    </div>

                    {/* 3 Trust Feature Highlights */}
                    <div className="space-y-3 pt-1">
                        <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-xl bg-[#dbeafe]/90 border border-[#bfdbfe] flex items-center justify-center shrink-0 text-[#1d4ed8]">
                                <ShieldCheck size={20} className="stroke-[2.2]" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-slate-800">100% Verified Logistics Partners</h3>
                                <p className="text-[11.5px] text-slate-500 font-medium">Government ID &amp; GST checked authentic transporters &amp; fleet operators</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-xl bg-[#ede9fe]/90 border border-[#ddd6fe] flex items-center justify-center shrink-0 text-[#7c3aed]">
                                <CheckCircle2 size={20} className="stroke-[2.2]" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-slate-800">Direct Customer Reach</h3>
                                <p className="text-[11.5px] text-slate-500 font-medium">Direct WhatsApp chats, phone calls &amp; turn-by-turn navigation</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-xl bg-[#d1fae5]/90 border border-[#a7f3d0] flex items-center justify-center shrink-0 text-[#059669]">
                                <span className="font-bold text-sm">🇮🇳</span>
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-slate-800">Made for Bharat</h3>
                                <p className="text-[11.5px] text-slate-500 font-medium">Empowering transporters, fleet operators and shippers nationwide</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Elevated White Card Form */}
                <div className="w-full lg:col-span-6 flex justify-center">
                    <div className="w-full max-w-md bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
                        
                        {/* Header */}
                        <div className="text-center mb-6">
                            <motion.div 
                                initial={{ scale: 0.9, opacity: 0 }} 
                                animate={{ scale: 1, opacity: 1 }} 
                                className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50 text-[#1d4ed8] border border-blue-100 mb-3 shadow-xs"
                            >
                                <LogIn size={22} className="stroke-[2.3]" />
                            </motion.div>
                            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0d1d3a] font-display">
                                Welcome Back
                            </h1>
                            <p className="text-slate-500 text-xs sm:text-sm mt-1 font-medium">
                                Sign in to manage your {loginType === "business" ? "logistics business listing" : "shipper account"}
                            </p>
                            {/* Sent here from a page that needs an account (e.g. "Request a quote") */}
                            {searchParams.get("redirect") && (
                                <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-1.5 text-xs font-bold text-[#1d4ed8]">
                                    <LogIn size={14} /> Please login to continue
                                </p>
                            )}
                        </div>

                        {/* Segmented Switcher: Personal vs Business */}
                        {!requires2fa && (
                            <div className="flex p-1.5 rounded-2xl bg-slate-100/90 border border-slate-200/80 mb-6">
                                <button 
                                    type="button"
                                    onClick={() => setLoginType("user")} 
                                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                                        loginType === "user" 
                                            ? "bg-[#1d4ed8] text-white shadow-md shadow-blue-600/25" 
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    Personal
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setLoginType("business")} 
                                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                                        loginType === "business" 
                                            ? "bg-[#1d4ed8] text-white shadow-md shadow-blue-600/25" 
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    Business
                                </button>
                            </div>
                        )}

                        {/* Alert Banners */}
                        {error && (
                            <motion.div 
                                initial={{ opacity: 0, y: -8 }} 
                                animate={{ opacity: 1, y: 0 }} 
                                className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-red-700 text-xs font-medium"
                            >
                                <AlertCircle size={16} className="shrink-0 text-red-600" />
                                <p className="flex-1">{error}</p>
                            </motion.div>
                        )}

                        {message && (
                            <motion.div 
                                initial={{ opacity: 0, y: -8 }} 
                                animate={{ opacity: 1, y: 0 }} 
                                className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-emerald-700 text-xs font-medium"
                            >
                                <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                                <p className="flex-1">{message}</p>
                            </motion.div>
                        )}

                        {/* Form Variants */}
                        <AnimatePresence mode="wait">
                            {requires2fa ? (
                                /* 2FA STEP */
                                <motion.form 
                                    key="2fa-form" 
                                    initial={{ opacity: 0, y: 10 }} 
                                    animate={{ opacity: 1, y: 0 }} 
                                    exit={{ opacity: 0, y: -10 }} 
                                    onSubmit={handleVerify2fa} 
                                    className="space-y-5"
                                >
                                    <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-slate-700 leading-relaxed">
                                        <div className="flex items-center gap-2 font-bold text-[#1d4ed8] mb-1">
                                            <KeyRound size={15} />
                                            Two-Factor Authentication
                                        </div>
                                        Enter the 6-digit code generated by your authenticator app to complete sign in.
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                            2FA Security Code
                                        </Label>
                                        <div className="relative group">
                                            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" size={18} />
                                            <Input 
                                                type="text" 
                                                placeholder="000000" 
                                                value={otp} 
                                                onChange={(e) => setOtp(e.target.value)} 
                                                maxLength={6} 
                                                className="h-12 pl-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 text-center tracking-[0.6em] font-mono text-base font-bold" 
                                            />
                                        </div>
                                    </div>

                                    <Button 
                                        type="submit" 
                                        disabled={loading} 
                                        className="w-full h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all"
                                    >
                                        {loading ? "Verifying..." : "Verify & Sign In"}
                                    </Button>

                                    <button 
                                        type="button" 
                                        onClick={() => { setRequires2fa(false); setOtp(""); }} 
                                        className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors font-semibold"
                                    >
                                        <ArrowLeft size={14} /> Back to Sign In
                                    </button>
                                </motion.form>
                            ) : useOtpLogin ? (
                                /* EMAIL OTP FORM */
                                <motion.form 
                                    key="otp-form" 
                                    initial={{ opacity: 0, x: 15 }} 
                                    animate={{ opacity: 1, x: 0 }} 
                                    exit={{ opacity: 0, x: -15 }} 
                                    onSubmit={otpSent ? handleVerifyOtp : (e) => { e.preventDefault(); handleSendOtp(); }} 
                                    className="space-y-5"
                                >
                                    <div className="space-y-1.5">
                                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                            Email Address
                                        </Label>
                                        <div className="relative group">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" size={18} />
                                            <Input 
                                                name="email" 
                                                type="email" 
                                                placeholder="name@example.com" 
                                                value={formData.email} 
                                                onChange={handleInputChange} 
                                                disabled={otpSent} 
                                                className="h-12 pl-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium" 
                                            />
                                        </div>
                                    </div>

                                    {otpSent && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-2">
                                            <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                                Verification Code
                                            </Label>
                                            <div className="relative group">
                                                <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" size={18} />
                                                <Input 
                                                    type="text" 
                                                    placeholder="Enter 6-digit code" 
                                                    value={otp} 
                                                    onChange={(e) => setOtp(e.target.value)} 
                                                    maxLength={6} 
                                                    className="h-12 pl-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 text-center tracking-[0.5em] font-mono text-base font-bold" 
                                                />
                                            </div>
                                            <div className="flex justify-between px-1">
                                                <button 
                                                    type="button" 
                                                    onClick={() => setOtpSent(false)} 
                                                    className="text-[11px] text-slate-500 hover:text-slate-800 font-medium transition-colors"
                                                >
                                                    Change Email
                                                </button>
                                                <button 
                                                    type="button" 
                                                    onClick={handleSendOtp} 
                                                    disabled={resendCooldown > 0} 
                                                    className="text-[11px] text-[#2563eb] hover:text-[#1d4ed8] font-semibold disabled:text-slate-400 transition-colors"
                                                >
                                                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Code"}
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}

                                    <Button 
                                        type="submit" 
                                        disabled={loading} 
                                        className="w-full h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all"
                                    >
                                        {loading ? "Please wait..." : (otpSent ? "Verify & Sign In" : "Send Verification Code")}
                                    </Button>
                                    
                                    <button 
                                        type="button" 
                                        onClick={() => setUseOtpLogin(false)} 
                                        className="w-full py-2.5 rounded-xl border border-slate-200/90 text-xs text-slate-600 hover:text-[#1d4ed8] hover:bg-slate-50 transition-all font-semibold"
                                    >
                                        Sign in with password instead
                                    </button>
                                </motion.form>
                            ) : (
                                /* PASSWORD FORM */
                                <motion.form 
                                    key="password-form" 
                                    initial={{ opacity: 0, x: -15 }} 
                                    animate={{ opacity: 1, x: 0 }} 
                                    exit={{ opacity: 0, x: 15 }} 
                                    onSubmit={handleLogin} 
                                    className="space-y-5"
                                >
                                    <div className="space-y-1.5">
                                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                            Email Address
                                        </Label>
                                        <div className="relative group">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" size={18} />
                                            <Input 
                                                name="email" 
                                                type="email" 
                                                placeholder="name@example.com" 
                                                value={formData.email} 
                                                onChange={handleInputChange} 
                                                className="h-12 pl-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium" 
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between ml-1">
                                            <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                                                Password
                                            </Label>
                                            <Link 
                                                href={`/forgot-password${loginType === 'business' ? '?type=business' : ''}`} 
                                                title="Forgot password?" 
                                                className="text-xs text-[#2563eb] hover:text-[#1d4ed8] font-semibold hover:underline"
                                            >
                                                Forgot password?
                                            </Link>
                                        </div>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" size={18} />
                                            <Input 
                                                name="password" 
                                                type={showPassword ? "text" : "password"} 
                                                placeholder="••••••••" 
                                                value={formData.password} 
                                                onChange={handleInputChange} 
                                                className="h-12 pl-11 pr-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium" 
                                            />
                                            <button 
                                                type="button" 
                                                onClick={() => setShowPassword(!showPassword)} 
                                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                    <Button 
                                        type="submit" 
                                        disabled={loading} 
                                        className="w-full h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all"
                                    >
                                        {loading ? "Authenticating..." : "Sign In"}
                                    </Button>

                                    <button 
                                        type="button" 
                                        onClick={() => setUseOtpLogin(true)} 
                                        className="w-full py-2.5 rounded-xl border border-slate-200/90 text-xs text-slate-600 hover:text-[#1d4ed8] hover:bg-slate-50 transition-all font-semibold"
                                    >
                                        Sign in with email OTP instead
                                    </button>
                                </motion.form>
                            )}
                        </AnimatePresence>

                        {/* Footer Link */}
                        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
                            <p className="text-slate-500 text-xs font-medium">
                                Don&apos;t have an account?{" "}
                                <Link 
                                    href={loginType === "business" ? "/community/register" : "/register"} 
                                    className="text-[#1d4ed8] hover:text-[#2563eb] font-bold hover:underline ml-1"
                                >
                                    Create Account
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default function LoginClient() {
    const router = useRouter();
    const [isCheckingAuthGlobal, setIsCheckingAuthGlobal] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const timeoutId = setTimeout(() => setIsCheckingAuthGlobal(false), 3000);
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
                    credentials: 'include'
                });
                const data = await res.json();
                if (data.success && data.data) {
                    const redirectPath = new URLSearchParams(window.location.search).get('redirect');
                    if (data.data.kycStatus === 'pending') {
                        router.push("/community/register?mode=kyc");
                    } else if (redirectPath) {
                        router.push(redirectPath);
                    } else {
                        const isBusiness = !!data.data.businessName || !!data.data.officialEmailAddress;
                        router.push(isBusiness ? '/profile' : '/user-profile');
                    }
                    return;
                }
            } catch (err) {
            } finally {
            }
            clearTimeout(timeoutId);
            setIsCheckingAuthGlobal(false);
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

            {isCheckingAuthGlobal ? (
                <div className="flex-1 flex flex-col items-center justify-center relative z-10">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#1d4ed8] shadow-xs mb-3">
                        <LogIn className="animate-pulse" size={24} />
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
                            <LoginContent setIsCheckingAuthGlobal={setIsCheckingAuthGlobal} />
                        </Suspense>
                    </main>
                    <Footer />
                </>
            )}
        </div>
    );
}
