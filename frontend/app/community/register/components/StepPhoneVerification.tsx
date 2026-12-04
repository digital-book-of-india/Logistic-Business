import React from "react";
import { motion } from "framer-motion";
import { Smartphone, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Language } from "./types";

interface StepPhoneVerificationProps {
    language: Language;
    t: (key: string) => any;
    primaryContactNumber: string;
    setFormData: (fn: (prev: any) => any) => void;
    phoneOtpLoading: boolean;
    phoneOtp: string;
    setPhoneOtp: (val: string) => void;
    showPhoneOTPField: boolean;
    handleSendPhoneOTP: () => void;
    handleVerifyPhoneOTP: () => void;
    primaryResendTimer: number;
    formatTimer: (seconds: number) => string;
    isPhoneVerified: boolean;
    fieldErrors: Record<string, string | null>;
}

const StepPhoneVerification: React.FC<StepPhoneVerificationProps> = ({
    language, t, primaryContactNumber, setFormData,
    phoneOtpLoading, phoneOtp, setPhoneOtp,
    showPhoneOTPField, handleSendPhoneOTP, handleVerifyPhoneOTP,
    primaryResendTimer, formatTimer, isPhoneVerified, fieldErrors
}) => {
    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-8">
                <Smartphone className="text-blue-600 w-8 h-8" />
                <h2 className="text-2xl font-bold text-slate-900 pr-24 sm:pr-0">
                    {language === 'hi' ? "फोन नंबर सत्यापन" : "Phone Verification"}
                </h2>
            </div>

            <div className="space-y-6">
                {!isPhoneVerified ? (
                    <>
                        {/* Info Box */}
                        <div className="bg-blue-600/5 border border-blue-600/20 p-6 rounded-2xl">
                            <p className="text-slate-700 text-center">
                                {language === 'hi'
                                    ? "आपका फोन नंबर सत्यापित करने के लिए OTP दर्ज करें। यह आपके व्यवसाय की सुरक्षा के लिए जरूरी है।"
                                    : "Please verify your phone number with OTP. This is required for your business security."}
                            </p>
                        </div>

                        {/* Phone Input */}
                        <div className="grid gap-4">
                            <label className="text-slate-500 text-sm font-bold">{language === 'hi' ? "प्राथमिक फोन नंबर" : "Primary Phone Number"} <span className="text-red-500">*</span></label>
                            <div className="flex gap-2 sm:gap-3 items-center">
                                <div className="flex-1 flex bg-white border border-slate-200 rounded-2xl overflow-hidden focus-within:border-blue-600/50 transition-all h-12 sm:h-14 shadow-sm">
                                    <div className="flex items-center px-3 sm:px-4 bg-slate-50 border-r border-slate-200 shrink-0">
                                        <span className="text-blue-600 font-black text-[10px] sm:text-xs tracking-widest">+91</span>
                                    </div>
                                    <input
                                        name="primaryContactNumber"
                                        type="tel"
                                        autoComplete="tel-national"
                                        value={primaryContactNumber}
                                        onChange={(e) => setFormData((prev: any) => ({ ...prev, primaryContactNumber: e.target.value }))}
                                        className="bg-transparent border-none text-slate-900 flex-1 px-3 sm:px-4 outline-none font-bold tracking-widest text-xs sm:text-sm w-full autofill:shadow-[inset_0_0_0px_1000px_white] autofill:[-webkit-text-fill-color:theme(colors.slate.900)]"
                                        placeholder="9876543210"
                                        required
                                    />
                                </div>
                                <Button
                                    type="button"
                                    onClick={handleSendPhoneOTP}
                                    disabled={phoneOtpLoading || !primaryContactNumber || primaryResendTimer > 0}
                                    className="shrink-0 h-9 sm:h-10 py-0 px-3 sm:px-4 bg-blue-600 text-white rounded-xl font-black uppercase tracking-widest text-[8px] sm:text-[9px] shadow-lg shadow-blue-600/20 hover:opacity-90 transition-all"
                                >
                                    {phoneOtpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (primaryResendTimer > 0 ? formatTimer(primaryResendTimer) : (language === 'hi' ? "OTP भेजें" : "Send OTP"))}
                                </Button>
                            </div>
                            {fieldErrors.primaryContactNumber && !showPhoneOTPField && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.primaryContactNumber}</p>}
                        </div>

                        {/* OTP Input */}
                        {showPhoneOTPField && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 pt-2">
                                <label className="text-slate-500 text-center block text-xs uppercase tracking-widest font-bold">
                                    {language === 'hi' ? "OTP दर्ज करें (6 अंक)" : "Enter OTP (6 digits)"}
                                </label>
                                <div className="flex justify-center gap-2">
                                    {[0, 1, 2, 3, 4, 5].map((index) => (
                                        <input
                                            key={index}
                                            id={`phone-otp-input-${index}`}
                                            type="text"
                                            maxLength={1}
                                            value={phoneOtp[index] || ""}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                if (!/^\d*$/.test(value)) return;
                                                const newOtp = phoneOtp.split("");
                                                newOtp[index] = value.substring(value.length - 1);
                                                setPhoneOtp(newOtp.join(""));
                                                if (value && index < 5) document.getElementById(`phone-otp-input-${index + 1}`)?.focus();
                                            }}
                                            className="w-10 h-12 bg-white border border-slate-200 rounded-xl text-center text-xl font-bold text-blue-600 outline-none focus:ring-1 focus:ring-blue-600 shadow-sm"
                                        />
                                    ))}
                                </div>
                                <Button
                                    type="button"
                                    onClick={handleVerifyPhoneOTP}
                                    disabled={phoneOtpLoading || phoneOtp.length !== 6}
                                    className="w-full max-w-[200px] mx-auto flex h-9 bg-blue-600 text-white rounded-xl uppercase font-bold text-[11px]"
                                >
                                    {phoneOtpLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : (language === 'hi' ? "सत्यापित करें" : "Verify Code")}
                                </Button>
                                {fieldErrors.primaryContactNumber && <p className="text-red-400 text-xs text-center mt-2 font-medium">{fieldErrors.primaryContactNumber}</p>}
                            </motion.div>
                        )}
                    </>
                ) : (
                    // Verified State
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4">
                        <div className="bg-green-50 border border-green-200 p-6 rounded-2xl flex items-center gap-4">
                            <div className="flex-shrink-0">
                                <CheckCircle2 className="text-green-600 w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-green-700 font-bold text-sm uppercase tracking-widest">
                                    {language === 'hi' ? "✓ सत्यापित" : "✓ Verified"}
                                </p>
                                <p className="text-green-600 text-sm mt-1">
                                    {language === 'hi' ? "आपका फोन नंबर सफलतापूर्वक सत्यापित हो गया है" : "Your phone number has been verified successfully"}
                                </p>
                            </div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                            <p className="text-slate-500 text-xs">{language === 'hi' ? "सत्यापित संख्या:" : "Verified Number:"}</p>
                            <p className="text-slate-900 font-mono text-sm font-bold mt-1">+91 {primaryContactNumber.slice(-10)}</p>
                        </div>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default StepPhoneVerification;
