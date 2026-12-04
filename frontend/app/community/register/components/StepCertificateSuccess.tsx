



import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Download, Award, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StepCertificateSuccessProps {
  certificateUrl?: string | null;
  businessName?: string;
  language: 'en' | 'hi';
}

const StepCertificateSuccess: React.FC<StepCertificateSuccessProps> = ({
  certificateUrl,
  businessName,
  language,
}) => {
  const isHi = language === 'hi';

  const handleDownload = () => {
    if (certificateUrl) {
      const link = document.createElement('a');
      link.href = certificateUrl;
      link.download = `${businessName || 'Pincode Partner'}-certificate.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleOpenCertificate = () => {
    if (certificateUrl) {
      window.open(certificateUrl, '_blank');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6 md:space-y-8"
    >
      {/* Success Header */}
      <div className="text-center space-y-4">
        <motion.div
          animate={{ scale: [1, 1.1, 1], rotate: [0, 4, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="inline-flex w-16 h-16 md:w-20 md:h-20 bg-emerald-600 rounded-full items-center justify-center shadow-lg shadow-emerald-600/30"
        >
          <CheckCircle2 size={36} className="text-white" strokeWidth={2.5} />
        </motion.div>

        <h2 className="text-3xl md:text-5xl font-black text-slate-900 uppercase tracking-tight">
          {isHi ? "सत्यापित!" : "Verified!"}
        </h2>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-800 font-black text-xs uppercase tracking-widest border border-emerald-300 shadow-2xs">
          <Award size={15} className="text-emerald-700" />
          {isHi ? "प्रमाणपत्र तैयार" : "Certificate Ready"}
        </div>

        <p className="text-slate-700 font-semibold text-base md:text-lg max-w-2xl mx-auto px-4 leading-relaxed">
          {isHi
            ? "बधाई हो! आपका व्यावसायिक सत्यापन सफलतापूर्वक पूरा हो गया है।"
            : "Congratulations! Your business verification has been completed successfully."}
        </p>
      </div>

      {/* Business Name Card - Main Focus */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-6 md:p-8 rounded-3xl bg-emerald-50/70 border-2 border-emerald-300 shadow-sm"
      >
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="shrink-0 flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-emerald-600 shadow-md shadow-emerald-600/25">
            <CheckCircle2 size={34} className="text-white" strokeWidth={2.5} />
          </div>

          <div className="flex-1 text-center md:text-left">
            <p className="text-xs uppercase tracking-widest text-emerald-800 font-black mb-1">
              {isHi ? "प्रमाणित व्यवसाय" : "Verified Business"}
            </p>
            <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 leading-tight break-words">
              {businessName || "Your Business"}
            </h3>
            <p className="text-sm font-semibold text-slate-700">
              {isHi
                ? "पिनकोड पार्टनर द्वारा सत्यापित"
                : "Verified by Pincode Partner"}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Certificate Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="p-5 md:p-6 rounded-2xl bg-white border-2 border-slate-200 shadow-xs"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 mt-0.5">
            <Award size={20} className="text-blue-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-black text-slate-900 text-base mb-1">
              {isHi ? "आपका प्रमाणपत्र तैयार है" : "Your Certificate is Ready"}
            </h4>
            <p className="text-sm text-slate-700 font-medium leading-relaxed">
              {isHi
                ? "अपना प्रमाणपत्र डाउनलोड करें और अपने ग्राहकों के साथ साझा करें। यह आपकी सत्यापित स्थिति का प्रमाण है।"
                : "Download your certificate and share with your customers. This proves your verified status."}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4"
      >
        <Button
          onClick={handleOpenCertificate}
          disabled={!certificateUrl}
          className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-wider rounded-2xl disabled:opacity-40 transition-all text-xs sm:text-sm shadow-md shadow-blue-600/30 active:scale-95 cursor-pointer"
        >
          <ExternalLink size={18} className="mr-2 stroke-[2.5]" />
          {isHi ? "प्रमाणपत्र देखें" : "View Certificate"}
        </Button>

        <Button
          onClick={handleDownload}
          disabled={!certificateUrl}
          variant="outline"
          className="w-full h-14 bg-white hover:bg-slate-100 text-slate-900 font-black uppercase tracking-wider rounded-2xl border-2 border-slate-300 disabled:opacity-40 transition-all text-xs sm:text-sm shadow-xs active:scale-95 cursor-pointer"
        >
          <Download size={18} className="mr-2 text-blue-600 stroke-[2.5]" />
          {isHi ? "डाउनलोड करें" : "Download"}
        </Button>
      </motion.div>

      {/* What's Next */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="p-5 md:p-6 rounded-2xl bg-white border-2 border-slate-200 shadow-xs"
      >
        <h3 className="font-black text-slate-900 mb-4 text-base md:text-lg">
          {isHi ? "अगले कदम" : "What's Next?"}
        </h3>
        <ul className="space-y-3 text-slate-800 text-sm md:text-base font-medium">
          <li className="flex items-start gap-3">
            <span className="text-emerald-700 font-black flex-shrink-0 mt-0.5 text-base">✓</span>
            <span>
              {isHi
                ? "अपनी प्रोफाइल अपडेट करें और व्यावसायिक जानकारी जोड़ें"
                : "Update your profile with detailed business info"}
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-emerald-700 font-black flex-shrink-0 mt-0.5 text-base">✓</span>
            <span>
              {isHi
                ? "सोशल मीडिया पर अपना प्रमाणपत्र साझा करें"
                : "Share your certificate on social media"}
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-emerald-700 font-black flex-shrink-0 mt-0.5 text-base">✓</span>
            <span>
              {isHi
                ? "ग्राहकों को अपनी सत्यापित स्थिति दिखाएं"
                : "Display your verified status on your website"}
            </span>
          </li>
        </ul>
      </motion.div>
    </motion.div>
  );
};

export default StepCertificateSuccess;