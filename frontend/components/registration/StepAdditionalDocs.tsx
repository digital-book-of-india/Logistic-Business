
import React from "react";
import { motion } from "framer-motion";
import { FileText, ShieldCheck, CheckCircle, CreditCard, Zap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData, Language } from "./types";

interface StepAdditionalDocsProps {
    formData: RegistrationFormData;
    setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
    language: Language;
    t: (key: string) => any;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    fieldErrors: Record<string, string | null>;
    files: Record<string, File | File[] | null>;
    setFiles: React.Dispatch<React.SetStateAction<Record<string, File | File[] | null>>>;
}

const StepAdditionalDocs: React.FC<StepAdditionalDocsProps> = ({
    formData, setFormData, language, t, handleInputChange, fieldErrors,
    files, setFiles
}) => {
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
        if (e.target.files && e.target.files[0]) {
            setFiles(prev => ({ ...prev, [fieldName]: e.target.files![0] }));
        }
    };

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-8">
                <FileText className="text-primary w-8 h-8" />
                <h2 className="text-2xl font-bold text-white pr-24 sm:pr-0">{t('stepTitles.additionalDocs')}</h2>
            </div>
            
            <div className="space-y-8">
                {/* Aadhaar Card Section */}
                <div className="space-y-4">
                    <div className="grid gap-2">
                        <Label className="text-white/70">Aadhaar Number <span className="text-red-500">*</span></Label>
                        <Input 
                            name="aadhaarNumber" 
                            placeholder="e.g. 1234 5678 9012" 
                            value={formData.aadhaarNumber || ""} 
                            onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '').slice(0, 12);
                                setFormData(prev => ({ ...prev, aadhaarNumber: val }));
                            }} 
                            className="bg-white/5 border-white/10 text-white flex-1 font-mono tracking-widest" 
                        />
                        {fieldErrors.aadhaarNumber && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.aadhaarNumber}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase tracking-widest text-white/40">Upload Aadhaar Front</Label>
                            <div className="relative h-32 rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center overflow-hidden hover:border-primary/50 transition-all cursor-pointer">
                                <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileSelect(e, 'aadhaarCard')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                {files['aadhaarCard'] ? (
                                    <div className="flex flex-col items-center p-4">
                                        <CheckCircle className="text-green-500 w-8 h-8 mb-2" />
                                        <p className="text-[10px] text-white/70 font-bold max-w-[100px] truncate">{(files['aadhaarCard'] as File).name}</p>
                                    </div>
                                ) : (
                                    <div className="text-center p-4">
                                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary mx-auto mb-2"><CreditCard size={16} /></div>
                                        <p className="text-[10px] text-white/40 font-bold uppercase">Front Side</p>
                                    </div>
                                )}
                            </div>
                            {fieldErrors.aadhaarCard && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.aadhaarCard}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase tracking-widest text-white/40">Upload Aadhaar Back</Label>
                            <div className="relative h-32 rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center overflow-hidden hover:border-primary/50 transition-all cursor-pointer">
                                <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileSelect(e, 'aadhaarBack')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                {files['aadhaarBack'] ? (
                                    <div className="flex flex-col items-center p-4">
                                        <CheckCircle className="text-green-500 w-8 h-8 mb-2" />
                                        <p className="text-[10px] text-white/70 font-bold max-w-[100px] truncate">{(files['aadhaarBack'] as File).name}</p>
                                    </div>
                                ) : (
                                    <div className="text-center p-4">
                                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary mx-auto mb-2"><CreditCard size={16} /></div>
                                        <p className="text-[10px] text-white/40 font-bold uppercase">Back Side</p>
                                    </div>
                                )}
                            </div>
                            {fieldErrors.aadhaarBack && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.aadhaarBack}</p>}
                        </div>
                    </div>
                </div>

                {/* PAN Card Section */}
                <div className="space-y-4">
                    <div className="grid gap-2">
                        <Label className="text-white/70">{t('labels.panCard')} <span className="text-red-500">*</span></Label>
                        <Input 
                            name="panNumber" 
                            placeholder="e.g. ABCDE1234F" 
                            value={formData.panNumber || ""} 
                            onChange={(e) => {
                                const val = e.target.value.toUpperCase().slice(0, 10);
                                setFormData(prev => ({ ...prev, panNumber: val }));
                            }} 
                            className="bg-white/5 border-white/10 text-white flex-1 font-mono uppercase tracking-widest" 
                        />
                        {fieldErrors.panNumber && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.panNumber}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-widest text-white/40">{t('labels.panCardUpload')}</Label>
                        <div className="relative h-32 rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center overflow-hidden hover:border-primary/50 transition-all cursor-pointer">
                            <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileSelect(e, 'panCard')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                            {files['panCard'] ? (
                                <div className="flex flex-col items-center p-4">
                                    <CheckCircle className="text-green-500 w-8 h-8 mb-2" />
                                    <p className="text-[10px] text-white/70 font-bold">{(files['panCard'] as File).name}</p>
                                </div>
                            ) : (
                                <div className="text-center p-4">
                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary mx-auto mb-2"><CreditCard size={16} /></div>
                                    <p className="text-[10px] text-white/40 font-bold uppercase">Upload PAN Copy</p>
                                </div>
                            )}
                        </div>
                        {fieldErrors.panCard && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.panCard}</p>}
                    </div>
                </div>

                {/* MSME Section */}
                <div className="space-y-4 pt-6 border-t border-white/10">
                    <div className="space-y-2">
                        <Label className="text-white/70">{t('labels.msmeCertificate')} <span className="text-white/40 italic">(Optional)</span></Label>
                        <div className="relative h-32 rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center overflow-hidden hover:border-primary/50 transition-all cursor-pointer">
                            <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileSelect(e, 'msmeCertificate')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                            {files['msmeCertificate'] ? (
                                <div className="flex flex-col items-center p-4">
                                    <CheckCircle className="text-green-500 w-8 h-8 mb-2" />
                                    <p className="text-[10px] text-white/70 font-bold">{(files['msmeCertificate'] as File).name}</p>
                                </div>
                            ) : (
                                <div className="text-center p-4">
                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary mx-auto mb-2"><ShieldCheck size={16} /></div>
                                    <p className="text-[10px] text-white/40 font-bold uppercase">Upload MSME Document</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Electricity Bill Section */}
                <div className="space-y-4 pt-6 border-t border-white/10">
                    <div className="space-y-2">
                        <Label className="text-white/70">{t('labels.electricityBill')} <span className="text-white/40 italic">(Optional)</span></Label>
                        <div className="relative h-32 rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center overflow-hidden hover:border-primary/50 transition-all cursor-pointer">
                            <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileSelect(e, 'electricityBill')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                            {files['electricityBill'] ? (
                                <div className="flex flex-col items-center p-4">
                                    <CheckCircle className="text-green-500 w-8 h-8 mb-2" />
                                    <p className="text-[10px] text-white/70 font-bold">{(files['electricityBill'] as File).name}</p>
                                </div>
                            ) : (
                                <div className="text-center p-4">
                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary mx-auto mb-2"><Zap size={16} /></div>
                                    <p className="text-[10px] text-white/40 font-bold uppercase">Upload Bill Copy</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default StepAdditionalDocs;
