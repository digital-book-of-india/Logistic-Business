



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
  handleSlotChange: (day: string, idx: number, field: "open" | "close", val: string) => void;
  addSlot: (day: string) => void;
  removeSlot: (day: string, idx: number) => void;
  copyToAllHours: (day: string) => void;
}

const Step3Operations: React.FC<Step3OperationsProps> = ({
  formData,
  language,
  handleToggleDay,
  handleSlotChange,
  addSlot,
  removeSlot,
  copyToAllHours,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 shadow-xs">
          <Clock className="text-blue-600 w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pr-24 sm:pr-0">
          {language === "hi" ? "कार्य के घंटे और स्थिति" : "Operations & Status"}
        </h2>
      </div>

      {/* Days List */}
      <div className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-2 pb-10">
        {Object.entries(formData.businessHours).map(([day, data]) => {
          const isOpen = Boolean(data.isOpen);

          return (
            <div
              key={day}
              className={`p-4 sm:p-5 rounded-2xl border-2 transition-all ${
                isOpen
                  ? "bg-white border-blue-200 shadow-sm"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                {/* Day Label with Active Indicator */}
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      isOpen
                        ? "bg-green-500 animate-pulse ring-4 ring-green-100"
                        : "bg-slate-300"
                    }`}
                  />
                  <Label
                    className={`text-base font-black capitalize select-none cursor-pointer ${
                      isOpen ? "text-slate-900" : "text-slate-600"
                    }`}
                    onClick={() => handleToggleDay(day)}
                  >
                    {day}
                  </Label>
                </div>

                {/* Controls (Copy to all, Status Text, Switch) */}
                <div className="flex items-center gap-3 sm:gap-4">
                  {isOpen && (
                    <button
                      type="button"
                      onClick={() => copyToAllHours(day)}
                      className="text-xs uppercase tracking-wider font-black text-blue-700 hover:text-blue-900 hover:bg-blue-50 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} className="stroke-[3]" />
                      <span className="hidden sm:inline">
                        {language === "hi" ? "सभी में कॉपी करें" : "Copy to all"}
                      </span>
                    </button>
                  )}

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        isOpen
                          ? "bg-green-50 text-green-700 border border-green-200"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {isOpen
                        ? language === "hi"
                          ? "खुला है"
                          : "Open"
                        : language === "hi"
                        ? "बंद है"
                        : "Closed"}
                    </span>
                    <Switch
                      checked={isOpen}
                      onCheckedChange={() => handleToggleDay(day)}
                      className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-300 border-2 border-transparent cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Time Slots Section When Open */}
              {isOpen && (
                <div className="mt-4 pt-4 border-t-2 border-slate-100 space-y-3">
                  {data.slots.map((slot, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center gap-2.5"
                    >
                      <div className="flex-1 grid grid-cols-2 gap-2.5">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                            {language === "hi" ? "खुलने का समय" : "Open Time"}
                          </span>
                          <Input
                            type="time"
                            value={slot.open}
                            onChange={(e) =>
                              handleSlotChange(day, idx, "open", e.target.value)
                            }
                            className="!bg-white border-2 border-slate-300 !text-slate-900 font-black h-12 text-sm sm:text-base rounded-xl focus-visible:!border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-100 shadow-xs"
                            style={{ colorScheme: "light" }}
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                            {language === "hi" ? "बंद होने का समय" : "Close Time"}
                          </span>
                          <Input
                            type="time"
                            value={slot.close}
                            onChange={(e) =>
                              handleSlotChange(day, idx, "close", e.target.value)
                            }
                            className="!bg-white border-2 border-slate-300 !text-slate-900 font-black h-12 text-sm sm:text-base rounded-xl focus-visible:!border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-100 shadow-xs"
                            style={{ colorScheme: "light" }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 sm:pt-4">
                        <button
                          type="button"
                          className="h-12 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 font-black text-xs uppercase tracking-wider cursor-pointer"
                          title="Set Time"
                        >
                          <CheckCircle className="w-4 h-4 stroke-[2.5]" />
                          <span>{language === "hi" ? "सेट" : "Set"}</span>
                        </button>

                        {data.slots.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSlot(day, idx)}
                            className="h-12 w-12 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                            title="Remove Shift"
                          >
                            <X size={18} className="stroke-[2.5]" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addSlot(day)}
                    className="text-xs text-blue-700 hover:text-blue-900 font-black uppercase tracking-wider flex items-center gap-1.5 mt-2 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer w-fit"
                  >
                    <Plus size={14} className="stroke-[3]" />
                    {language === "hi" ? "अतिरिक्त शिफ्ट जोड़ें" : "Add Shift"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default Step3Operations;