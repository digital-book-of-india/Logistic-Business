



import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Loader2,
  CheckCircle,
  Lock,
  Building2,
  MapPin,
  CreditCard,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData, Language } from "./types";
import { validateDocumentOCR, DocumentType } from "./ocrValidation";
import { toast } from "sonner";

interface Step4VerificationProps {
  formData: RegistrationFormData;
  setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
  language: Language;
  t: (key: string) => any;
  digilockerVerified: boolean;
  digilockerLoading: boolean;
  handleDigilockerVerify: () => void;
  handleAadhaarVerify: () => void;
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
  fieldErrors: Record<string, string | null>;
  setFieldErrors: React.Dispatch<React.SetStateAction<Record<string, string | null>>>;
}

const GovtPortalLoader = ({ message }: { message: string }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex flex-col items-center gap-6 py-10"
  >
    <div className="relative flex items-center justify-center w-28 h-28">
      <motion.div
        animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
        className="absolute inset-0 rounded-full bg-blue-500/20"
      />
      <motion.div
        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.4 }}
        className="absolute inset-0 rounded-full bg-blue-500/15"
      />
      <div className="relative w-20 h-20 rounded-full bg-blue-50 border-2 border-blue-400 flex items-center justify-center shadow-lg shadow-blue-500/10">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-2 rounded-full border-2 border-transparent border-t-blue-600 border-r-blue-600"
        />
        <Lock className="w-8 h-8 text-blue-600" />
      </div>
    </div>
    <div className="text-center space-y-1">
      <p className="text-sm font-black uppercase tracking-widest text-blue-700">Authenticating</p>
      <p className="text-base font-bold text-slate-900">{message}</p>
      <div className="flex items-center justify-center gap-1.5 mt-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            className="w-2 h-2 rounded-full bg-blue-600"
          />
        ))}
      </div>
      <p className="text-xs text-slate-500 font-bold mt-3 uppercase tracking-widest">
        Secure · Encrypted · Govt. Portal
      </p>
    </div>
  </motion.div>
);

const VerifiedBadge = ({
  businessName,
  address,
  panNumber,
  onReset,
  type = "gst",
}: {
  businessName?: string | null;
  address?: string;
  panNumber?: string;
  onReset: () => void;
  type?: "gst" | "aadhaar";
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: "spring", stiffness: 200, damping: 20 }}
    className="relative overflow-hidden rounded-3xl border-2 border-green-200 bg-green-50/70 p-6 sm:p-8 shadow-sm"
  >
    <div className="flex flex-col items-center gap-4 mb-6">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
        className="relative"
      >
        <div className="w-20 h-20 rounded-full bg-green-600 flex items-center justify-center shadow-lg shadow-green-600/30">
          <CheckCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-center">
        <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-green-600 text-white font-black text-sm uppercase tracking-[0.2em] shadow-md shadow-green-600/20 mb-2">
          <ShieldCheck size={16} /> GOVT. VERIFIED
        </div>
        <p className="text-xs text-green-800 font-bold uppercase tracking-widest">
          {type === "gst" ? "GST Portal · Ministry of Finance" : "UIDAI · Government of India"}
        </p>
      </motion.div>
    </div>

    {(businessName || address || panNumber) && (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="space-y-3 mb-6">
        {businessName && (
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <Building2 size={18} className="text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-0.5">
                Business / Owner Name
              </p>
              <p className="text-sm font-bold text-slate-900">{businessName}</p>
            </div>
          </div>
        )}
        {address && (
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <MapPin size={18} className="text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-0.5">
                Registered Address
              </p>
              <p className="text-sm font-medium text-slate-900 leading-relaxed">{address}</p>
            </div>
          </div>
        )}
        {panNumber && (
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <CreditCard size={18} className="text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-0.5">
                PAN Number
              </p>
              <p className="text-sm font-mono font-bold text-slate-900 tracking-widest">{panNumber}</p>
            </div>
          </div>
        )}
      </motion.div>
    )}

    <button
      type="button"
      onClick={onReset}
      className="mt-4 flex items-center gap-1.5 mx-auto text-xs uppercase font-black text-slate-600 hover:text-red-600 transition-colors"
    >
      <RefreshCw size={12} /> Reset Verification
    </button>
  </motion.div>
);

