



import React from "react";
import { motion } from "framer-motion";
import { FileText, ShieldCheck, CheckCircle, CreditCard, Zap, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistrationFormData, Language } from "./types";
import { validateDocumentOCR, DocumentType } from "./ocrValidation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { setEncryptedItem, getDecryptedItem } from "@/lib/storage";

interface StepAdditionalDocsProps {
  formData: RegistrationFormData;
  setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
  language: Language;
  t: (key: string) => any;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fieldErrors: Record<string, string | null>;
  files: Record<string, File | File[] | null>;
  setFiles: React.Dispatch<React.SetStateAction<Record<string, File | File[] | null>>>;
  setFieldErrors: React.Dispatch<React.SetStateAction<Record<string, string | null>>>;
}

const StepAdditionalDocs: React.FC<StepAdditionalDocsProps> = ({
  formData,
  setFormData,
  language,
  t,
  fieldErrors,
  setFieldErrors,
  files,
  setFiles,
}) => {
  const [scanningFiles, setScanningFiles] = React.useState<Record<string, boolean>>({});

  // Load persisted files on mount
  React.useEffect(() => {
    const docFieldNames = ['aadhaarCard', 'aadhaarBack', 'panCard', 'gstProof', 'msmeCertificate', 'electricityBill'];
    const persistedFiles: Record<string, File> = {};
    let loadedCount = 0;
    docFieldNames.forEach((fieldName) => {
      const savedBase64 = getDecryptedItem(`temp_file_data_${fieldName}`);
      const savedMeta = getDecryptedItem(`temp_file_meta_${fieldName}`);
      if (savedBase64 && savedMeta) {
        try {
          const { filename, mimetype } = JSON.parse(savedMeta);
          const binaryString = atob(savedBase64);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: mimetype });
          persistedFiles[fieldName] = new File([blob], filename, { type: mimetype });
          loadedCount++;
          console.log(`✓ Loaded ${fieldName}`);
        } catch (err) {
          console.error(`✗ Failed to restore ${fieldName}:`, err);
        }
      }
    });

    if (loadedCount > 0) {
      console.log(`Loading ${loadedCount} persisted files...`);
      setFiles((prev) => {
        const updated = { ...prev, ...persistedFiles };
        console.log(`Files state updated:`, Object.keys(updated));
        return updated;
      });
    }
  }, [setFiles]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setScanningFiles((prev) => ({ ...prev, [fieldName]: true }));
      setFieldErrors((prev) => ({ ...prev, [fieldName]: null }));
      try {
        let ocrType: DocumentType = 'pan';
        if (fieldName === 'aadhaarCard') ocrType = 'aadhaar_front';
        if (fieldName === 'aadhaarBack') ocrType = 'aadhaar_back';
        if (fieldName === 'msmeCertificate') ocrType = 'msme_certificate';
        if (fieldName === 'electricityBill') ocrType = 'electricity_bill';
        const result = await validateDocumentOCR(
          file,
          ocrType,
          fieldName === 'panCard' ? formData.panNumber : undefined
        );
        if (result.success) {
          setFiles((prev) => ({ ...prev, [fieldName]: file }));
          const reader = new FileReader();
          reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            setEncryptedItem(`temp_file_data_${fieldName}`, base64);
            setEncryptedItem(
              `temp_file_meta_${fieldName}`,
              JSON.stringify({ filename: file.name, mimetype: file.type })
            );
            console.log(`✓ Saved ${fieldName} to storage (${(base64.length / 1024).toFixed(1)}KB)`);
          };
          reader.readAsDataURL(file);
          toast.success(
            language === 'hi'
              ? "दस्तावेज़ सफलतापूर्वक स्कैन और सत्यापित किया गया!"
              : "Document scanned and verified successfully!"
          );
        } else {
          setFieldErrors((prev) => ({ ...prev, [fieldName]: result.error || "Invalid document" }));
          toast.error(result.error || "Invalid document");
          e.target.value = '';
        }
      } catch (err) {
        console.error("OCR Error:", err);
        const msg =
          language === 'hi'
            ? "दस्तावेज़ स्कैन नहीं हो सका। कृपया पुनः प्रयास करें।"
            : "Could not scan the document. Please try again.";
        setFieldErrors((prev) => ({ ...prev, [fieldName]: msg }));
        toast.error(msg);
        e.target.value = '';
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
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 shadow-xs">
          <FileText className="text-blue-600 w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pr-24 sm:pr-0">
          {t('stepTitles.additionalDocs')}
        </h2>
      </div>

      <div className="space-y-8">
        {/* PAN Card Section */}
        <div className="space-y-4">
          <div className="grid gap-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t('labels.panCard')} <span className="text-red-500">*</span>
            </Label>
            <Input
              name="panNumber"
              placeholder="e.g. ABCDE1234F"
              value={formData.panNumber || ""}
              onChange={(e) => {
                const val = e.target.value.toUpperCase().slice(0, 10);
                setFormData((prev) => ({ ...prev, panNumber: val }));
                if (val.length === 10 && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val)) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    panNumber:
                      language === 'hi'
                        ? "अमान्य पैन फॉर्मेट (उदा: ABCDE1234F)"
                        : "Invalid PAN format (e.g. ABCDE1234F)",
                  }));
                } else {
                  setFieldErrors((prev) => ({ ...prev, panNumber: null }));
                }
              }}
              className="!bg-white border-2 border-slate-300 !text-slate-900 font-mono tracking-widest font-bold placeholder:!text-slate-600 h-14 rounded-2xl text-sm sm:text-base focus-visible:!border-blue-600"
            />
            {fieldErrors.panNumber && (
              <p className="text-red-600 text-xs mt-1 ml-1 font-bold">{fieldErrors.panNumber}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-wider text-slate-800">
              {t('labels.panCardUpload')}
            </Label>
            <div className="relative h-32 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center overflow-hidden hover:border-blue-600 hover:bg-blue-50/30 transition-all cursor-pointer">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileSelect(e, 'panCard')}
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                disabled={scanningFiles['panCard']}
              />
              {scanningFiles['panCard'] ? (
                <div className="flex flex-col items-center p-4">
                  <Loader2 className="animate-spin text-blue-600 w-8 h-8 mb-2" />
                  <p className="text-xs text-blue-700 font-black uppercase tracking-wider animate-pulse">
                    Scanning PAN...
                  </p>
                </div>
              ) : files['panCard'] ? (
                <div className="flex flex-col items-center p-4">
                  <CheckCircle className="text-green-600 w-8 h-8 mb-2" />
                  <p className="text-xs text-slate-900 font-bold truncate max-w-[200px]">
                    {(files['panCard'] as File).name}
                  </p>
                </div>
              ) : (
                <div className="text-center p-4">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 mx-auto mb-2 shadow-xs">
                    <CreditCard size={20} />
                  </div>
                  <p className="text-xs text-slate-800 font-black uppercase tracking-wider">
                    Upload PAN Copy
                  </p>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-500 italic text-center px-2 leading-tight font-medium">
              {language === 'hi'
                ? "पैन कार्ड का मिलान आपके द्वारा दर्ज नंबर से किया जाएगा।"
                : "PAN card image will be matched with the entered number."}
            </p>
            {fieldErrors.panCard && (
              <p className="text-red-600 text-xs mt-1 ml-1 font-bold">{fieldErrors.panCard}</p>
            )}
          </div>
        </div>

        {/* MSME Section */}
        <div className="space-y-4 pt-6 border-t-2 border-slate-200">
          <div className="space-y-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t('labels.msmeCertificate')}{" "}
              <span className="text-slate-500 italic text-xs font-semibold">(Optional)</span>
            </Label>
            <div className="relative h-32 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center overflow-hidden hover:border-blue-600 hover:bg-blue-50/30 transition-all cursor-pointer">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileSelect(e, 'msmeCertificate')}
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                disabled={scanningFiles['msmeCertificate']}
              />
              {scanningFiles['msmeCertificate'] ? (
                <div className="flex flex-col items-center p-4">
                  <Loader2 className="animate-spin text-blue-600 w-8 h-8 mb-2" />
                  <p className="text-xs text-blue-700 font-black uppercase tracking-wider animate-pulse">
                    Scanning...
                  </p>
                </div>
              ) : files['msmeCertificate'] ? (
                <div className="flex flex-col items-center p-4">
                  <CheckCircle className="text-green-600 w-8 h-8 mb-2" />
                  <p className="text-xs text-slate-900 font-bold truncate max-w-[200px]">
                    {(files['msmeCertificate'] as File).name}
                  </p>
                </div>
              ) : (
                <div className="text-center p-4">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 mx-auto mb-2 shadow-xs">
                    <ShieldCheck size={20} />
                  </div>
                  <p className="text-xs text-slate-800 font-black uppercase tracking-wider">
                    Upload MSME Document
                  </p>
                </div>
              )}
            </div>
            {fieldErrors.msmeCertificate && (
              <p className="text-red-600 text-xs mt-1.5 ml-1 font-bold flex items-center gap-1.5">
                <AlertCircle size={14} /> {fieldErrors.msmeCertificate}
              </p>
            )}
          </div>
        </div>

        {/* Electricity Bill Section */}
        <div className="space-y-4 pt-6 border-t-2 border-slate-200">
          <div className="space-y-2">
            <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
              {t('labels.electricityBill')}{" "}
              <span className="text-slate-500 italic text-xs font-semibold">(Optional)</span>
            </Label>
            <div className="relative h-32 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center overflow-hidden hover:border-blue-600 hover:bg-blue-50/30 transition-all cursor-pointer">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileSelect(e, 'electricityBill')}
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                disabled={scanningFiles['electricityBill']}
              />
              {scanningFiles['electricityBill'] ? (
                <div className="flex flex-col items-center p-4">
                  <Loader2 className="animate-spin text-blue-600 w-8 h-8 mb-2" />
                  <p className="text-xs text-blue-700 font-black uppercase tracking-wider animate-pulse">
                    Scanning...
                  </p>
                </div>
              ) : files['electricityBill'] ? (
                <div className="flex flex-col items-center p-4">
                  <CheckCircle className="text-green-600 w-8 h-8 mb-2" />
                  <p className="text-xs text-slate-900 font-bold truncate max-w-[200px]">
                    {(files['electricityBill'] as File).name}
                  </p>
                </div>
              ) : (
                <div className="text-center p-4">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 mx-auto mb-2 shadow-xs">
                    <Zap size={20} />
                  </div>
                  <p className="text-xs text-slate-800 font-black uppercase tracking-wider">
                    Upload Bill Copy
                  </p>
                </div>
              )}
            </div>
            {fieldErrors.electricityBill && (
              <p className="text-red-600 text-xs mt-1.5 ml-1 font-bold flex items-center gap-1.5">
                <AlertCircle size={14} /> {fieldErrors.electricityBill}
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default StepAdditionalDocs;