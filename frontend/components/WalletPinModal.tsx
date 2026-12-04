"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Loader2, AlertCircle, Mail, KeyRound, ArrowRight, X } from "lucide-react";
import { toast } from "sonner";

const MAIN_API = process.env.NEXT_PUBLIC_API_URL;

const PIN_INPUT = "w-full h-16 rounded-2xl bg-slate-50 border border-slate-200 text-center text-[#0d1d3a] font-black outline-none transition-all placeholder:text-slate-300 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100";
const PRIMARY_BTN = "w-full h-14 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-50 disabled:translate-y-0 disabled:cursor-not-allowed";
const FIELD_LABEL = "text-[11px] font-extrabold uppercase tracking-widest text-slate-500";

interface WalletPinModalProps {
    isOpen: boolean;
    onClose: () => void;
    onVerify: (pin: string) => Promise<void>;
    isVerifying: boolean;
}

type ModalMode = "verify" | "forgot" | "otp" | "reset";

export default function WalletPinModal({ isOpen, onClose, onVerify, isVerifying }: WalletPinModalProps) {
    const [pin, setPin] = useState("");
    const [mode, setMode] = useState<ModalMode>("verify");
    const [otp, setOtp] = useState("");
    const [newPin, setNewPin] = useState("");
    const [confirmPin, setConfirmPin] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (pin.length < 4) return;
        await onVerify(pin);
    };

    const handleForgotPin = async () => {
        setIsLoading(true);
        const token = localStorage.getItem("userToken");
        try {
            const res = await fetch(`${MAIN_API}/wallet/pin/forgot`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                toast.success("OTP sent to your email");
                setMode("otp");
            } else {
                toast.error(data.error || "Failed to send OTP");
            }
        } catch (err) {
            toast.error("Error connecting to server");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPin !== confirmPin) {
            toast.error("PINs do not match");
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wallet/verify-pin`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ otp, newPin }),
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                toast.success("PIN reset successful! You can now pay.");
                setMode("verify");
                setPin(""); // Clear old pin state
                setOtp("");
                setNewPin("");
                setConfirmPin("");
            } else {
                toast.error(data.error || "Reset failed");
            }
        } catch (err) {
            toast.error("Error connecting to server");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    const renderVerify = () => (
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5">
            <div className="text-center space-y-3">
                <p className={FIELD_LABEL}>Enter 4-Digit Wallet PIN</p>
                <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pin}
                    autoFocus
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    aria-label="Wallet PIN"
                    className={`${PIN_INPUT} text-3xl tracking-[0.8em] pl-[0.8em]`}
                />
            </div>

            <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl flex items-start gap-3">
                <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-amber-800 leading-relaxed">
                    This PIN was set by you during wallet setup. It is required to authorize this debit.
                </p>
            </div>

            <button type="submit" disabled={isVerifying || pin.length < 4} className={PRIMARY_BTN}>
                {isVerifying ? <Loader2 className="animate-spin" size={20} /> : <><Lock size={16} /> Authorize &amp; Pay</>}
            </button>

            <button
                type="button"
                onClick={() => setMode("forgot")}
                className="w-full text-xs font-bold text-[#2563eb] hover:text-[#1d4ed8] hover:underline transition-colors text-center"
            >
                Forgot your PIN?
            </button>
        </form>
    );

    const renderForgot = () => (
        <div className="p-6 sm:p-7 space-y-5 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center mx-auto shadow-[0_6px_14px_-4px_rgba(37,99,235,0.3)]">
                <Mail className="text-[#2563eb]" size={26} />
            </div>
            <div className="space-y-2">
                <h4 className="text-lg font-black tracking-tight text-[#0d1d3a]">PIN Recovery</h4>
                <p className="text-sm text-slate-500 font-medium leading-relaxed px-2">
                    We will send a 6-digit verification code to your registered email address to reset your PIN.
                </p>
            </div>

            <div className="pt-2 space-y-3">
                <button onClick={handleForgotPin} disabled={isLoading} className={PRIMARY_BTN}>
                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : <><Mail size={16} /> Send Verification OTP</>}
                </button>
                <button
                    onClick={() => setMode("verify")}
                    className="text-xs font-bold text-slate-500 hover:text-[#0d1d3a] transition-colors"
                >
                    Back to PIN
                </button>
            </div>
        </div>
    );

    const renderOtp = () => (
        <div className="p-6 sm:p-7 space-y-5">
            <div className="text-center space-y-3">
                <p className={FIELD_LABEL}>Enter 6-Digit Verification Code</p>
                <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    autoFocus
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••••"
                    aria-label="Verification code"
                    className={`${PIN_INPUT} text-2xl tracking-[0.5em] pl-[0.5em]`}
                />
            </div>

            <button
                onClick={() => setMode("reset")}
                disabled={otp.length < 6}
                className={PRIMARY_BTN}
            >
                Verify &amp; Continue <ArrowRight size={16} />
            </button>
            <button
                onClick={() => setMode("forgot")}
                className="w-full text-xs font-bold text-slate-500 hover:text-[#2563eb] transition-colors text-center"
            >
                Resend OTP
            </button>
        </div>
    );

    const renderReset = () => (
        <form onSubmit={handleResetPin} className="p-6 sm:p-7 space-y-5">
            <div className="space-y-4">
                <div className="space-y-2">
                    <p className={`${FIELD_LABEL} ml-1`}>New 4-Digit PIN</p>
                    <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="••••"
                        aria-label="New PIN"
                        className={`${PIN_INPUT} h-14 text-2xl tracking-[0.8em] pl-[0.8em]`}
                    />
                </div>
                <div className="space-y-2">
                    <p className={`${FIELD_LABEL} ml-1`}>Confirm New PIN</p>
                    <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="••••"
                        aria-label="Confirm new PIN"
                        className={`${PIN_INPUT} h-14 text-2xl tracking-[0.8em] pl-[0.8em] ${confirmPin.length === 4 && confirmPin !== newPin ? "!border-red-300 focus:!ring-red-100" : ""}`}
                    />
                    {confirmPin.length === 4 && confirmPin !== newPin && (
                        <p className="text-xs text-red-500 font-semibold ml-1">PINs do not match</p>
                    )}
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading || newPin.length < 4 || newPin !== confirmPin}
                className={PRIMARY_BTN}
            >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Reset PIN & Pay"}
            </button>
        </form>
    );

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0d1d3a]/40 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 30 }}
                    role="dialog"
                    aria-modal="true"
                    className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-sm max-h-[90vh] overflow-y-auto shadow-[0_30px_80px_-20px_rgba(13,29,58,0.45)] text-[#0d1d3a]"
                >
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-blue-50/80 to-white">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(37,99,235,0.55)] ${mode === "verify" ? "bg-[#2563eb]" : "bg-emerald-500"}`}>
                                {mode === "verify" ? <Lock className="text-white" size={18} /> : <KeyRound className="text-white" size={18} />}
                            </div>
                            <h3 className="text-base sm:text-lg font-black tracking-tight">
                                {mode === "verify" ? <>Wallet <span className="font-serif italic font-normal text-[#2563eb]">Security</span></> : <>PIN <span className="font-serif italic font-normal text-[#2563eb]">Recovery</span></>}
                            </h3>
                        </div>
                        <button onClick={onClose} aria-label="Close" className="p-2 rounded-xl text-slate-400 hover:text-[#0d1d3a] hover:bg-slate-100 transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={mode}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {mode === "verify" && renderVerify()}
                            {mode === "forgot" && renderForgot()}
                            {mode === "otp" && renderOtp()}
                            {mode === "reset" && renderReset()}
                        </motion.div>
                    </AnimatePresence>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