const Step4Verification: React.FC<Step4VerificationProps> = ({
  formData,
  setFormData,
  language,
  t,
  digilockerVerified,
  digilockerLoading,
  handleDigilockerVerify,
  digilockerData,
  setDigilockerVerified,
  setDigilockerData,
  removeEncryptedItem,
  gstVerified,
  gstLoading,
  handleVerifyGST,
  gstError,
  setGstError,
  gstBusinessName,
  setGstBusinessName,
  setGstVerified,
  handleInputChange,
  files,
  setFiles,
  fieldErrors,
  setFieldErrors,
}) => {
  const [scanningFiles, setScanningFiles] = React.useState<Record<string, boolean>>({});

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setScanningFiles((prev) => ({ ...prev, [fieldName]: true }));
      setFieldErrors((prev) => ({ ...prev, [fieldName]: null }));
      try {
        let ocrType: DocumentType = "aadhaar_front";
        if (fieldName === "aadhaarBack") ocrType = "aadhaar_back";
        if (fieldName === "gstProof") ocrType = "gst_certificate";
        const result = await validateDocumentOCR(
          file,
          ocrType,
          fieldName === "aadhaarCard" ? formData.aadhaarNumber : undefined
        );
        if (result.success) {
          setFiles((prev) => ({ ...prev, [fieldName]: file }));
          toast.success(
            language === "hi"
              ? "दस्तावेज़ सफलतापूर्वक स्कैन और सत्यापित किया गया!"
              : "Document scanned and verified successfully!"
          );
        } else {
          setFieldErrors((prev) => ({ ...prev, [fieldName]: result.error || "Invalid document" }));
          toast.error(result.error || "Invalid document");
          e.target.value = "";
        }
      } catch (err) {
        console.error("OCR Error:", err);
        const msg =
          language === "hi"
            ? "दस्तावेज़ स्कैन नहीं हो सका। कृपया पुनः प्रयास करें।"
            : "Could not scan the document. Please try again.";
        setFieldErrors((prev) => ({ ...prev, [fieldName]: msg }));
        toast.error(msg);
        e.target.value = "";
      } finally {
        setScanningFiles((prev) => ({ ...prev, [fieldName]: false }));
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 shadow-xs">
          <ShieldCheck className="text-blue-600 w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pr-24 sm:pr-0">
          {t("stepTitles.verification")}
        </h2>
      </div>

      <div className="space-y-8">
        {/* ── GST SECTION ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                gstVerified ? "bg-green-600 text-white" : "bg-blue-100 text-blue-700"
              }`}
            >
              {gstVerified ? <CheckCircle size={14} /> : "1"}
            </div>
            <span className="text-sm font-black text-slate-900 uppercase tracking-wider">
              GST Verification
            </span>
            <span className="text-slate-500 text-xs font-bold italic">(Optional)</span>
          </div>

          <AnimatePresence mode="wait">
            {gstLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl bg-slate-50 border-2 border-slate-200"
              >
                <GovtPortalLoader message="Fetching details from Govt. Portal..." />
              </motion.div>
            ) : gstVerified ? (
              <motion.div key="verified" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <VerifiedBadge
                  businessName={gstBusinessName}
                  address={formData.registeredOfficeAddress || formData.fullAddress}
                  panNumber={formData.panNumber}
                  type="gst"
                  onReset={() => {
                    setGstVerified(false);
                    setGstError(null);
                    setGstBusinessName(null);
                    setFormData((prev) => ({ ...prev, gstVerified: false }));
                  }}
                />
              </motion.div>
            ) : (
              <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="rounded-2xl bg-white border-2 border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                    <Lock size={16} className="text-amber-600 shrink-0" />
                    <p className="text-xs text-amber-900 font-bold leading-relaxed">
                      Enter your GST number and we&apos;ll instantly fetch your business name & address from the Government portal.{" "}
                      <span className="font-black text-amber-700">Zero typing needed!</span>
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-900 text-xs font-black uppercase tracking-wider">
                      GST Number
                    </Label>
                    <div className="flex gap-2 items-center">
                      <div className="relative flex-1">
                        <Input
                          name="gstNumber"
                          placeholder="e.g. 27AAACR5055K1Z7"
                          value={formData.gstNumber || ""}
                          onChange={(e) => {
                            handleInputChange(e);
                            setGstVerified(false);
                            setGstError(null);
                            setGstBusinessName(null);
                            setFormData((prev) => ({ ...prev, gstVerified: false }));
                          }}
                          className="!bg-white border-2 border-slate-300 !text-slate-900 font-mono tracking-widest font-bold placeholder:!text-slate-600 h-14 rounded-2xl pr-10"
                        />
                        <ShieldCheck size={18} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-600" />
                      </div>
                      <button
                        type="button"
                        onClick={handleVerifyGST}
                        disabled={!formData.gstNumber?.trim()}
                        className="relative overflow-hidden h-14 px-6 rounded-2xl text-xs font-black uppercase tracking-wider bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-blue-600/30 whitespace-nowrap cursor-pointer active:scale-95"
                      >
                        <span className="relative z-10 flex items-center gap-1.5">
                          <Lock size={14} /> Verify GST
                        </span>
                      </button>
                    </div>
                    {gstError && (
                      <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-600 text-xs font-bold flex items-center gap-1.5 mt-1">
                        ✕ {gstError}
                      </motion.p>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <Label className="text-xs font-black uppercase tracking-wider text-slate-700">
                      Upload GST Certificate (Optional)
                    </Label>
                    <div className="relative h-28 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center overflow-hidden hover:border-blue-600 hover:bg-blue-50/30 transition-all cursor-pointer">
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => handleFileSelect(e, "gstProof")}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                      />
                      {files["gstProof"] ? (
                        <div className="flex flex-col items-center p-3">
                          <CheckCircle className="text-green-600 w-8 h-8 mb-1.5" />
                          <p className="text-xs text-slate-900 font-bold truncate max-w-[200px]">
                            {(files["gstProof"] as File).name}
                          </p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <p className="text-xs text-slate-700 font-bold uppercase tracking-wider">
                            Upload GST Document
                          </p>
                        </div>
                      )}
                    </div>
                    {fieldErrors["gstProof"] && (
                      <p className="text-red-600 text-xs font-bold mt-1.5 ml-1 leading-tight flex items-center gap-1">
                        <AlertCircle size={12} /> {fieldErrors["gstProof"]}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── AADHAAR / DIGILOCKER SECTION ── */}
        <div className="space-y-4 pt-6 border-t-2 border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                digilockerVerified ? "bg-green-600 text-white" : "bg-blue-100 text-blue-700"
              }`}
            >
              {digilockerVerified ? <CheckCircle size={14} /> : "2"}
            </div>
            <span className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Aadhaar Identity
            </span>
            <span className="text-red-600 text-[10px] font-black uppercase tracking-wider bg-red-50 px-2 py-0.5 rounded-full border border-red-200 ml-2">
              Mandatory
            </span>
          </div>

          <AnimatePresence mode="wait">
            {digilockerLoading ? (
              <motion.div
                key="digi-loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl bg-slate-50 border-2 border-slate-200"
              >
                <GovtPortalLoader message="Connecting to DigiLocker (UIDAI)..." />
              </motion.div>
            ) : digilockerVerified ? (
              <motion.div key="digi-verified" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  className="relative overflow-hidden rounded-3xl border-2 border-green-200 bg-green-50/70 p-6 sm:p-8 shadow-sm mb-4"
                >
                  <div className="flex flex-col items-center gap-3 mb-6">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="relative">
                      {digilockerData?.photo ? (
                        <div className="relative w-24 h-24">
                          <img
                            src={
                              digilockerData.photo.startsWith("data:")
                                ? digilockerData.photo
                                : `data:image/jpeg;base64,${digilockerData.photo}`
                            }
                            alt="Aadhaar Photo"
                            className="w-24 h-24 rounded-full object-cover border-4 border-green-600 shadow-lg"
                          />
                          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-green-600 border-2 border-white flex items-center justify-center shadow-md">
                            <CheckCircle className="w-4 h-4 text-white" strokeWidth={2.5} />
                          </div>
                        </div>
                      ) : (
                        <div className="relative w-20 h-20 rounded-full bg-green-600 flex items-center justify-center shadow-lg">
                          <CheckCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
                        </div>
                      )}
                    </motion.div>
                    <div className="text-center">
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-600 text-white font-black text-xs uppercase tracking-[0.2em] shadow-md shadow-green-600/20 mb-1">
                        <ShieldCheck size={14} /> UIDAI VERIFIED
                      </div>
                      <p className="text-xs text-green-800 font-bold uppercase tracking-wider">
                        Government of India · DigiLocker
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    {formData.aadhaarName && (
                      <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                        <ShieldCheck size={18} className="text-blue-600 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-0.5">
                            Full Name (as per Aadhaar)
                          </p>
                          <p className="text-sm font-bold text-slate-900">{formData.aadhaarName}</p>
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      {formData.dob && (
                        <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                          <span className="text-base mt-0.5">📅</span>
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-0.5">
                              Date of Birth
                            </p>
                            <p className="text-sm font-bold text-slate-900">{formData.dob}</p>
                          </div>
                        </div>
                      )}
                      {formData.gender && (
                        <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                          <span className="text-base mt-0.5">👤</span>
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-0.5">
                              Gender
                            </p>
                            <p className="text-sm font-bold text-slate-900 capitalize">{formData.gender}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    {(formData.aadhaarAddress || formData.registeredOfficeAddress) && (
                      <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                        <MapPin size={18} className="text-blue-600 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-0.5">
                            Address (Aadhaar Registered)
                          </p>
                          <p className="text-sm font-medium text-slate-900 leading-relaxed">
                            {formData.aadhaarAddress || formData.registeredOfficeAddress}
                          </p>
                        </div>
                      </div>
                    )}
                    {digilockerData?.aadhaarNumber && (
                      <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                        <span className="text-xs font-mono text-slate-900 font-bold tracking-widest">
                          [Aadhaar Redacted]
                        </span>
                        <span className="text-[10px] text-green-700 bg-green-100 border border-green-300 font-black uppercase px-2 py-0.5 rounded-full">
                          Masked
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setDigilockerVerified(false);
                      setDigilockerData(null);
                      setFormData((prev) => ({ ...prev, aadhaarNumber: "", aadhaarVerified: false }));
                      removeEncryptedItem("temp_digiVerified");
                      removeEncryptedItem("temp_digiData");
                      removeEncryptedItem("temp_aadhaar");
                    }}
                    className="flex items-center gap-1.5 mx-auto text-xs uppercase font-black text-slate-600 hover:text-red-600 transition-colors"
                  >
                    <RefreshCw size={12} /> Reset Verification
                  </button>
                </motion.div>

                {/* Aadhaar Photo Uploads */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  {(["aadhaarCard", "aadhaarBack"] as const).map((field, idx) => (
                    <div key={field} className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-wider text-slate-800">
                        Aadhaar {idx === 0 ? "Front" : "Back"} Photo
                      </Label>
                      <div className="relative h-28 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center overflow-hidden hover:border-blue-600 hover:bg-blue-50/30 transition-all cursor-pointer">
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={(e) => handleFileSelect(e, field)}
                          className="absolute inset-0 opacity-0 cursor-pointer z-10"
                          disabled={scanningFiles[field]}
                        />
                        {scanningFiles[field] ? (
                          <div className="flex flex-col items-center p-4">
                            <Loader2 className="animate-spin text-blue-600 w-8 h-8 mb-2" />
                            <p className="text-xs text-blue-700 font-black uppercase tracking-wider animate-pulse">
                              Scanning Document...
                            </p>
                          </div>
                        ) : files[field] ? (
                          <div className="flex flex-col items-center p-4">
                            <CheckCircle className="text-green-600 w-8 h-8 mb-2" />
                            <p className="text-xs text-slate-900 font-bold truncate max-w-[140px]">
                              {(files[field] as File).name}
                            </p>
                          </div>
                        ) : (
                          <div className="text-center p-4">
                            <p className="text-xs text-slate-700 font-bold uppercase tracking-wider">
                              Upload {idx === 0 ? "Front" : "Back"}
                            </p>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 italic text-center px-2 leading-tight font-medium">
                        {language === "hi"
                          ? "यह दस्तावेज़ हमारी टीम द्वारा सत्यापित किया जाएगा।"
                          : "This document will be manually verified by our audit team."}
                      </p>
                      {fieldErrors[field] && (
                        <p className="text-red-600 text-xs font-bold mt-1.5 ml-1 leading-tight flex items-center gap-1">
                          <AlertCircle size={12} /> {fieldErrors[field]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key="digi-input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="rounded-2xl bg-white border-2 border-slate-200 p-6 space-y-4 shadow-xs">
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-50 border border-blue-200">
                    <ShieldCheck size={18} className="text-blue-600 shrink-0" />
                    <p className="text-xs text-slate-800 font-bold leading-relaxed">
                      Verify your identity via DigiLocker. Enter your Aadhaar number and we&apos;ll check if you&apos;re already verified, or redirect you to{" "}
                      <span className="font-black text-blue-700">UIDAI DigiLocker</span>.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleDigilockerVerify}
                    className="w-full h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider shadow-md shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <RefreshCw size={14} /> Direct Redirect to DigiLocker
                  </button>
                  <p className="text-center text-xs text-slate-500 font-bold uppercase tracking-wider">
                    Secured by UIDAI · Ministry of Electronics & IT
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default Step4Verification;