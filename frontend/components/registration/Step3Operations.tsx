
import React from "react";
import { motion } from "framer-motion";
import { CheckCircle, Clock, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RegistrationFormData, Language } from "./types";

interface Step3OperationsProps {
    formData: RegistrationFormData;
    setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
    language: Language;
    handleToggleDay: (day: string) => void;
    handleSlotChange: (day: string, idx: number, field: 'open' | 'close', val: string) => void;
    addSlot: (day: string) => void;
    removeSlot: (day: string, idx: number) => void;
    copyToAllHours: (day: string) => void;
}

const Step3Operations: React.FC<Step3OperationsProps> = ({
    formData, language, handleToggleDay, handleSlotChange, addSlot, removeSlot, copyToAllHours
}) => {
    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
                <Clock className="text-primary w-8 h-8" />
                <h2 className="text-2xl font-bold text-white pr-24 sm:pr-0">Operations & Status</h2>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide pb-10">
                {Object.entries(formData.businessHours).map(([day, data]) => (
                    <div key={day} className={`p-4 rounded-xl border transition-all ${data.isOpen ? 'bg-white/5 border-white/10' : 'bg-black/20 border-white/5 opacity-40'}`}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`w-1.5 h-1.5 rounded-full ${data.isOpen ? 'bg-primary animate-pulse' : 'bg-white/10'}`} />
                                <Label className={`text-sm font-bold capitalize ${data.isOpen ? 'text-white' : 'text-white/40'}`}>{day}</Label>
                            </div>
                            <div className="flex items-center gap-4">
                                {data.isOpen && (
                                    <button type="button" onClick={() => copyToAllHours(day)} className="text-[10px] uppercase tracking-widest font-bold text-primary/60 hover:text-primary transition-colors flex items-center gap-1">
                                        <Plus size={10} /> Copy to all
                                    </button>
                                )}
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-bold uppercase tracking-tight text-white/20">
                                        {data.isOpen ? (language === 'hi' ? 'खुला है' : 'Open') : (language === 'hi' ? 'बंद है' : 'Closed')}
                                    </span>
                                    <Switch checked={data.isOpen} onCheckedChange={() => handleToggleDay(day)} className="scale-75 data-[state=checked]:bg-primary" />
                                </div>
                            </div>
                        </div>

                        {data.isOpen && (
                            <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
                                {data.slots.map((slot, idx) => (
                                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-2">
                                        <div className="flex-1 grid grid-cols-2 gap-2">
                                            <Input type="time" value={slot.open} onChange={(e) => handleSlotChange(day, idx, 'open', e.target.value)} className="bg-slate-900/80 border-white/10 text-white h-10 text-sm focus:ring-primary/50" style={{ colorScheme: 'dark' }} />
                                            <Input type="time" value={slot.close} onChange={(e) => handleSlotChange(day, idx, 'close', e.target.value)} className="bg-slate-900/80 border-white/10 text-white h-10 text-sm focus:ring-primary/50" style={{ colorScheme: 'dark' }} />
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button type="button" className="h-10 px-3 rounded-lg bg-primary border border-primary/50 text-white shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2 font-bold text-xs" title="Set Time">
                                                <CheckCircle className="w-4 h-4" /> Set
                                            </button>
                                            {data.slots.length > 1 && (
                                                <button type="button" onClick={() => removeSlot(day, idx)} className="h-10 px-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all flex items-center justify-center">
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addSlot(day)} className="text-[10px] text-primary/70 hover:text-primary font-bold uppercase tracking-widest flex items-center gap-1 mt-1 px-1">
                                    <Plus size={12} /> Add Shift
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

export default Step3Operations;
