
"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    ShieldCheck, FileText, UserCheck, Lock, CheckCircle2, 
    Smartphone, AlertCircle, Loader2, QrCode, Sparkles, Eye, EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Step4Verification from "@/components/registration/Step4Verification";
import StepAdditionalDocs from "@/components/registration/StepAdditionalDocs";
import StepFaceVerification from "@/components/registration/StepFaceVerification";
import { RegistrationFormData } from "@/components/registration/types";
import { TRANSLATIONS } from "@/components/registration/translations";

const API = (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'))
           ? "http://localhost:5001/api"
           : (process.env.NEXT_PUBLIC_API_URL || '');

export default function RegisterClientFormClient({ params }: { params: Promise<{ sessionId: string }> }) {
    const { sessionId } = use(params);
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [otpCode, setOtpCode] = useState<string | null>(null);
    const [language, setLanguage] = useState<'en' | 'hi'>('en');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [formData, setFormData] = useState<RegistrationFormData>({
        panNumber: "",
        aadhaarNumber: "",
        gstNumber: "",
        password: "",
        confirmPassword: "",
        // Add other necessary fields for components
        businessName: "",
        brandName: "",
        description: "",
        officialEmailAddress: "",
        primaryContactNumber: "",
        subcategory: [],
        natureOfBusiness: [],
        targetMarket: [],
        serviceAreas: [],
        serviceLocations: [],
        businessHours: {},
        gpsCoordinates: { lat: 0, lng: 0, address: "" },
        acceptTerms: true
    } as any);

    const [files, setFiles] = useState<Record<string, File | File[] | null>>({});
    const [gstVerified, setGstVerified] = useState(false);
    const [digilockerVerified, setDigilockerVerified] = useState(false);
    const [digilockerData, setDigilockerData] = useState<any>(null);

    const t = (path: string) => {
        const keys = path.split('.');
        let result: any = TRANSLATIONS[language];
        for (const key of keys) {
            if (result[key] === undefined) return path;
            result = result[key];
        }
        return result;
    };

    const nextStep = () => setCurrentStep(prev => prev + 1);
    const prevStep = () => setCurrentStep(prev => prev - 1);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const removeEncryptedItem = (key: string) => {
        // Implementation for client side if needed, or dummy for now
        console.log("Removing encrypted item:", key);
    };

    const [gstLoading, setGstLoading] = useState(false);
    const [gstError, setGstError] = useState<string | null>(null);
    const [gstBusinessName, setGstBusinessName] = useState<string | null>(null);
    const [digilockerLoading, setDigilockerLoading] = useState(false);

    const handleVerifyGST = async () => {
        const gst = (formData.gstNumber || "").trim();
        if (!gst) {
            setGstError("Please enter a GST number first");
            return;
        }
        setGstLoading(true);
        setGstError(null);
        setGstVerified(false);
        setGstBusinessName(null);
        try {
            const res = await fetch(`${API}/verification/verify-gst`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id_number: gst })
            });
            const data = await res.json();
            if (data.success) {
                const gstInfo = data.data?.data || data.data || data;
                const name = gstInfo.business_name || gstInfo.legal_name || gstInfo.businessName || null;
                const pan = gstInfo.pan_number || gstInfo.pan || null;
                
                setGstVerified(true);
                setGstBusinessName(name);
                setFormData(prev => ({
                    ...prev,
                    businessName: name || prev.businessName,
                    panNumber: pan || prev.panNumber,
                    gstVerified: true
                }));
                toast.success("GST verified successfully!");
            } else {
                setGstError(data.message || "GST verification failed");
            }
        } catch (err) {
            setGstError("Could not connect to verification server");
        } finally {
            setGstLoading(false);
        }
    };

    const handleDigilockerVerify = async () => {
        setDigilockerLoading(true);
        try {
            const res = await fetch(`${API}/digilocker/initiate`, {
                body: JSON.stringify({
                    source: 'qr-registration',
                    origin: window.location.origin
                }),
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();

            if (data.success && (data.url || data.authorization_url)) {
                window.location.href = data.url || data.authorization_url;
            } else {
                toast.error("Failed to generate authorization URL");
            }
        } catch (error) {
            toast.error("An error occurred while connecting to Digilocker");
        } finally {
            setDigilockerLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }
        if (!formData.password || formData.password.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        setLoading(true);
        try {
            const apiBody = new FormData();
            
            // Basic data
            apiBody.append("panNumber", formData.panNumber);
            apiBody.append("gstNumber", formData.gstNumber);
            apiBody.append("aadhaarNumber", formData.aadhaarNumber);
            apiBody.append("password", formData.password);
            apiBody.append("gstVerified", gstVerified.toString());
            apiBody.append("digilockerVerified", digilockerVerified.toString());

            // Files
            if (files.panCard) apiBody.append("panCard", files.panCard as File);
            if (files.aadhaarCard) apiBody.append("aadhaarCard", files.aadhaarCard as File);
            if (files.aadhaarBack) apiBody.append("aadhaarBack", files.aadhaarBack as File);
            if (files.msmeCertificate) apiBody.append("msmeCertificate", files.msmeCertificate as File);
            if (files.electricityBill) apiBody.append("electricityBill", files.electricityBill as File);
            if (files.ownerPhoto) apiBody.append("ownerPhoto", files.ownerPhoto as File);
            if (files.ownerPhotoLeft) apiBody.append("ownerPhotoLeft", files.ownerPhotoLeft as File);
            if (files.ownerPhotoRight) apiBody.append("ownerPhotoRight", files.ownerPhotoRight as File);

            const res = await fetch(`${API}/business/qr/submit/${sessionId}`, {
                method: "POST",
                body: apiBody
            });
            const data = await res.json();
            if (data.success) {
                setOtpCode(data.otpCode);
                setCurrentStep(6); // Success step
                toast.success("Verification data submitted!");
            } else {
                toast.error(data.error || "Submission failed");
            }
        } catch (err) {
            toast.error("Network error");
        } finally {
            setLoading(false);
        }
    };

    if (otpCode) {
        return (
            <div className="min-h-screen bg-[#05070A] text-white flex flex-col items-center justify-center p-6 text-center">
                <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-8 max-w-md">
                    <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-12 h-12 text-primary" />
                    </div>
                    <h1 className="text-3xl font-bold uppercase tracking-widest">Verification <span className="text-primary italic">Complete</span></h1>
                    <p className="text-white/60">Please share this 6-digit synchronization code with the partner to complete your registration.</p>
                    
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
                        <div className="text-6xl font-black text-primary tracking-[0.2em]">{otpCode}</div>
                    </div>

                    <p className="text-[10px] uppercase tracking-widest text-white/40">This code expires in 10 minutes</p>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#05070A] text-white p-4 md:p-8 font-sans selection:bg-primary/30">
            {/* Header */}
            <div className="max-w-2xl mx-auto mb-10 pt-10 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-4">
                    <Sparkles size={14} className="text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">Identity Sync</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-2">
                    Client <span className="text-primary italic">Verification</span>
                </h1>
                <p className="text-white/40 text-xs uppercase tracking-widest">Secure Document & Face ID Upload</p>
            </div>

            {/* Progress */}
            <div className="max-w-md mx-auto mb-12 flex justify-between px-2">
                {[1, 2, 3, 4, 5].map(s => (
                    <div key={s} className={`w-10 h-1 flex rounded-full transition-all duration-500 ${currentStep >= s ? 'bg-primary' : 'bg-white/10'}`} />
                ))}
            </div>

            <div className="max-w-2xl mx-auto glass-strong border border-white/10 rounded-[2.5rem] p-6 md:p-10 mb-20">
                <AnimatePresence mode="wait">
                    {currentStep === 1 && (
                        <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                            <Step4Verification 
                                formData={formData} setFormData={setFormData} language={language} t={t}
                                digilockerVerified={digilockerVerified} setDigilockerVerified={setDigilockerVerified}
                                digilockerLoading={digilockerLoading} handleDigilockerVerify={handleDigilockerVerify} 
                                digilockerData={digilockerData} setDigilockerData={setDigilockerData}
                                gstVerified={gstVerified} setGstVerified={setGstVerified}
                                gstLoading={gstLoading} handleVerifyGST={handleVerifyGST} 
                                gstError={gstError} setGstError={setGstError}
                                gstBusinessName={gstBusinessName} setGstBusinessName={setGstBusinessName}
                                files={files} setFiles={setFiles}
                                handleInputChange={handleInputChange}
                                removeEncryptedItem={removeEncryptedItem}
                            />
                        </motion.div>
                    )}

                    {currentStep === 2 && (
                        <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                            <StepAdditionalDocs 
                                formData={formData} setFormData={setFormData} language={language} t={t}
                                files={files} setFiles={setFiles} fieldErrors={{}}
                                handleInputChange={handleInputChange}
                            />
                        </motion.div>
                    )}

                    {currentStep === 3 && (
                        <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                            <StepFaceVerification 
                                formData={formData} setFormData={setFormData} language={language} t={t}
                                setFiles={setFiles}
                            />
                        </motion.div>
                    )}

                    {currentStep === 4 && (
                        <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                            <div className="flex items-center gap-3 mb-8">
                                <Lock className="text-primary w-8 h-8" />
                                <h2 className="text-2xl font-bold">Secure Your Account</h2>
                            </div>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-white/40">Create Password <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl pl-6 pr-14 outline-none focus:border-primary/50 transition-all font-bold tracking-widest"
                                            value={formData.password}
                                            onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
                                            title={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-white/40">Confirm Password <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl pl-6 pr-14 outline-none focus:border-primary/50 transition-all font-bold tracking-widest"
                                            value={formData.confirmPassword}
                                            onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
                                            title={showConfirmPassword ? "Hide password" : "Show password"}
                                        >
                                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {currentStep === 5 && (
                        <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center space-y-6">
                            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle2 className="w-10 h-10 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold">Ready to Sync</h2>
                            <p className="text-white/60">All documents and verification steps are complete. Click submit to generate your sync code.</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Footer Navigation */}
                <div className="mt-12 flex gap-4">
                    {currentStep > 1 && (
                        <Button onClick={prevStep} variant="outline" className="h-14 px-8 rounded-2xl border-white/10 text-white/40 font-bold uppercase tracking-widest hover:text-white transition-all">
                            Back
                        </Button>
                    )}
                    {currentStep < 5 ? (
                        <Button onClick={nextStep} variant="glow" className="h-14 flex-1 rounded-2xl font-black uppercase tracking-widest">
                            Continue
                        </Button>
                    ) : (
                        <Button onClick={handleSubmit} disabled={loading} variant="glow" className="h-14 flex-1 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-primary/20">
                            {loading ? <Loader2 className="animate-spin mr-2" /> : "Submit Documents"}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
