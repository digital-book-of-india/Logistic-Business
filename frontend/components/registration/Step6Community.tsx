
import React from "react";
import { motion } from "framer-motion";
import { Users, ShieldAlert, CheckCircle2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RegistrationFormData, Language } from "./types";

interface Step6CommunityProps {
    formData: RegistrationFormData;
    setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
    language: Language;
    t: (key: string) => any;
    isUpdateMode?: boolean;
}

const Step6Community: React.FC<Step6CommunityProps> = ({
    formData, setFormData, language, t, isUpdateMode
}) => {
    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-8">
                <Users className="text-primary w-8 h-8" />
                <h2 className="text-2xl font-bold text-white pr-24 sm:pr-0">{t('stepTitles.community')}</h2>
            </div>
            
            <div className="space-y-6">
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/20 transition-all group">
                    <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform"><Users size={24} /></div>
                        <div className="flex-1 space-y-4">
                            <div className="flex items-center justify-between">
                                <div><h3 className="text-lg font-bold text-white leading-tight">{t('labels.bulkBuying')}</h3><p className="text-xs text-white/40">{t('labels.bulkBuyingHelp')}</p></div>
                                <Checkbox checked={formData.joinBulkBuying} onCheckedChange={(val) => setFormData(prev => ({ ...prev, joinBulkBuying: !!val }))} className="w-6 h-6 border-white/20 data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-red-500/20 transition-all group">
                    <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 shrink-0 group-hover:scale-110 transition-transform"><ShieldAlert size={24} /></div>
                        <div className="flex-1 space-y-4">
                            <div className="flex items-center justify-between">
                                <div><h3 className="text-lg font-bold text-white leading-tight">{t('labels.fraudAlerts')}</h3><p className="text-xs text-white/40">{t('labels.fraudAlertsHelp')}</p></div>
                                <Checkbox checked={formData.joinFraudAlerts} onCheckedChange={(val) => setFormData(prev => ({ ...prev, joinFraudAlerts: !!val }))} className="w-6 h-6 border-white/20 data-[state=checked]:bg-red-500 data-[state=checked]:border-red-500" />
                            </div>
                        </div>
                    </div>
                </div>

                {!isUpdateMode && (
                    <div className="pt-6 border-t border-white/10">
                        <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/5 border border-primary/10">
                            <Checkbox id="terms" checked={formData.acceptTerms} onCheckedChange={(val) => setFormData(prev => ({ ...prev, acceptTerms: !!val }))} className="mt-1 border-white/20 data-[state=checked]:bg-primary" />
                            <Label htmlFor="terms" className="text-xs text-white/60 leading-relaxed cursor-pointer select-none">
                                {language === 'hi' ? (
                                    <>मैं डिजिटल बुक ऑफ इंडिया के <a href="/terms" target="_blank" className="text-primary hover:underline font-bold">नियम और शर्तें</a> तथा <a href="/privacy" target="_blank" className="text-primary hover:underline font-bold">गोपनीयता नीति</a> को स्वीकार करता हूँ।</>
                                ) : (
                                    <>I accept the <a href="/terms" target="_blank" className="text-primary hover:underline font-bold">Terms and Conditions</a> & <a href="/privacy" target="_blank" className="text-primary hover:underline font-bold">Privacy Policy</a> of Digital Book Of India.</>
                                )}
                            </Label>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default Step6Community;
