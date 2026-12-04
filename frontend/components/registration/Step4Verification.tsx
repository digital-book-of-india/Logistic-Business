
import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Loader2, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData, Language } from "./types";

interface Step4VerificationProps {
    formData: RegistrationFormData;
    setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
    language: Language;
    t: (key: string) => any;
    digilockerVerified: boolean;
    digilockerLoading: boolean;
    handleDigilockerVerify: () => void;
    digilockerData: any;
    setDigilockerVerified: (val: boolean) => void;
    setDigilockerData: (val: any) => void;
    removeEncryptedItem: (key: string) => void;
    gstVerified: boolean;
    gstLoading: boolean;
    handleVerifyGST: () => void;
    gstError: string | null;
    setGstError: (val: string | null) => void;
    gstBusinessName: string | null;
    setGstBusinessName: (val: string | null) => void;
    setGstVerified: (val: boolean) => void;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    files: Record<string, File | File[] | null>;
    setFiles: React.Dispatch<React.SetStateAction<Record<string, File | File[] | null>>>;
}

const Step4Verification: React.FC<Step4VerificationProps> = ({
    formData, setFormData, language, t,
    digilockerVerified, digilockerLoading, handleDigilockerVerify, digilockerData,
    setDigilockerVerified, setDigilockerData, removeEncryptedItem,
    gstVerified, gstLoading, handleVerifyGST, gstError, setGstError, gstBusinessName, setGstBusinessName, setGstVerified, handleInputChange,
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
                <ShieldCheck className="text-primary w-8 h-8" />
                <h2 className="text-2xl font-bold text-white pr-24 sm:pr-0">{t('stepTitles.verification')}</h2>
            </div>
            
            <div className="space-y-8">
                {/* Aadhaar Section */}
                <div className="space-y-4">
                    <div className="space-y-4">
                        {!digilockerVerified && (
                            <div className="flex flex-col items-center bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
                                <div className="text-center space-y-2">
                                    <h3 className="text-xl font-bold text-white tracking-wide">Aadhaar Card Verification <span className="text-white/40 italic text-sm font-normal">(Optional)</span></h3>
                                    <p className="text-sm text-white/60">Verify your identity securely via DigiLocker</p>
                                </div>
                                <button type="button" onClick={handleDigilockerVerify} disabled={digilockerLoading} className="h-14 w-full sm:w-64 rounded-xl bg-primary text-white hover:bg-primary/90 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
                                    {digilockerLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Verify with DigiLocker</>}
                                </button>
                            </div>
                        )}

                        {digilockerVerified && (
                            <div className="flex items-center justify-between bg-green-500/10 border border-green-500/20 p-3 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-500"><ShieldCheck size={24} /></div>
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-widest text-green-500">Identity Verified</p>
                                        <p className="text-sm font-mono text-white/70">XXXX XXXX {digilockerData?.aadhaarNumber || 'XXXX'}</p>
                                    </div>
                                </div>
                                <button type="button" onClick={() => { setDigilockerVerified(false); setDigilockerData(null); setFormData(prev => ({ ...prev, aadhaarNumber: "", aadhaarVerified: false })); removeEncryptedItem('temp_digiVerified'); removeEncryptedItem('temp_digiData'); removeEncryptedItem('temp_aadhaar'); }} className="text-[10px] uppercase font-bold text-white/20 hover:text-red-400">Change</button>
                            </div>
                        )}

                        {digilockerVerified && (
                            <div className="grid grid-cols-2 gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Verified Name</p>
                                    <p className="text-sm font-bold text-white">{formData.aadhaarName || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Date of Birth</p>
                                    <p className="text-sm font-bold text-white">{formData.dob || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Gender</p>
                                    <p className="text-sm font-bold text-white capitalize">{formData.gender || 'N/A'}</p>
                                </div>
                            </div>
                        )}

                        {/* Aadhaar Photo Uploads - Always Show */}
                        <div className="space-y-3 pt-2">
                            <Label className="text-xs font-bold uppercase tracking-widest text-white/40">Aadhaar Card Photos <span className="text-white/40 italic text-xs">(Optional - Upload or use DigiLocker)</span></Label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-white/40">Front</Label>
                                    <div className="relative h-32 rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center overflow-hidden hover:border-primary/50 transition-all cursor-pointer">
                                        <input type="file" accept="image/*" onChange={(e) => handleFileSelect(e, 'aadhaarCard')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                        {files['aadhaarCard'] ? (
                                            <img src={URL.createObjectURL(files['aadhaarCard'] as File)} className="w-full h-full object-cover" alt="Front" />
                                        ) : (
                                            <div className="text-center p-4">
                                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary mx-auto mb-2"><ShieldCheck size={16} /></div>
                                                <p className="text-[10px] text-white/40 font-bold uppercase">Upload</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-white/40">Back</Label>
                                    <div className="relative h-32 rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center overflow-hidden hover:border-primary/50 transition-all cursor-pointer">
                                        <input type="file" accept="image/*" onChange={(e) => handleFileSelect(e, 'aadhaarBack')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                        {files['aadhaarBack'] ? (
                                            <img src={URL.createObjectURL(files['aadhaarBack'] as File)} className="w-full h-full object-cover" alt="Back" />
                                        ) : (
                                            <div className="text-center p-4">
                                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary mx-auto mb-2"><ShieldCheck size={16} /></div>
                                                <p className="text-[10px] text-white/40 font-bold uppercase">Upload</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* GST Section */}
                <div className="space-y-4 pt-6 border-t border-white/10">
                    <div className="grid gap-2">
                        <Label className="text-white/70">GST Number <span className="text-white/40 italic">(Optional – Owner Proof)</span></Label>
                        <div className="flex gap-2 items-center">
                            <Input name="gstNumber" placeholder="e.g. 27AAACR5055K1Z7" value={formData.gstNumber || ""} onChange={(e) => { handleInputChange(e); setGstVerified(false); setGstError(null); setGstBusinessName(null); setFormData(prev => ({ ...prev, gstVerified: false })); }} className={`bg-white/5 border-white/10 text-white flex-1 ${gstVerified ? 'border-green-500/60' : ''}`} />
                            {!gstVerified ? (
                                <button type="button" onClick={handleVerifyGST} disabled={gstLoading} className="px-4 py-2 rounded-lg text-sm font-semibold bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 disabled:opacity-50 whitespace-nowrap">
                                    {gstLoading ? <Loader2 className="animate-spin h-4 w-4" /> : 'Verify GST'}
                                </button>
                            ) : (
                                <div className="px-4 py-2 rounded-lg text-sm font-bold bg-green-500/20 text-green-500 border border-green-500/20 flex items-center gap-1.5 whitespace-nowrap"><CheckCircle className="w-4 h-4" /> Verified</div>
                            )}
                        </div>
                        {gstVerified && gstBusinessName && (
                            <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/10 text-green-400 text-sm mt-2">
                                <span className="bg-green-500/10 px-2 py-0.5 rounded-full text-[10px] uppercase font-bold mr-2">GST Verified</span>
                                <span className="text-white/80">{gstBusinessName}</span>
                            </div>
                        )}
                        {gstError && <p className="text-red-400 text-sm mt-1">{gstError}</p>}
                    </div>

                    <div className="space-y-2 mt-4">
                        <Label className="text-xs font-bold uppercase tracking-widest text-white/40">Upload GST Certificate / Registration Proof</Label>
                        <div className="relative h-32 rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center overflow-hidden hover:border-primary/50 transition-all cursor-pointer">
                            <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileSelect(e, 'gstProof')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                            {files['gstProof'] ? (
                                <div className="flex flex-col items-center p-4">
                                    <CheckCircle className="text-green-500 w-8 h-8 mb-2" />
                                    <p className="text-[10px] text-white/70 font-bold">{(files['gstProof'] as File).name}</p>
                                </div>
                            ) : (
                                <div className="text-center p-4">
                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary mx-auto mb-2"><CheckCircle size={16} /></div>
                                    <p className="text-[10px] text-white/40 font-bold uppercase">Upload GST Document</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default Step4Verification;
