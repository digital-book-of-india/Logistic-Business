


import React from "react";
import { motion } from "framer-motion";
import { Users, ShieldAlert } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RegistrationFormData, Language } from "./types";

interface Step6CommunityProps {
  formData: RegistrationFormData;
  setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
  language: Language;
  t: (key: string) => any;
  fieldErrors: Record<string, string | null>;
}

const Step6Community: React.FC<Step6CommunityProps> = ({
  formData,
  setFormData,
  language,
  t,
  fieldErrors,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 shadow-xs">
          <Users className="text-blue-600 w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pr-24 sm:pr-0">
          {t("stepTitles.community")}
        </h2>
      </div>

      <div className="space-y-5">
        {/* Bulk Buying Option */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white border-2 border-slate-300 hover:border-blue-500 hover:shadow-sm transition-all group shadow-xs">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0 group-hover:scale-105 transition-transform">
              <Users size={24} />
            </div>
            <div className="flex-1 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                  {t("labels.bulkBuying")}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-semibold mt-0.5">
                  {t("labels.bulkBuyingHelp")}
                </p>
              </div>
              <Checkbox
                checked={formData.joinBulkBuying}
                onCheckedChange={(val) =>
                  setFormData((prev) => ({ ...prev, joinBulkBuying: !!val }))
                }
                className="w-6 h-6 rounded-lg border-2 border-slate-400 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Fraud Alerts Option */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white border-2 border-slate-300 hover:border-red-400 hover:shadow-sm transition-all group shadow-xs">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0 group-hover:scale-105 transition-transform">
              <ShieldAlert size={24} />
            </div>
            <div className="flex-1 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                  {t("labels.fraudAlerts")}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-semibold mt-0.5">
                  {t("labels.fraudAlertsHelp")}
                </p>
              </div>
              <Checkbox
                checked={formData.joinFraudAlerts}
                onCheckedChange={(val) =>
                  setFormData((prev) => ({ ...prev, joinFraudAlerts: !!val }))
                }
                className="w-6 h-6 rounded-lg border-2 border-slate-400 data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="pt-6 border-t-2 border-slate-200">
          <div
            className={`flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl border-2 transition-all ${
              fieldErrors.acceptTerms
                ? "bg-red-50 border-red-300"
                : "bg-blue-50/60 border-blue-200"
            }`}
          >
            <Checkbox
              id="terms"
              checked={formData.acceptTerms}
              onCheckedChange={(val) =>
                setFormData((prev) => ({ ...prev, acceptTerms: !!val }))
              }
              className={`mt-1 w-5 h-5 rounded-md border-2 border-slate-400 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 cursor-pointer ${
                fieldErrors.acceptTerms ? "border-red-500" : ""
              }`}
            />
            <div className="space-y-1">
              <Label
                htmlFor="terms"
                className="text-xs sm:text-sm text-slate-800 font-bold leading-relaxed cursor-pointer select-none"
              >
                {language === "hi" ? (
                  <>
                    मैं डिजिटल बुक ऑफ इंडिया के{" "}
                    <a
                      href="/terms"
                      target="_blank"
                      className="text-blue-700 hover:text-blue-900 underline font-black"
                    >
                      नियम और शर्तें
                    </a>{" "}
                    तथा{" "}
                    <a
                      href="/privacy"
                      target="_blank"
                      className="text-blue-700 hover:text-blue-900 underline font-black"
                    >
                      गोपनीयता नीति
                    </a>{" "}
                    को स्वीकार करता हूँ।
                  </>
                ) : (
                  <>
                    I accept the{" "}
                    <a
                      href="/terms"
                      target="_blank"
                      className="text-blue-700 hover:text-blue-900 underline font-black"
                    >
                      Terms and Conditions
                    </a>{" "}
                    &{" "}
                    <a
                      href="/privacy"
                      target="_blank"
                      className="text-blue-700 hover:text-blue-900 underline font-black"
                    >
                      Privacy Policy
                    </a>{" "}
                    of Digital Book Of India.
                  </>
                )}
              </Label>
              {fieldErrors.acceptTerms && (
                <p className="text-red-600 text-xs font-black animate-pulse">
                  {fieldErrors.acceptTerms}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Step6Community;