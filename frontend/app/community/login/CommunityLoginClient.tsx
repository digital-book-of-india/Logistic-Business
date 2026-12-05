"use client";

import { setEncryptedItem, getDecryptedItem, getDecryptedJSON, removeEncryptedItem } from "@/lib/storage";
import { useState } from "react";
import { motion } from "framer-motion";
import {
    Mail, Lock, ChevronRight, AlertCircle, Building2, Eye, EyeOff, KeyRound, ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CommunityLoginClient() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // 2FA state
    const [requires2fa, setRequires2fa] = useState(false);
    const [tempToken, setTempToken] = useState("");
    const [otp, setOtp] = useState("");

    const [formData, setFormData] = useState({
        email: "",
        contactNumber: "",
        password: ""
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const payload = { email: formData.email, password: formData.password };

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (data.success) {
                if (data.requires2fa) {
                    setRequires2fa(true);
                    setTempToken(data.tempToken);
                    return;
                }

                // Store token
                setEncryptedItem("businessToken", data.token);
                // Registered + paid but KYC not done yet: land straight on "Please complete your KYC"
                router.push(data.kycStatus === 'pending' ? "/community/register?mode=kyc" : "/");
            } else {
                setError(data.error || "Login failed. Please check your credentials.");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handle2FASubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/2fa/verify-login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tempToken, token: otp })
            });

            const data = await res.json();

            if (data.success) {
                // Store token
                setEncryptedItem("businessToken", data.token);
                
                // Redirect based on status
                if (data.kycStatus === 'pending') {
                    router.push("/community/register?mode=kyc");
                } else if (data.status === 'approved') {
                    router.push("/");
                } else {
                    router.push("/community/status");
                }
            } else {
                setError(data.error || "Invalid verification code.");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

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
                <div className="w-full max-w-md">
                    
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-6"
                    >
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white text-[#1d4ed8] border border-slate-200 mb-3 shadow-xs">
                            <Building2 className="w-7 h-7 stroke-[2.2]" />
                        </div>
                        <div className="inline-block px-3 py-1 rounded-full bg-white border border-slate-200 text-[#1d4ed8] text-[11px] font-bold uppercase tracking-wider mb-2 shadow-xs">
                            Pincode Partner Logistics Partner Portal
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black text-[#0d1d3a] tracking-tight font-display">
                            Business Login
                        </h1>
                        <p className="text-slate-500 text-xs sm:text-sm mt-1 font-medium">
                            Manage your verified transporter, courier, or fleet operator profile and shipments
                        </p>
                    </motion.div>

                    {/* Elevated Card */}
                    <div className="bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
                        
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

                        {requires2fa ? (
                            <form onSubmit={handle2FASubmit} className="space-y-5">
                                <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-slate-700 leading-relaxed">
                                    <div className="flex items-center gap-2 font-bold text-[#1d4ed8] mb-1">
                                        <KeyRound size={15} />
                                        Two-Factor Security Code
                                    </div>
                                    Open your authenticator app to view your 6-digit code.
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                        Authenticator Code
                                    </Label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" />
                                        <Input
                                            name="otp"
                                            type="text"
                                            maxLength={6}
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                            className="h-14 pl-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 text-slate-900 text-center text-2xl font-mono tracking-[0.4em] font-bold"
                                            placeholder="000000"
                                            required
                                        />
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={loading || otp.length < 6}
                                    className="w-full h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? "Verifying..." : "Verify Code"}
                                </Button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setRequires2fa(false);
                                        setTempToken("");
                                        setOtp("");
                                        setError(null);
                                    }}
                                    className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors font-semibold"
                                >
                                    <ArrowLeft size={13} /> Back to Sign In
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="space-y-1.5">
                                    <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                                        Official Business Email
                                    </Label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2563eb] transition-colors" />
                                        <Input
                                            name="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="h-12 pl-11 bg-slate-50/70 border-slate-200 rounded-2xl focus:bg-white focus:border-[#2563eb] focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-sm font-medium"
                                            placeholder="name@business.com"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex justify-between items-center ml-1">
                                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                                            Password
                                        </Label>
                                        <Link 
                                            href="/forgot-password?type=business" 
                                            className="text-xs text-[#2563eb] hover:text-[#1d4ed8] font-semibold hover:underline"
                                        >
                                            Forgot Password?
                                        </Link>
                                    </div>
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

                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-600/20 active:scale-[0.99] transition-all"
                                >
                                    {loading ? "Authenticating..." : "Login to Business Portal"}
                                </Button>
                            </form>
                        )}

                        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
                            <p className="text-slate-500 text-xs font-medium">
                                Don&apos;t have a logistics partner profile?{" "}
                                <Link
                                    href="/community/register"
                                    className="text-[#1d4ed8] hover:text-[#2563eb] font-bold hover:underline ml-1"
                                >
                                    Register Business <ChevronRight size={13} className="inline ml-0.5" />
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
