
import React from "react";
import { motion } from "framer-motion";
import { MapPin, Map, Loader2, Mic, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RegistrationFormData, Language } from "./types";

interface Step2LocationProps {
    formData: RegistrationFormData;
    setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
    fieldErrors: Record<string, string | null>;
    language: Language;
    t: (key: string) => any;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    handleKeyUp: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    handleBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    toggleVoiceInput: (fieldName: string) => void;
    isListening: boolean;
    listeningField: string | null;
    isLocating: boolean;
    handleLocateMe: () => void;
    isPhoneVerified: boolean;
    phoneOtpLoading: boolean;
    phoneOtp: string;
    setPhoneOtp: (val: string) => void;
    showPhoneOTPField: boolean;
    handleSendPhoneOTP: () => void;
    handleVerifyPhoneOTP: () => void;
    primaryResendTimer: number;
    isSecondaryPhoneVerified: boolean;
    secondaryPhoneOtpLoading: boolean;
    secondaryPhoneOtp: string;
    setSecondaryPhoneOtp: (val: string) => void;
    showSecondaryPhoneOTPField: boolean;
    handleSendSecondaryPhoneOTP: () => void;
    handleVerifySecondaryPhoneOTP: () => void;
    secondaryResendTimer: number;
    isEmailVerified: boolean;
    otpLoading: boolean;
    otp: string;
    setOtp: (val: string) => void;
    showOTPField: boolean;
    handleSendOTP: () => void;
    handleVerifyOTP: () => void;
    formatTimer: (seconds: number) => string;
    showPassword: boolean;
    setShowPassword: (val: boolean) => void;
    showConfirmPassword: boolean;
    setShowConfirmPassword: (val: boolean) => void;
    isUpdateMode: boolean;
    hidePasswords?: boolean;
}

