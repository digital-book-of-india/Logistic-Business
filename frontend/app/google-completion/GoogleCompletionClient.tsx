"use client";
import { setEncryptedItem, getDecryptedItem, getDecryptedJSON, removeEncryptedItem } from "@/lib/storage";


import { useState, useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import { User, Phone, ChevronRight, AlertCircle, Sparkles, CheckCircle2, Loader } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";
import { useRouter, useSearchParams } from "next/navigation";

function GoogleCompletionContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [phoneError, setPhoneError] = useState<string | null>(null);

    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        gender: ""
    });

    useEffect(() => {
        const email = searchParams.get("email");
        const name = searchParams.get("name");
        if (email) setFormData(prev => ({ ...prev, email, name: name || "" }));
    }, [searchParams]);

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

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === "phone") {
            const digits = value.replace(/\D/g, "").slice(0, 10);
            setFormData(prev => ({ ...prev, [name]: digits }));
            if (digits.length > 0 && digits.length < 10) {
                setPhoneError("Please enter a valid 10-digit phone number");
            } else {
                setPhoneError(null);
            }
            return;
        }
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSendOtp = async () => {
        if (formData.phone.length !== 10) {
            setError("Please enter a valid 10-digit mobile number.");
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: formData.phone })
            });
            const data = await res.json();
            if (data.success) {
                setOtpSent(true);
                setResendCooldown(600); // 10 minutes
                setMessage(`OTP sent to +91 ${formData.phone}`);
            } else {
                setError(data.error || "Failed to send OTP.");
            }
        } catch (err) {
            setError("Connection failed. Try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // 1. Verify OTP first
            const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: formData.phone, otp })
            });
            const verifyData = await verifyRes.json();

            if (!verifyData.success) {
                setError(verifyData.error || "Invalid verification code.");
                setLoading(false);
                return;
            }

            // 2. Complete Profile
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/complete-profile`, {
                method: "PUT",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${getDecryptedItem("userToken")}` // Google login sets this
                },
                body: JSON.stringify({
                    email: formData.email,
                    name: formData.name,
                    phone: formData.phone,
                    ...(formData.gender ? { gender: formData.gender } : {}),
                    isPhoneVerified: true
                })
            });

            const data = await res.json();

            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    const redirectUrl = searchParams.get("redirect") || "/";
                    router.push(redirectUrl);
                }, 2000);
            } else {
                setError(data.error || "Failed to complete profile.");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-8"
            >
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-primary/20">
                    <Sparkles className="text-primary w-8 h-8" />
                </div>
                <h1 className="text-3xl font-display font-bold uppercase tracking-widest mb-2">
                    Almost <span className="text-primary italic">There</span>
                </h1>
                <p className="text-muted-foreground text-sm uppercase tracking-widest">Complete your user profile</p>
            </motion.div>

            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 md:p-12 shadow-[0_24px_60px_-20px_rgba(13,29,58,0.25)] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

                {success ? (
                    <div className="text-center py-8">
                        <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="text-green-500 w-10 h-10" />
                        </div>
                        <h2 className="text-xl font-bold uppercase tracking-[0.1em] mb-4">Profile Completed!</h2>
                        <p className="text-slate-500 text-sm uppercase tracking-widest animate-pulse">Redirecting to Dashboard...</p>
                    </div>
                ) : (
                    <>
                        <p className="text-[10px] text-slate-500 mb-8 text-center uppercase tracking-[0.2em] font-black leading-relaxed">
                            Google login successful! One last step: Verify your mobile number.
                        </p>

                        {error && (
                            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 flex items-center gap-3">
                                <AlertCircle size={18} className="shrink-0" />
                                <span className="text-xs font-medium">{error}</span>
                            </div>
                        )}

                        {message && (
                            <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-700 flex items-center gap-3">
                                <CheckCircle2 size={18} className="shrink-0" />
                                <span className="text-xs font-medium">{message}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-slate-600 text-[10px] font-bold uppercase tracking-widest ml-1">Full Name</Label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <Input
                                        name="name"
                                        type="text"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="bg-slate-50/70 border-slate-200 text-slate-900 placeholder:text-slate-400 pl-11 h-12 rounded-xl focus:ring-primary/50"
                                        placeholder="Enter your full name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-600 text-[10px] font-bold uppercase tracking-widest ml-1">Gender (optional)</Label>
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
                                            className={`h-12 rounded-xl border text-sm font-semibold transition-all ${
                                                formData.gender === opt.value
                                                    ? 'bg-blue-50 border-primary text-primary ring-4 ring-blue-100'
                                                    : 'bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-white'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-600 text-[10px] font-bold uppercase tracking-widest ml-1">Phone Number</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">+91</span>
                                    <Input
                                        name="phone"
                                        type="tel"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        disabled={otpSent}
                                        className={`bg-slate-50/70 border-slate-200 text-slate-900 placeholder:text-slate-400 pl-12 h-12 rounded-xl focus:ring-primary/50 ${phoneError ? 'border-red-400' : ''}`}
                                        placeholder="00000 00000"
                                        required
                                    />
                                </div>
                                {phoneError && (
                                    <motion.p 
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="text-[10px] text-red-600 ml-1 font-medium italic"
                                    >
                                        {phoneError}
                                    </motion.p>
                                )}
                            </div>

                            {!otpSent ? (
                                <Button
                                    type="button"
                                    onClick={handleSendOtp}
                                    disabled={loading || formData.phone.length !== 10}
                                    className="w-full h-14 rounded-xl font-display uppercase tracking-[0.2em] text-xs bg-primary text-white"
                                >
                                    {loading ? <Loader className="w-4 h-4 animate-spin mr-2" /> : null}
                                    Send Verification Code
                                </Button>
                            ) : (
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center px-1">
                                            <Label className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">Mobile OTP</Label>
                                            {resendCooldown > 0 && (
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                    Resend in {Math.floor(resendCooldown / 60)}:{(resendCooldown % 60).toString().padStart(2, '0')}
                                                </span>
                                            )}
                                        </div>
                                        <Input
                                            type="text"
                                            maxLength={6}
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                            className="bg-slate-50/70 border-slate-200 text-slate-900 placeholder:text-slate-400 h-14 rounded-xl focus:ring-primary/50 text-center tracking-[0.4em] font-bold"
                                            placeholder="000000"
                                            required
                                        />
                                        {resendCooldown === 0 && (
                                            <button
                                                type="button"
                                                onClick={handleSendOtp}
                                                className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80"
                                            >
                                                Resend Code
                                            </button>
                                        )}
                                    </div>

                                    <Button
                                        type="submit"
                                        variant="glow"
                                        disabled={loading || otp.length < 6}
                                        className="w-full h-14 rounded-xl font-display uppercase tracking-[0.2em] text-xs bg-primary text-white"
                                    >
                                        {loading ? <Loader className="w-4 h-4 animate-spin mr-2" /> : null}
                                        Complete Registration
                                    </Button>

                                    <button
                                        type="button"
                                        onClick={() => setOtpSent(false)}
                                        className="text-[10px] text-slate-500 hover:text-slate-900 uppercase tracking-widest font-black block mx-auto"
                                    >
                                        Change Phone Number
                                    </button>
                                </div>
                            )}
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}


export default function GoogleCompletionClient() {
    return (
        <div className="min-h-screen bg-background relative overflow-hidden text-foreground">
        
            <CursorGlow />
            <Navbar />

            <main className="pt-32 pb-24 relative z-10 px-4 flex items-center justify-center">
                <Suspense fallback={<div className="text-slate-400 uppercase tracking-widest text-xs">Loading Profile Setup...</div>}>
                    <GoogleCompletionContent />
                </Suspense>
            </main>

            <Footer />
        </div>
    );
}
