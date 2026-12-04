
import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, ShieldCheck, Info, HelpCircle, Download, FileText, CreditCard } from "lucide-react";
import DigitalVisitingCard from "./DigitalVisitingCard";
import { RegistrationFormData } from "./types";
import type { PlanKey } from "@/lib/plans";

interface StepVictoryPreviewProps {
    formData: RegistrationFormData;
    onContinue: () => void;
    loading: boolean;
    language: 'en' | 'hi';
    photoSrc?: string;
    onRefresh?: () => void;
    invoiceUrl?: string | null;
    invoiceNo?: string | null;
    planLabel?: string;
    pricing?: { base: number; tax: number; total: number };
    plans?: { key: PlanKey; family: string; name: string; title: string; cycle: 'monthly' | 'yearly'; label: string; months: number; eligibility: string[]; base: number; tax: number; total: number }[];
    selectedPlan?: PlanKey;
    onSelectPlan?: (plan: PlanKey) => void;
    acceptTerms?: boolean;
    onAcceptTermsChange?: (accepted: boolean) => void;
}

const StepVictoryPreview: React.FC<StepVictoryPreviewProps> = ({
    formData, onContinue, loading, language, photoSrc, onRefresh, invoiceUrl, invoiceNo, planLabel, pricing,
    plans, selectedPlan, onSelectPlan, acceptTerms, onAcceptTermsChange
}) => {
    const isHi = language === 'hi';
    const [checking, setChecking] = React.useState(false);

    const handleDownloadInvoice = () => {
        if (invoiceUrl) {
            const link = document.createElement('a');
            link.href = invoiceUrl;
            link.download = `PincodePartner-Invoice-${invoiceNo}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
        >
            {/* Victory Header */}
            <div className="text-center space-y-4">
                <div className="relative inline-block">
                    <motion.div
                        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.1, 0.3] }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="absolute inset-[-20px] rounded-full bg-yellow-500/20 blur-3xl"
                    />
                </div>
                
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 uppercase tracking-tighter mt-4">
                    {isHi ? "अपना प्लान चुनें" : "CHOOSE YOUR PLAN"}
                </h2>
                <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-green-500/20 text-green-400 font-bold text-xs uppercase tracking-widest border border-green-500/30">
                    <ShieldCheck size={14} /> {isHi ? "जीरो फ्रॉड प्रॉमिस" : "Zero Fraud Promise"}
                </div>
                <p className="text-slate-600 text-lg max-w-md mx-auto">
                    {isHi 
                        ? "आपकी बेसिक जानकारी सुरक्षित हो गई है। प्लान चुनकर भुगतान करें, उसके बाद केवाईसी पूरा करें।" 
                        : "Your basic details are saved. Choose a plan and pay, then complete your KYC."}
                </p>
            </div>

            {/* User Data Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <p className="text-[10px] uppercase tracking-widest text-slate-600 mb-1">{isHi ? "व्यवसाय का नाम" : "Business Name"}</p>
                    <p className="text-lg font-bold text-slate-900">{formData.businessName}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <p className="text-[10px] uppercase tracking-widest text-slate-600 mb-1">{isHi ? "स्थान" : "Location"}</p>
                    <p className="text-lg font-bold text-slate-900">{formData.city}, {formData.state}</p>
                </div>
            </div>

            {/* Plan options: choose Monthly or Yearly first, then one of the plans for that period */}
            {plans && plans.length > 0 && onSelectPlan && (
                <div className="space-y-3">
                    <p className="text-[10px] uppercase tracking-widest text-slate-600">
                        {isHi ? "अपना प्लान चुनें" : "Select your plan"}
                    </p>
                    {(() => {
                        const cycle: 'monthly' | 'yearly' = selectedPlan?.endsWith('_yearly') ? 'yearly' : 'monthly';
                        const family = (selectedPlan || 'micro_yearly').split('_')[0];
                        return (
                            <>
                                <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1" role="group" aria-label="Billing period">
                                    {(['monthly', 'yearly'] as const).map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            aria-pressed={cycle === c}
                                            onClick={() => onSelectPlan(`${family}_${c}` as PlanKey)}
                                            className={`rounded-full px-5 py-2 text-xs font-black uppercase tracking-wider transition-all ${
                                                cycle === c ? 'bg-blue-700 text-white shadow-md' : 'text-slate-600 hover:text-blue-700'
                                            }`}
                                        >
                                            {c === 'monthly' ? (isHi ? "मासिक" : "Monthly") : (isHi ? "वार्षिक" : "Yearly")}
                                        </button>
                                    ))}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {plans.filter((p) => p.cycle === cycle).map((plan) => {
                                        const active = selectedPlan === plan.key;
                                        return (
                                            <button
                                                key={plan.key}
                                                type="button"
                                                onClick={() => onSelectPlan(plan.key)}
                                                aria-pressed={active}
                                                className={`relative text-left p-4 rounded-2xl border-2 transition-all ${
                                                    active
                                                        ? 'border-blue-600 bg-blue-50 shadow-lg shadow-blue-600/10'
                                                        : 'border-slate-200 bg-white hover:border-blue-300'
                                                }`}
                                            >
                                                <p className={`text-xs font-black uppercase tracking-widest ${active ? 'text-blue-700' : 'text-slate-700'}`}>
                                                    {plan.title}
                                                </p>
                                                <p className="text-2xl font-black text-slate-900 mt-1">
                                                    ₹{plan.base.toLocaleString('en-IN')}
                                                    <span className="text-xs font-bold text-slate-500"> /{cycle === 'yearly' ? (isHi ? "साल" : "year") : (isHi ? "महीना" : "month")}</span>
                                                </p>
                                                <p className="text-[11px] text-slate-600 font-semibold">
                                                    {isHi ? "+ 18% जीएसटी" : "+ 18% GST"} · {isHi ? "कुल" : "Total"} ₹{plan.total.toLocaleString('en-IN')}
                                                </p>
                                                <ul className="mt-2 space-y-0.5">
                                                    {plan.eligibility.map((line) => (
                                                        <li key={line} className="text-[10.5px] leading-snug text-slate-500">{line}</li>
                                                    ))}
                                                </ul>
                                            </button>
                                        );
                                    })}
                                </div>
                            </>
                        );
                    })()}
                </div>
            )}

            {/* Bill Summary: Base + 18% GST = Total */}
            {pricing && (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                    <p className="text-[10px] uppercase tracking-widest text-slate-600 mb-3">
                        {isHi ? "बिल सारांश" : "Bill Summary"} — {planLabel}
                    </p>
                    <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between text-slate-500">
                            <span>{isHi ? "प्लान मूल्य" : "Plan Price"}</span>
                            <span>₹{pricing.base.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-500">
                            <span>{isHi ? "जीएसटी (18%)" : "GST (18%)"}</span>
                            <span>+ ₹{pricing.tax.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex items-center justify-between pt-2 mt-1 border-t border-slate-200 text-slate-900 font-bold text-base">
                            <span>{isHi ? "कुल भुगतान" : "Total Payable"}</span>
                            <span>₹{pricing.total.toLocaleString('en-IN')}</span>
                        </div>
                    </div>
                </div>
            )}

            {onAcceptTermsChange && (
                <label className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={!!acceptTerms}
                        onChange={(e) => onAcceptTermsChange(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-blue-600"
                    />
                    <span className="text-sm text-slate-700 font-medium leading-relaxed">
                        {isHi ? "मैं " : "I agree to the "}
                        <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-blue-700 font-bold underline">
                            {isHi ? "नियम और शर्तें" : "Terms & Conditions"}
                        </a>
                        {isHi ? " और " : " and "}
                        <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-700 font-bold underline">
                            {isHi ? "गोपनीयता नीति" : "Privacy Policy"}
                        </a>
                        {isHi ? " से सहमत हूँ।" : "."}
                    </span>
                </label>
            )}

        </motion.div>
    );
};

export default StepVictoryPreview;