const Step2Location: React.FC<Step2LocationProps> = ({
    formData, setFormData, fieldErrors, language, t,
    handleInputChange, handleKeyUp, handleBlur, toggleVoiceInput,
    isListening, listeningField, isLocating, handleLocateMe,
    isPhoneVerified, phoneOtpLoading, phoneOtp, setPhoneOtp,
    showPhoneOTPField, handleSendPhoneOTP, handleVerifyPhoneOTP, primaryResendTimer,
    isSecondaryPhoneVerified, secondaryPhoneOtpLoading, secondaryPhoneOtp, setSecondaryPhoneOtp,
    showSecondaryPhoneOTPField, handleSendSecondaryPhoneOTP, handleVerifySecondaryPhoneOTP, secondaryResendTimer,
    isEmailVerified, otpLoading, otp, setOtp, showOTPField, handleSendOTP, handleVerifyOTP,
    formatTimer, showPassword, setShowPassword, showConfirmPassword, setShowConfirmPassword, isUpdateMode, hidePasswords
}) => {
    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-8">
                <MapPin className="text-primary w-8 h-8" />
                <h2 className="text-2xl font-bold text-white pr-24 sm:pr-0">{t('stepTitles.contact')}</h2>
            </div>
            
            <div className="space-y-4">
                {/* GPS Location */}
                <div className="grid gap-2">
                    <Label className="text-white/70">{t('labels.gpsCoordinates')} <span className="text-red-500">*</span></Label>
                    <div className="flex gap-2">
                        <Input value={formData.gpsCoordinates.address} readOnly placeholder={t('placeholders.locateHelp')} className="bg-white/5 border-white/10 text-white flex-1" />
                        <Button type="button" size="sm" onClick={handleLocateMe} disabled={isLocating} className="shrink-0 gap-2 font-bold border-none transition-all duration-300 rounded-xl px-5 h-10 shadow-lg bg-primary text-white hover:bg-primary/90 shadow-primary/20">
                            {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Map className="w-4 h-4" />}
                            {isLocating ? t('locating') : t('locateMe')}
                        </Button>
                    </div>
                    {fieldErrors.gpsCoordinates && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.gpsCoordinates}</p>}
                </div>

                {/* Country, State & City */}
                <div className="grid gap-2">
                    <Label className="text-white/70">Country / Region <span className="text-red-500">*</span></Label>
                    <Input value="India" readOnly className="bg-white/5 border-white/10 text-white cursor-not-allowed" />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label className="text-white/70">{t('labels.state')} <span className="text-red-500">*</span></Label>
                        <div className="relative group/mic">
                            <Input name="state" value={formData.state} onChange={handleInputChange} onKeyUp={handleKeyUp} onBlur={handleBlur} className="bg-slate-900/60 border-white/10 text-white focus-visible:ring-primary/50 pr-10" required />
                            <button type="button" onClick={() => toggleVoiceInput('state')} className={`hidden absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${isListening && listeningField === 'state' ? 'text-primary animate-pulse' : 'text-white/20 hover:text-primary'}`}><Mic size={16} /></button>
                        </div>
                        {fieldErrors.state && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.state}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label className="text-white/70">{t('labels.city')} <span className="text-red-500">*</span></Label>
                        <div className="relative group/mic">
                            <Input name="city" value={formData.city} onChange={handleInputChange} onKeyUp={handleKeyUp} onBlur={handleBlur} className="bg-slate-900/60 border-white/10 text-white focus-visible:ring-primary/50 pr-10" required />
                            <button type="button" onClick={() => toggleVoiceInput('city')} className={`hidden absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${isListening && listeningField === 'city' ? 'text-primary animate-pulse' : 'text-white/20 hover:text-primary'}`}><Mic size={16} /></button>
                        </div>
                        {fieldErrors.city && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.city}</p>}
                    </div>
                </div>

                {/* Pincode & Landmark */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label className="text-white/70">{t('labels.pincode')} <span className="text-red-500">*</span></Label>
                        <Input name="pincode" value={formData.pincode} onChange={handleInputChange} maxLength={6} className="bg-slate-900/60 border-white/10 text-white focus-visible:ring-primary/50" required />
                        {fieldErrors.pincode && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.pincode}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label className="text-white/70">{t('labels.landmark')}</Label>
                        <div className="relative group/mic">
                            <Input name="landmark" value={formData.landmark} onChange={handleInputChange} onKeyUp={handleKeyUp} onBlur={handleBlur} className="bg-slate-900/60 border-white/10 text-white focus-visible:ring-primary/50 pr-10" />
                            <button type="button" onClick={() => toggleVoiceInput('landmark')} className={`hidden absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${isListening && listeningField === 'landmark' ? 'text-primary animate-pulse' : 'text-white/20 hover:text-primary'}`}><Mic size={16} /></button>
                        </div>
                    </div>
                </div>

                {/* Full Address */}
                <div className="grid gap-2">
                    <Label className="text-white/70">{t('labels.fullAddress')} <span className="text-red-500">*</span></Label>
                    <div className="relative group/mic">
                        <Textarea name="fullAddress" value={formData.fullAddress} onChange={handleInputChange} onKeyUp={handleKeyUp} onBlur={handleBlur} className="bg-slate-900/60 border-white/10 text-white focus-visible:ring-primary/50 min-h-[80px] pr-10" required />
                        <button type="button" onClick={() => toggleVoiceInput('fullAddress')} className={`hidden absolute right-3 top-4 transition-colors ${isListening && listeningField === 'fullAddress' ? 'text-primary animate-pulse' : 'text-white/20 hover:text-primary'}`}><Mic size={18} /></button>
                    </div>
                    {fieldErrors.fullAddress && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.fullAddress}</p>}
                </div>

                {/* Office Address */}
                <div className="grid gap-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <Label className="text-white/70">
                            {t('labels.officeAddress')} <span className="text-red-500">*</span>
                            <span className="block text-[10px] text-primary/70 mt-1 italic">Note: Registered office address must match your GST certificate exactly</span>
                        </Label>
                        <label className="flex items-center gap-2 cursor-pointer group">
                            <input type="checkbox" checked={formData.fullAddress.length > 0 && formData.registeredOfficeAddress === formData.fullAddress} onChange={(e) => {
                                if (e.target.checked) setFormData(prev => ({ ...prev, registeredOfficeAddress: prev.fullAddress }));
                                else setFormData(prev => ({ ...prev, registeredOfficeAddress: "" }));
                            }} className="w-4 h-4 rounded border-white/20 bg-transparent text-primary focus:ring-primary focus:ring-offset-slate-900" />
                            <span className="text-xs text-white/60 group-hover:text-white transition-colors">Same as full address</span>
                        </label>
                    </div>
                    <div className="relative group/mic">
                        <Textarea name="registeredOfficeAddress" value={formData.registeredOfficeAddress} onChange={handleInputChange} onKeyUp={handleKeyUp} onBlur={handleBlur} className="bg-slate-900/60 border-white/10 text-white focus-visible:ring-primary/50 min-h-[80px] pr-10" required />
                        <button type="button" onClick={() => toggleVoiceInput('registeredOfficeAddress')} className={`hidden absolute right-3 top-4 transition-colors ${isListening && listeningField === 'registeredOfficeAddress' ? 'text-primary animate-pulse' : 'text-white/20 hover:text-primary'}`}><Mic size={18} /></button>
                    </div>
                    {fieldErrors.registeredOfficeAddress && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.registeredOfficeAddress}</p>}
                </div>

                {/* Contact Verification */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label className="text-white/70">{t('labels.primaryContact')} <span className="text-red-500">*</span></Label>
                        <div className="flex gap-3 items-center">
                            <div className="flex-1 flex bg-white/5 border border-white/10 rounded-2xl overflow-hidden focus-within:border-primary/50 transition-all h-14">
                                <div className="flex items-center px-4 bg-white/5 border-r border-white/10 shrink-0">
                                    <span className="text-primary font-black text-xs tracking-widest">+91</span>
                                </div>
                                <input 
                                    name="primaryContactNumber" 
                                    value={formData.primaryContactNumber} 
                                    onChange={handleInputChange} 
                                    className="bg-transparent border-none text-white flex-1 px-4 outline-none font-bold tracking-widest text-sm" 
                                    placeholder="9876543210" 
                                    required 
                                    disabled={isPhoneVerified} 
                                />
                            </div>
                            {!isPhoneVerified && (
                                <Button type="button" onClick={handleSendPhoneOTP} disabled={phoneOtpLoading || !formData.primaryContactNumber || primaryResendTimer > 0} className="shrink-0 h-14 px-6 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 hover:opacity-90 transition-all">
                                    {phoneOtpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (primaryResendTimer > 0 ? formatTimer(primaryResendTimer) : t('sendOtp'))}
                                </Button>
                            )}
                            {isPhoneVerified && <div className="flex items-center gap-2 text-green-400 bg-green-400/10 px-4 rounded-2xl border border-green-400/20 text-[10px] font-black uppercase tracking-[0.2em] h-14 shrink-0"><CheckCircle2 size={14} /> {t('verified')}</div>}
                        </div>
                        {fieldErrors.primaryContactNumber && !showPhoneOTPField && <p className="text-red-400 text-[10px] mt-1 ml-1 font-medium italic">{fieldErrors.primaryContactNumber}</p>}
                    </div>

                    {showPhoneOTPField && !isPhoneVerified && (
                        <div className="space-y-4 pt-2">
                            <Label className="text-white/70 text-center block text-[10px] uppercase tracking-widest">{t('enterOtp')}</Label>
                            <div className="flex justify-center gap-2">
                                {[0, 1, 2, 3, 4, 5].map((index) => (
                                    <input key={index} id={`phone-otp-input-${index}`} type="text" maxLength={1} value={phoneOtp[index] || ""} onChange={(e) => { const value = e.target.value; if (!/^\d*$/.test(value)) return; const newOtp = phoneOtp.split(""); newOtp[index] = value.substring(value.length - 1); setPhoneOtp(newOtp.join("")); if (value && index < 5) document.getElementById(`phone-otp-input-${index + 1}`)?.focus(); }} className="w-10 h-12 bg-slate-900/60 border border-white/10 rounded-xl text-center text-xl font-bold text-primary outline-none focus:ring-1 focus:ring-primary" />
                                ))}
                            </div>
                            <Button type="button" onClick={handleVerifyPhoneOTP} disabled={phoneOtpLoading || phoneOtp.length !== 6} className="w-full h-10 bg-primary text-white rounded-xl uppercase font-bold text-xs">Verify Code</Button>
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label className="text-white/70">{t('labels.secondaryContact')} <span className="text-white/40 italic text-xs">(Optional)</span></Label>
                        <div className="flex gap-3 items-center">
                            <div className="flex-1 flex bg-white/5 border border-white/10 rounded-2xl overflow-hidden focus-within:border-primary/50 transition-all h-14">
                                <div className="flex items-center px-4 bg-white/5 border-r border-white/10 shrink-0">
                                    <span className="text-primary font-black text-xs tracking-widest">+91</span>
                                </div>
                                <input 
                                    name="secondaryContactNumber" 
                                    value={formData.secondaryContactNumber} 
                                    onChange={handleInputChange} 
                                    className="bg-transparent border-none text-white flex-1 px-4 outline-none font-bold tracking-widest text-sm" 
                                    placeholder="9876543210" 
                                    disabled={isSecondaryPhoneVerified} 
                                />
                            </div>
                            {formData.secondaryContactNumber && !isSecondaryPhoneVerified && (
                                <Button type="button" onClick={handleSendSecondaryPhoneOTP} disabled={secondaryPhoneOtpLoading || secondaryResendTimer > 0} className="shrink-0 h-14 px-6 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 hover:opacity-90 transition-all">
                                    {secondaryPhoneOtpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (secondaryResendTimer > 0 ? formatTimer(secondaryResendTimer) : t('sendOtp'))}
                                </Button>
                            )}
                            {formData.secondaryContactNumber && isSecondaryPhoneVerified && <div className="flex items-center gap-2 text-green-400 bg-green-400/10 px-4 rounded-2xl border border-green-400/20 text-[10px] font-black uppercase tracking-[0.2em] h-14 shrink-0"><CheckCircle2 size={14} /> {t('verified')}</div>}
                        </div>
                        {fieldErrors.secondaryContactNumber && !showSecondaryPhoneOTPField && <p className="text-red-400 text-[10px] mt-1 ml-1 font-medium italic">{fieldErrors.secondaryContactNumber}</p>}
                    </div>

                    {showSecondaryPhoneOTPField && !isSecondaryPhoneVerified && (
                        <div className="space-y-4 pt-2">
                            <Label className="text-white/70 text-center block text-[10px] uppercase tracking-widest">{t('enterOtp')}</Label>
                            <div className="flex justify-center gap-2">
                                {[0, 1, 2, 3, 4, 5].map((index) => (
                                    <input key={index} id={`secondary-phone-otp-input-${index}`} type="text" maxLength={1} value={secondaryPhoneOtp[index] || ""} onChange={(e) => { const value = e.target.value; if (!/^\d*$/.test(value)) return; const newOtp = secondaryPhoneOtp.split(""); newOtp[index] = value.substring(value.length - 1); setSecondaryPhoneOtp(newOtp.join("")); if (value && index < 5) document.getElementById(`secondary-phone-otp-input-${index + 1}`)?.focus(); }} className="w-10 h-12 bg-slate-900/60 border border-white/10 rounded-xl text-center text-xl font-bold text-primary outline-none focus:ring-1 focus:ring-primary" />
                                ))}
                            </div>
                            <Button type="button" onClick={handleVerifySecondaryPhoneOTP} disabled={secondaryPhoneOtpLoading || secondaryPhoneOtp.length !== 6} className="w-full h-10 bg-primary text-white rounded-xl uppercase font-bold text-xs">Verify Secondary Code</Button>
                        </div>
                    )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    {/* WhatsApp */}
                    <div className="grid gap-2">
                        <div className="flex items-center justify-between">
                            <Label className="text-white/70">WhatsApp Number <span className="text-red-500">*</span></Label>
                            <button type="button" onClick={() => setFormData(prev => ({ ...prev, officialWhatsAppNumber: prev.primaryContactNumber }))} className="text-[10px] text-primary hover:text-primary/80 uppercase font-bold tracking-wider">Same as Contact No</button>
                        </div>
                        <div className="flex bg-white/5 border border-white/10 rounded-2xl overflow-hidden focus-within:border-primary/50 transition-all h-14">
                            <div className="flex items-center px-4 bg-white/5 border-r border-white/10 shrink-0">
                                <span className="text-primary font-black text-xs tracking-widest">+91</span>
                            </div>
                            <input 
                                name="officialWhatsAppNumber" 
                                value={formData.officialWhatsAppNumber} 
                                onChange={handleInputChange} 
                                className="bg-transparent border-none text-white flex-1 px-4 outline-none font-bold tracking-widest text-sm" 
                                placeholder="9876543210" 
                                required 
                            />
                        </div>
                        {fieldErrors.officialWhatsAppNumber && <p className="text-red-400 text-[10px] mt-1 ml-1 font-medium italic">{fieldErrors.officialWhatsAppNumber}</p>}
                    </div>

                    {/* Website */}
                    <div className="grid gap-2">
                        <Label className="text-white/70">{t('labels.website')} <span className="text-white/40 italic text-xs">(Optional)</span></Label>
                        <Input name="website" placeholder={t('placeholders.websiteHelp')} value={formData.website} onChange={handleInputChange} className="bg-slate-900/60 border-white/10 text-white focus-visible:ring-primary/50 h-14 rounded-xl" />
                    </div>
                </div>

                <div className="grid gap-2">
                    <Label className="text-white/70">{t('labels.emailAddress')} <span className="text-red-500">*</span></Label>
                    <div className="flex gap-3 items-center">
                        <Input name="officialEmailAddress" value={formData.officialEmailAddress} onChange={handleInputChange} className="bg-white/5 border-white/10 text-white flex-1 h-14 rounded-2xl focus-visible:ring-primary/50" placeholder="Enter your business email" required disabled={isEmailVerified} />
                        {!isEmailVerified && (
                            <Button type="button" onClick={handleSendOTP} disabled={otpLoading || !formData.officialEmailAddress} className="shrink-0 h-14 px-6 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 hover:opacity-90 transition-all">
                                {otpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t('sendOtp')}
                            </Button>
                        )}
                        {isEmailVerified && <div className="flex items-center gap-2 text-green-400 bg-green-400/10 px-4 rounded-2xl border border-green-400/20 text-[10px] font-black uppercase tracking-[0.2em] h-14 shrink-0"><CheckCircle2 size={14} /> {t('verified')}</div>}
                    </div>
                    {fieldErrors.officialEmailAddress && <p className="text-red-400 text-[10px] mt-1 ml-1 font-medium italic">{fieldErrors.officialEmailAddress}</p>}
                    {showOTPField && !isEmailVerified && (
                        <div className="space-y-4 pt-2">
                            <div className="flex justify-center gap-2">
                                {[0, 1, 2, 3, 4, 5].map((index) => (
                                    <input key={index} id={`otp-input-${index}`} type="text" maxLength={1} value={otp[index] || ""} onChange={(e) => { const value = e.target.value; if (!/^\d*$/.test(value)) return; const newOtp = otp.split(""); newOtp[index] = value.substring(value.length - 1); setOtp(newOtp.join("")); if (value && index < 5) document.getElementById(`otp-input-${index + 1}`)?.focus(); }} className="w-10 h-12 bg-slate-900/60 border border-white/10 rounded-xl text-center text-xl font-bold text-primary outline-none focus:ring-1 focus:ring-primary" />
                                ))}
                            </div>
                            <Button type="button" onClick={handleVerifyOTP} disabled={otpLoading || otp.length !== 6} className="w-full h-10 bg-primary text-white rounded-xl uppercase font-bold text-xs">Verify Email</Button>
                        </div>
                    )}
                </div>

                {/* Password Fields */}
                {!hidePasswords && (
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label className="text-white/70">{t('labels.password')} <span className="text-red-500">*</span></Label>
                            <div className="relative group">
                                <Input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleInputChange} className="bg-slate-900/60 border-white/10 text-white pr-11" required={!isUpdateMode} />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                            </div>
                            {fieldErrors.password && <p className="text-red-400 text-[10px] mt-1 ml-1 font-medium italic">{fieldErrors.password}</p>}
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-white/70">{t('labels.confirmPassword')} <span className="text-red-500">*</span></Label>
                            <div className="relative group">
                                <Input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} className="bg-slate-900/60 border-white/10 text-white pr-11" required={!isUpdateMode} />
                                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40">{showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                            </div>
                            {fieldErrors.confirmPassword && <p className="text-red-400 text-[10px] mt-1 ml-1 font-medium italic">{fieldErrors.confirmPassword}</p>}
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default Step2Location;
