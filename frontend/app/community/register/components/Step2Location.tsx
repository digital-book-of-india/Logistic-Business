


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
  setIsPhoneVerified: React.Dispatch<React.SetStateAction<boolean>>;
  phoneOtpLoading: boolean;
  phoneOtp: string;
  setPhoneOtp: (val: string) => void;
  showPhoneOTPField: boolean;
  handleSendPhoneOTP: () => void;
  handleVerifyPhoneOTP: () => void;
  primaryResendTimer: number;
  isSecondaryPhoneVerified: boolean;
  setIsSecondaryPhoneVerified: React.Dispatch<React.SetStateAction<boolean>>;
  secondaryPhoneOtpLoading: boolean;
  secondaryPhoneOtp: string;
  setSecondaryPhoneOtp: (val: string) => void;
  showSecondaryPhoneOTPField: boolean;
  handleSendSecondaryPhoneOTP: () => void;
  handleVerifySecondaryPhoneOTP: () => void;
  secondaryResendTimer: number;
  isEmailVerified: boolean;
  setIsEmailVerified: React.Dispatch<React.SetStateAction<boolean>>;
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
}

const Step2Location: React.FC<Step2LocationProps> = ({
  formData,
  setFormData,
  fieldErrors,
  t,
  handleInputChange,
  handleKeyUp,
  handleBlur,
  toggleVoiceInput,
  isListening,
  listeningField,
  isLocating,
  handleLocateMe,
  isPhoneVerified,
  phoneOtpLoading,
  phoneOtp,
  setPhoneOtp,
  showPhoneOTPField,
  handleVerifyPhoneOTP,
  isSecondaryPhoneVerified,
  setIsSecondaryPhoneVerified,
  secondaryPhoneOtpLoading,
  secondaryPhoneOtp,
  setSecondaryPhoneOtp,
  showSecondaryPhoneOTPField,
  handleSendSecondaryPhoneOTP,
  handleVerifySecondaryPhoneOTP,
  secondaryResendTimer,
  isEmailVerified,
  setIsEmailVerified,
  otpLoading,
  otp,
  setOtp,
  showOTPField,
  handleSendOTP,
  handleVerifyOTP,
  formatTimer,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  isUpdateMode,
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
          <MapPin className="text-blue-600 w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pr-24 sm:pr-0">
          {t("stepTitles.contact")}
        </h2>
      </div>

      <div className="space-y-6">
        {/* GPS Location */}
        <div className="grid gap-2">
          <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
            {t("labels.gpsCoordinates")} <span className="text-red-500">*</span>
          </Label>
          <div className="flex gap-2">
            <Input
              value={formData.gpsCoordinates.address}
              readOnly
              placeholder={t("placeholders.locateHelp")}
              className="!bg-slate-50 border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 flex-1 h-14 rounded-2xl"
            />
            <Button
              type="button"
              onClick={handleLocateMe}
              disabled={isLocating}
              className="shrink-0 gap-2 font-black uppercase tracking-wider border-none rounded-2xl px-6 h-14 shadow-md bg-blue-600 text-white hover:bg-blue-700 active:scale-95 transition-all text-xs"
            >
              {isLocating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Map className="w-5 h-5" />
              )}
              {isLocating ? t("locating") : t("locateMe")}
            </Button>
          </div>
          {fieldErrors.gpsCoordinates && (
            <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
              {fieldErrors.gpsCoordinates}
            </p>
          )}
        </div>

        {/* Country, State & City */}
        <div className="grid gap-2">
          <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
            Country / Region <span className="text-red-500">*</span>
          </Label>
          <Input
            value="India"
            readOnly
            className="!bg-slate-100 border-2 border-slate-300 !text-slate-900 font-bold cursor-not-allowed h-14 rounded-2xl"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t("labels.state")} <span className="text-red-500">*</span>
            </Label>
            <div className="relative group/mic">
              <Input
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                onKeyUp={handleKeyUp}
                onBlur={handleBlur}
                className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 shadow-xs focus-visible:!border-blue-600 pr-12 h-14 rounded-2xl text-sm sm:text-base"
                required
              />
              <button
                type="button"
                onClick={() => toggleVoiceInput("state")}
                className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${
                  isListening && listeningField === "state"
                    ? "text-blue-600 bg-blue-50 animate-pulse"
                    : "text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                }`}
              >
                <Mic size={20} />
              </button>
            </div>
            {fieldErrors.state && (
              <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
                {fieldErrors.state}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t("labels.city")} <span className="text-red-500">*</span>
            </Label>
            <div className="relative group/mic">
              <Input
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                onKeyUp={handleKeyUp}
                onBlur={handleBlur}
                className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 shadow-xs focus-visible:!border-blue-600 pr-12 h-14 rounded-2xl text-sm sm:text-base"
                required
              />
              <button
                type="button"
                onClick={() => toggleVoiceInput("city")}
                className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${
                  isListening && listeningField === "city"
                    ? "text-blue-600 bg-blue-50 animate-pulse"
                    : "text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                }`}
              >
                <Mic size={20} />
              </button>
            </div>
            {fieldErrors.city && (
              <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
                {fieldErrors.city}
              </p>
            )}
          </div>
        </div>

        {/* Pincode & Landmark */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t("labels.pincode")} <span className="text-red-500">*</span>
            </Label>
            <Input
              name="pincode"
              value={formData.pincode}
              onChange={handleInputChange}
              maxLength={6}
              className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 shadow-xs focus-visible:!border-blue-600 h-14 rounded-2xl text-sm sm:text-base tracking-widest"
              required
            />
            {fieldErrors.pincode && (
              <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
                {fieldErrors.pincode}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t("labels.landmark")}
            </Label>
            <div className="relative group/mic">
              <Input
                name="landmark"
                value={formData.landmark}
                onChange={handleInputChange}
                onKeyUp={handleKeyUp}
                onBlur={handleBlur}
                className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 shadow-xs focus-visible:!border-blue-600 pr-12 h-14 rounded-2xl text-sm sm:text-base"
              />
              <button
                type="button"
                onClick={() => toggleVoiceInput("landmark")}
                className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${
                  isListening && listeningField === "landmark"
                    ? "text-blue-600 bg-blue-50 animate-pulse"
                    : "text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                }`}
              >
                <Mic size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Full Address */}
        <div className="grid gap-2">
          <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
            {t("labels.fullAddress")} <span className="text-red-500">*</span>
          </Label>
          <div className="relative group/mic">
            <Textarea
              name="fullAddress"
              value={formData.fullAddress}
              onChange={handleInputChange}
              onKeyUp={handleKeyUp}
              onBlur={handleBlur}
              className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 shadow-xs focus-visible:!border-blue-600 min-h-[90px] pr-12 rounded-2xl text-sm sm:text-base leading-relaxed"
              required
            />
            <button
              type="button"
              onClick={() => toggleVoiceInput("fullAddress")}
              className={`absolute right-3.5 top-4 p-1.5 rounded-lg transition-colors ${
                isListening && listeningField === "fullAddress"
                  ? "text-blue-600 bg-blue-50 animate-pulse"
                  : "text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              }`}
            >
              <Mic size={20} />
            </button>
          </div>
          {fieldErrors.fullAddress && (
            <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
              {fieldErrors.fullAddress}
            </p>
          )}
        </div>

        {/* Office Address */}
        <div className="grid gap-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t("labels.officeAddress")} <span className="text-red-500">*</span>
              <span className="block text-[11px] text-blue-700 mt-1 italic font-semibold">
                Note: Registered office address must match your GST certificate exactly
              </span>
            </Label>
            <label className="flex items-center gap-2 cursor-pointer group select-none">
              <input
                type="checkbox"
                checked={
                  formData.fullAddress.length > 0 &&
                  formData.registeredOfficeAddress === formData.fullAddress
                }
                onChange={(e) => {
                  if (e.target.checked)
                    setFormData((prev) => ({
                      ...prev,
                      registeredOfficeAddress: prev.fullAddress,
                    }));
                  else
                    setFormData((prev) => ({
                      ...prev,
                      registeredOfficeAddress: "",
                    }));
                }}
                className="w-4 h-4 rounded border-2 border-slate-400 text-blue-600 focus:ring-blue-600 cursor-pointer"
              />
              <span className="text-xs text-slate-800 font-bold group-hover:text-blue-700 transition-colors">
                Same as full address
              </span>
            </label>
          </div>
          <div className="relative group/mic">
            <Textarea
              name="registeredOfficeAddress"
              value={formData.registeredOfficeAddress}
              onChange={handleInputChange}
              onKeyUp={handleKeyUp}
              onBlur={handleBlur}
              className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 shadow-xs focus-visible:!border-blue-600 min-h-[90px] pr-12 rounded-2xl text-sm sm:text-base leading-relaxed"
              required
            />
            <button
              type="button"
              onClick={() => toggleVoiceInput("registeredOfficeAddress")}
              className={`absolute right-3.5 top-4 p-1.5 rounded-lg transition-colors ${
                isListening && listeningField === "registeredOfficeAddress"
                  ? "text-blue-600 bg-blue-50 animate-pulse"
                  : "text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              }`}
            >
              <Mic size={20} />
            </button>
          </div>
          {fieldErrors.registeredOfficeAddress && (
            <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
              {fieldErrors.registeredOfficeAddress}
            </p>
          )}
        </div>

        {/* Contact Verification */}
        <div className="grid md:grid-cols-2 gap-4">
          {showPhoneOTPField && !isPhoneVerified && (
            <div className="space-y-4 pt-2">
              <Label className="text-slate-900 text-center block text-xs uppercase tracking-widest font-black">
                {t("enterOtp")}
              </Label>
              <div className="flex justify-center gap-2">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <input
                    key={index}
                    id={`phone-otp-input-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={phoneOtp[index] || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (!/^\d*$/.test(value)) return;
                      const newOtp = phoneOtp.split("");
                      newOtp[index] = value.substring(value.length - 1);
                      setPhoneOtp(newOtp.join(""));
                      if (value && index < 5)
                        document
                          .getElementById(`phone-otp-input-${index + 1}`)
                          ?.focus();
                    }}
                    className="w-11 h-14 bg-white border-2 border-slate-300 rounded-xl text-center text-2xl font-black text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-xs"
                  />
                ))}
              </div>
              <Button
                type="button"
                onClick={handleVerifyPhoneOTP}
                disabled={phoneOtpLoading || phoneOtp.length !== 6}
                className="w-full max-w-[200px] mx-auto flex h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl uppercase font-black text-xs shadow-md shadow-blue-600/30"
              >
                Verify Code
              </Button>
            </div>
          )}

          {/* Secondary Contact */}
          <div className="grid gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t("labels.secondaryContact")}{" "}
              <span className="text-slate-500 italic text-xs font-semibold">
                (Optional)
              </span>
            </Label>
            <div className="flex gap-2 sm:gap-3 items-center">
              <div className="flex-1 flex !bg-white border-2 border-slate-300 rounded-2xl overflow-hidden focus-within:!border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all h-14 shadow-xs">
                <div className="flex items-center px-4 bg-slate-100 border-r border-slate-300 shrink-0">
                  <span className="text-slate-900 font-black text-xs sm:text-sm tracking-widest">
                    +91
                  </span>
                </div>
                <input
                  name="secondaryContactNumber"
                  value={formData.secondaryContactNumber}
                  onChange={handleInputChange}
                  className="!bg-white border-none !text-slate-900 placeholder:!text-slate-600 flex-1 px-4 outline-none font-bold tracking-widest text-sm sm:text-base w-full"
                  placeholder="9876543210"
                  disabled={isSecondaryPhoneVerified}
                />
              </div>

              {formData.secondaryContactNumber && !isSecondaryPhoneVerified && (
                <Button
                  type="button"
                  onClick={handleSendSecondaryPhoneOTP}
                  disabled={secondaryPhoneOtpLoading || secondaryResendTimer > 0}
                  className="shrink-0 h-14 px-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-wider text-xs shadow-md shadow-blue-600/30"
                >
                  {secondaryPhoneOtpLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : secondaryResendTimer > 0 ? (
                    formatTimer(secondaryResendTimer)
                  ) : (
                    t("sendOtp")
                  )}
                </Button>
              )}

              {formData.secondaryContactNumber && isSecondaryPhoneVerified && (
                <div className="flex gap-2 items-center">
                  <div className="flex items-center justify-center gap-1.5 text-green-800 bg-green-50 px-4 rounded-2xl border-2 border-green-300 text-xs font-black uppercase tracking-wider h-14 shrink-0">
                    <CheckCircle2 size={16} className="text-green-600" />{" "}
                    {t("verified")}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSecondaryPhoneVerified(false)}
                    className="text-xs text-blue-700 hover:text-blue-900 underline uppercase font-black tracking-wider shrink-0"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
            {fieldErrors.secondaryContactNumber && !showSecondaryPhoneOTPField && (
              <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
                {fieldErrors.secondaryContactNumber}
              </p>
            )}
          </div>

          {/* Secondary Phone OTP Field */}
          {showSecondaryPhoneOTPField && !isSecondaryPhoneVerified && (
            <div className="space-y-4 pt-2">
              <Label className="text-slate-900 text-center block text-xs uppercase tracking-widest font-black">
                {t("enterOtp")}
              </Label>
              <div className="flex justify-center gap-2">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <input
                    key={index}
                    id={`secondary-phone-otp-input-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={secondaryPhoneOtp[index] || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (!/^\d*$/.test(value)) return;
                      const newOtp = secondaryPhoneOtp.split("");
                      newOtp[index] = value.substring(value.length - 1);
                      setSecondaryPhoneOtp(newOtp.join(""));
                      if (value && index < 5) {
                        document
                          .getElementById(
                            `secondary-phone-otp-input-${index + 1}`
                          )
                          ?.focus();
                      }
                    }}
                    className="w-11 h-14 bg-white border-2 border-slate-300 rounded-xl text-center text-2xl font-black text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-xs"
                  />
                ))}
              </div>
              <Button
                type="button"
                onClick={handleVerifySecondaryPhoneOTP}
                disabled={
                  secondaryPhoneOtpLoading || secondaryPhoneOtp.length !== 6
                }
                className="w-full max-w-[220px] mx-auto flex h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl uppercase font-black text-xs shadow-md shadow-blue-600/30"
              >
                Verify Secondary Code
              </Button>
            </div>
          )}
        </div>

        {/* WhatsApp & Website */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
                WhatsApp Number <span className="text-red-500">*</span>
              </Label>
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    officialWhatsAppNumber: prev.primaryContactNumber,
                  }))
                }
                className="text-xs text-blue-700 hover:text-blue-900 uppercase font-black tracking-wider"
              >
                Same as Contact No
              </button>
            </div>
            <div className="flex !bg-white border-2 border-slate-300 rounded-2xl overflow-hidden focus-within:!border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all h-14 shadow-xs">
              <div className="flex items-center px-4 bg-slate-100 border-r border-slate-300 shrink-0">
                <span className="text-slate-900 font-black text-xs sm:text-sm tracking-widest">
                  +91
                </span>
              </div>
              <input
                name="officialWhatsAppNumber"
                value={formData.officialWhatsAppNumber}
                onChange={handleInputChange}
                className="!bg-white border-none !text-slate-900 placeholder:!text-slate-600 flex-1 px-4 outline-none font-bold tracking-widest text-sm sm:text-base"
                placeholder="9876543210"
                required
              />
            </div>
            {fieldErrors.officialWhatsAppNumber && (
              <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
                {fieldErrors.officialWhatsAppNumber}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t("labels.website")}{" "}
              <span className="text-slate-500 italic text-xs font-semibold">
                (Optional)
              </span>
            </Label>
            <Input
              name="website"
              placeholder={t("placeholders.websiteHelp")}
              value={formData.website}
              onChange={handleInputChange}
              className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 shadow-xs focus-visible:!border-blue-600 h-14 rounded-2xl text-sm sm:text-base"
            />
          </div>
        </div>

        {/* Email Verification */}
        <div className="grid gap-2">
          <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
            {t("labels.emailAddress")} <span className="text-red-500">*</span>
          </Label>
          <div className="flex gap-2 sm:gap-3 items-center">
            <Input
              name="officialEmailAddress"
              type="email"
              value={formData.officialEmailAddress}
              onChange={handleInputChange}
              className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 flex-1 h-14 rounded-2xl focus-visible:!border-blue-600 text-sm sm:text-base"
              placeholder="Enter your business email"
              required
              disabled={isEmailVerified}
            />
            {!isEmailVerified && (
              <Button
                type="button"
                onClick={handleSendOTP}
                disabled={otpLoading || !formData.officialEmailAddress}
                className="shrink-0 h-14 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-wider text-xs shadow-md shadow-blue-600/30"
              >
                {otpLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  t("sendOtp")
                )}
              </Button>
            )}
            {isEmailVerified && (
              <div className="flex gap-2 items-center">
                <div className="flex items-center gap-1.5 text-green-800 bg-green-50 px-4 rounded-2xl border-2 border-green-300 text-xs font-black uppercase tracking-wider h-14 shrink-0">
                  <CheckCircle2 size={16} className="text-green-600" />{" "}
                  {t("verified")}
                </div>
                <button
                  type="button"
                  onClick={() => setIsEmailVerified(false)}
                  className="text-xs text-blue-700 hover:text-blue-900 underline uppercase font-black tracking-wider shrink-0"
                >
                  Edit
                </button>
              </div>
            )}
          </div>
          {fieldErrors.officialEmailAddress && (
            <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
              {fieldErrors.officialEmailAddress}
            </p>
          )}

          {showOTPField && !isEmailVerified && (
            <div className="space-y-4 pt-3 border-t border-slate-200 mt-2">
              <Label className="text-slate-900 text-center block text-xs uppercase tracking-widest font-black">
                Enter Email OTP (6 Digits)
              </Label>
              <div className="flex justify-center gap-2">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <input
                    key={index}
                    id={`otp-input-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={otp[index] || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (!/^\d*$/.test(value)) return;
                      const newOtp = otp.split("");
                      newOtp[index] = value.substring(value.length - 1);
                      setOtp(newOtp.join(""));
                      if (value && index < 5)
                        document.getElementById(`otp-input-${index + 1}`)?.focus();
                    }}
                    className="w-11 h-14 bg-white border-2 border-slate-300 rounded-xl text-center text-2xl font-black text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-xs"
                  />
                ))}
              </div>
              <Button
                type="button"
                onClick={handleVerifyOTP}
                disabled={otpLoading || otp.length !== 6}
                className="w-full max-w-[200px] mx-auto flex h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl uppercase font-black text-xs shadow-md shadow-blue-600/30"
              >
                Verify Email
              </Button>
            </div>
          )}
        </div>

        {/* Password Fields */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t("labels.password")} <span className="text-red-500">*</span>
            </Label>
            <div className="relative group">
              <Input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 shadow-xs pr-12 h-14 rounded-2xl text-sm sm:text-base"
                required={!isUpdateMode}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t("labels.confirmPassword")} <span className="text-red-500">*</span>
            </Label>
            <div className="relative group">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="!bg-white border-2 border-slate-300 !text-slate-900 font-bold placeholder:!text-slate-600 shadow-xs pr-12 h-14 rounded-2xl text-sm sm:text-base"
                required={!isUpdateMode}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-600"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Step2Location;