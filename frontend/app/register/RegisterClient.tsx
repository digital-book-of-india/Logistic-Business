"use client";

import { setEncryptedItem, getDecryptedItem, getDecryptedJSON, removeEncryptedItem } from "@/lib/storage";
import { useState, useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import { 
    User, Mail, Phone, Lock, ChevronRight, AlertCircle, Eye, EyeOff, Sparkles, ShieldCheck, CheckCircle2, Check, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function RegisterInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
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
                    const redirectPath = new URLSearchParams(window.location.search).get('redirect');
                    if (redirectPath) {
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
            setIsCheckingAuth(false);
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
                        <Sparkles className="animate-pulse" size={24} />
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-400 animate-pulse">
                        Establishing Secure Session
                    </p>
                </div>
            ) : (
                <>
                    <Navbar />
                    <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12 md:py-16 relative z-10 pt-28 md:pt-32">
                        <RegisterContent />
                    </main>
                    <Footer />
                </>
            )}
        </div>
    );
}

export default function RegisterClient() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-[#f3f7fb] flex items-center justify-center">
                <div className="w-8 h-8 border-3 border-blue-200 border-t-[#1d4ed8] rounded-full animate-spin" />
            </div>
        }>
            <RegisterInner />
        </Suspense>
    );
}

function RegisterContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [phoneError, setPhoneError] = useState<string | null>(null);
    const [acceptedTerms, setAcceptedTerms] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        gender: "",
        password: "",
        confirmPassword: "",
        fax: "",      // Honeypot
        website: "",  // Honeypot
    });

    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);

    // Live password criteria validation helper
    const hasMinLength = formData.password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(formData.password);
    const hasNumber = /[0-9]/.test(formData.password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === "phone") {
            let digits = value.replace(/\D/g, "");
            
            // Handle +91, 91, or 0 prefixes only if length > 10
            if (digits.length > 10) {
                if (digits.startsWith("91")) {
                    digits = digits.slice(2);
                } else if (digits.startsWith("0")) {
                    digits = digits.slice(1);
                }
            }
            
            digits = digits.slice(0, 10);
            setFormData(prev => ({ ...prev, [name]: digits }));
            if (digits.length > 0 && digits.length < 10) {
                setPhoneError("Please enter a valid 10-digit phone number");
            } else {
                setPhoneError(null);
            }
            return;
        }
        if (name === "password") {
            setPasswordError(null);
        }
        if (name === "confirmPassword") {
            setConfirmPasswordError(null);
        }
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!acceptedTerms) {
            setError("You must accept the Terms and Privacy Policy to continue.");
            return;
        }
        setLoading(true);
        setError(null);
        setPhoneError(null);

        if (formData.phone.length !== 10) {
            setPhoneError("Please enter a 10-digit phone number");
            setLoading(false);
            return;
        }

        // --- PASSWORD VALIDATION ---
        const password = formData.password;
        let hasPassError = false;

        if (!password || password.length < 8) {
            setPasswordError("Password must be at least 8 characters");
            hasPassError = true;
        } else {
            const hasUpper = /[A-Z]/.test(password);
            const hasNumber = /[0-9]/.test(password);
            const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

            if (!hasUpper || !hasNumber || !hasSpecial) {
                setPasswordError("Include 1 uppercase, 1 number & 1 special character");
                hasPassError = true;
            }
        }

        if (formData.password !== formData.confirmPassword) {
            setConfirmPasswordError("Passwords do not match");
            hasPassError = true;
        }

        if (hasPassError) {
            setLoading(false);
            return;
        }

        try {
            // 1. Send OTP first
            const otpRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: formData.email })
            });
            const otpData = await otpRes.json();
            
            if (!otpData.success) {
                setError(otpData.error || "Failed to send verification code.");
                setLoading(false);
                return;
            }

            // 2. Store form data temporarily and redirect to OTP verification
            sessionStorage.setItem("pendingRegistration", JSON.stringify(formData));
            const redirectParam = searchParams.get("redirect");
            const redirectQuery = redirectParam ? `?redirect=${encodeURIComponent(redirectParam)}` : "";
            router.push(`/register/verify-otp${redirectQuery}`);
        } catch (err) {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                
                {/* LEFT COLUMN: Community & Brand Hero (Home page theme) */}
                <div className="hidden lg:flex lg:col-span-5 flex-col justify-center space-y-6 pt-4 pr-2">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/80 text-[#1d4ed8] text-xs font-bold w-fit shadow-xs">
                        <span className="w-2 h-2 rounded-full bg-[#1d4ed8] animate-pulse" />
                        Join India&apos;s Verified Logistics Network
                    </div>

                    {/* Headline */}
                    <div>
                        <h2 className="text-3xl xl:text-4xl font-black text-[#0d1d3a] tracking-tight font-display leading-[1.18]">
                            Connect, Discover &amp; <br />
                            <span className="text-[#2563eb]">Experience Bharat</span>
                        </h2>
                        <p className="mt-3 text-sm text-slate-600 leading-relaxed font-medium">
                            Create your personal account to discover verified transporters, courier partners and fleet operators, access authentic contact details, save favorite logistics partners, and write verified reviews.
                        </p>
                    </div>

                    {/* Feature Badges matching homepage */}
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-xl bg-[#dbeafe]/90 border border-[#bfdbfe] flex items-center justify-center shrink-0 text-[#1d4ed8]">
                                <ShieldCheck size={20} className="stroke-[2.2]" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-slate-800">Verified &amp; Fraud-Free</h3>
                                <p className="text-[11.5px] text-slate-500 font-medium">Protected against fake numbers &amp; unverified entities</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-xl bg-[#ede9fe]/90 border border-[#ddd6fe] flex items-center justify-center shrink-0 text-[#7c3aed]">
                                <CheckCircle2 size={20} className="stroke-[2.2]" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-slate-800">One-Tap Direct Reach</h3>
                                <p className="text-[11.5px] text-slate-500 font-medium">Call, WhatsApp chat, and get GPS navigation instantly</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-xl bg-[#d1fae5]/90 border border-[#a7f3d0] flex items-center justify-center shrink-0 text-[#059669]">
                                <span className="font-bold text-sm">🇮🇳</span>
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-slate-800">100% Free for Citizens</h3>
                                <p className="text-[11.5px] text-slate-500 font-medium">Unlimited access to verified logistics partners and reviews nationwide</p>
                            </div>
                        </div>
                    </div>

                    {/* Business prompt box */}
                    <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/70 text-xs text-slate-700">
                        <p className="font-bold text-[#1d4ed8] mb-1">Are you a Business Owner?</p>
                        <p className="text-[11.5px] text-slate-600 mb-2.5">
                            Register your logistics business — fleet, warehouse or courier service — to get verified, receive customer calls, and boost local discovery.
                        </p>
                        <Link 
                            href="/community/register" 
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#1d4ed8] hover:text-[#1e40af] hover:underline"
                        >
                            Register as a Business <ArrowRight size={13} />
                        </Link>
                    </div>
                </div>

                {/* RIGHT COLUMN: Elevated Form Card */}
                <div className="w-full lg:col-span-7 flex justify-center">
                    <div className="w-full bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
                        
                        {/* Header */}
                        <div className="text-center mb-6">
                            <motion.div 
                                initial={{ scale: 0.9, opacity: 0 }} 
                                animate={{ scale: 1, opacity: 1 }} 
                                className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50 text-[#1d4ed8] border border-blue-100 mb-3 shadow-xs"
                            >
                                <Sparkles size={22} className="stroke-[2.2]" />
                            </motion.div>
                            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0d1d3a] font-display">
                                Create Account
                            </h1>
                            <p className="text-slate-500 text-xs sm:text-sm mt-1 font-medium">
                                Join the Pincode Partner community
                            </p>
                        </div>

                        {/* Segmented Switcher: User vs Business */}
                        <div className="flex p-1.5 rounded-2xl bg-slate-100/90 border border-slate-200/80 mb-6 max-w-xs mx-auto">
                            <button
                                type="button"
                                className="flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#1d4ed8] text-white shadow-md shadow-blue-600/25"
                            >
                                User
                            </button>
                            <Link
                                href="/community/register"
                                className="flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-slate-900 text-center transition-colors"
                            >
                                Business
                            </Link>
                        </div>

                        {/* Alert error */}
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

                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                            {/* Honeypot fields - Hidden from users */}
                            <div className="hidden" aria-hidden="true">
                                <input
                                    type="text"
                                    name="fax"
                                    value={formData.fax}
                                    onChange={handleInputChange}
                                    tabIndex={-1}
                                    autoComplete="off"
                                />
                                <input
                                    type="text"
                                    name="website"
                                    value={formData.website}
                                    onChange={handleInputChange}
                                    tabIndex={-1}
                                    autoComplete="off"
                                />
                            </div>

                            {/* Full Name */}
                            <div className="space-y-1.5 md:col-span-2">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                    Full Name
                                </Label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" />
                                    <Input
                                        name="name"
                                        type="text"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="h-12 pl-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium"
                                        placeholder="Enter your full name"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Email Address */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                    Email Address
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
                            </div>

                            {/* Phone Number with Indian flag / +91 */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                    Phone Number
                                </Label>
                                <div className="relative group flex items-center">
                                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1 text-slate-500 font-bold text-xs select-none pointer-events-none">
                                        <span>🇮🇳</span>
                                        <span>+91</span>
                                    </div>
                                    <Input
                                        name="phone"
                                        type="tel"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        className={`h-12 pl-16 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium ${
                                            phoneError ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''
                                        }`}
                                        placeholder="00000 00000"
                                        required
                                    />
                                </div>
                                {phoneError && (
                                    <p className="text-[10.5px] text-red-600 ml-1 font-medium">
                                        {phoneError}
                                    </p>
                                )}
                            </div>

                            {/* Gender (optional) */}
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                    Gender <span className="font-medium normal-case tracking-normal text-slate-400">(optional)</span>
                                </Label>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { value: "female", label: "Female" },
                                        { value: "male", label: "Male" },
                                        { value: "other", label: "Other" },
                                    ].map(opt => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, gender: prev.gender === opt.value ? "" : opt.value }))}
                                            className={`h-11 rounded-2xl border text-sm font-semibold transition-all ${
                                                formData.gender === opt.value
                                                    ? 'bg-blue-50 border-[#2563eb] text-[#1d4ed8] ring-4 ring-blue-100'
                                                    : 'bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-white'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Password */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                    Password
                                </Label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" />
                                    <Input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        className={`h-12 pl-11 pr-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium ${
                                            passwordError ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''
                                        }`}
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
                                {passwordError && (
                                    <p className="text-[10.5px] text-red-600 ml-1 font-medium">
                                        {passwordError}
                                    </p>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                    Confirm Password
                                </Label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" />
                                    <Input
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={formData.confirmPassword}
                                        onChange={handleInputChange}
                                        className={`h-12 pl-11 pr-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium ${
                                            confirmPasswordError ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''
                                        }`}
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
                                {confirmPasswordError && (
                                    <p className="text-[10.5px] text-red-600 ml-1 font-medium">
                                        {confirmPasswordError}
                                    </p>
                                )}
                            </div>

                            {/* Password Validation Checklist */}
                            {formData.password.length > 0 && (
                                <div className="md:col-span-2 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                                    <div className={`flex items-center gap-1.5 font-medium ${hasMinLength ? 'text-emerald-700' : 'text-slate-500'}`}>
                                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasMinLength ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                                            {hasMinLength ? <Check size={10} className="stroke-[3]" /> : '•'}
                                        </div>
                                        <span>8+ characters</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 font-medium ${hasUpperCase ? 'text-emerald-700' : 'text-slate-500'}`}>
                                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasUpperCase ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                                            {hasUpperCase ? <Check size={10} className="stroke-[3]" /> : '•'}
                                        </div>
                                        <span>1 Uppercase</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 font-medium ${hasNumber ? 'text-emerald-700' : 'text-slate-500'}`}>
                                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasNumber ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                                            {hasNumber ? <Check size={10} className="stroke-[3]" /> : '•'}
                                        </div>
                                        <span>1 Number</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 font-medium ${hasSpecialChar ? 'text-emerald-700' : 'text-slate-500'}`}>
                                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasSpecialChar ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                                            {hasSpecialChar ? <Check size={10} className="stroke-[3]" /> : '•'}
                                        </div>
                                        <span>1 Special char</span>
                                    </div>
                                </div>
                            )}

                            {/* Terms & Conditions */}
                            <div className="space-y-3 md:col-span-2 pt-1">
                                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 max-h-32 overflow-y-auto text-[11px] text-slate-600 leading-relaxed">
                                    <h4 className="text-slate-800 font-bold mb-1.5 uppercase tracking-wider text-[10px]">Terms &amp; Trust Summary</h4>
                                    <p className="mb-1">1. <strong>Acceptance:</strong> By creating an account, you agree to Pincode Partner&apos;s Terms of Service and Privacy Policy.</p>
                                    <p className="mb-1">2. <strong>Authenticity:</strong> You agree to provide accurate details and not impersonate other individuals or entities.</p>
                                    <p className="mb-1">3. <strong>Data Privacy:</strong> Your personal credentials remain strictly encrypted and confidential as per Indian IT laws.</p>
                                    <p>4. <strong>Jurisdiction:</strong> All legal disputes are subject to the courts in New Delhi, India.</p>
                                </div>

                                <div className="flex items-start gap-2.5 px-1">
                                    <input 
                                        type="checkbox" 
                                        id="acceptTerms" 
                                        checked={acceptedTerms}
                                        onChange={(e) => {
                                            setAcceptedTerms(e.target.checked);
                                            if (e.target.checked) setError(null);
                                        }}
                                        className="mt-1 w-4 h-4 rounded border-slate-300 text-[#1d4ed8] focus:ring-blue-500 cursor-pointer accent-[#1d4ed8]"
                                    />
                                    <Label htmlFor="acceptTerms" className="text-xs text-slate-600 leading-snug cursor-pointer font-medium">
                                        I have read and agree to the{" "}
                                        <Link href="/terms" target="_blank" className="text-[#1d4ed8] hover:underline font-bold">
                                            Terms of Service
                                        </Link>{" "}
                                        and{" "}
                                        <Link href="/privacy" target="_blank" className="text-[#1d4ed8] hover:underline font-bold">
                                            Privacy Policy
                                        </Link>.
                                    </Label>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="md:col-span-2 pt-1">
                                <Button
                                    type="submit"
                                    disabled={loading || !acceptedTerms}
                                    className={`w-full h-12 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all ${
                                        !acceptedTerms 
                                            ? 'opacity-50 cursor-not-allowed bg-slate-300 text-slate-600 shadow-none' 
                                            : 'bg-[#1d4ed8] hover:bg-[#1e40af] text-white'
                                    }`}
                                >
                                    {loading ? "Processing..." : "Continue to Verification"}
                                </Button>
                            </div>
                        </form>

                        {/* Footer Link */}
                        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
                            <p className="text-slate-500 text-xs font-medium">
                                Already have an account?{" "}
                                <Link 
                                    href="/login" 
                                    className="text-[#1d4ed8] hover:text-[#2563eb] font-bold hover:underline ml-1"
                                >
                                    Sign In <ChevronRight size={13} className="inline ml-0.5" />
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
