





import React, { useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, Download, FileText, Mail, Home, Truck, ArrowRight } from "lucide-react";
import { removeEncryptedItem } from "@/lib/storage";

interface StepPaymentSuccessProps {
  businessName?: string;
  language: 'en' | 'hi';
  invoiceUrl?: string | null;
  invoiceNo?: string | null;
  onDownloadCard?: () => void;
  onCompleteKyc?: () => void;
  isLogisticsBusiness?: boolean;
  onCompleteLogisticsProfile?: () => void;
}

const StepPaymentSuccess: React.FC<StepPaymentSuccessProps> = ({
  language,
  invoiceUrl,
  invoiceNo,
  onDownloadCard,
  onCompleteKyc,
  isLogisticsBusiness,
  onCompleteLogisticsProfile,
}) => {
  const [logisticsOfferDismissed, setLogisticsOfferDismissed] = React.useState(false);
  const isHi = language === 'hi';
  const router = useRouter();

  const handleDownloadInvoice = () => {
    if (invoiceUrl) {
      const link = document.createElement('a');
      link.href = invoiceUrl;
      link.download = `PincodePartner-Invoice-${invoiceNo || 'Receipt'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleBackToHome = () => {
    removeEncryptedItem('paymentSuccess');
    removeEncryptedItem('paymentInvoiceUrl');
    removeEncryptedItem('paymentInvoiceNo');
    removeEncryptedItem('registrationFormData');
    router.push('/');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6 max-w-3xl mx-auto"
    >
      {/* Success Header */}
      <div className="text-center space-y-3">
        <motion.div
          animate={{ scale: [1, 1.1, 1], rotate: [0, 4, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="inline-flex w-16 h-16 md:w-20 md:h-20 bg-emerald-600 rounded-full items-center justify-center shadow-lg shadow-emerald-600/30"
        >
          <CheckCircle2 size={40} className="text-white" strokeWidth={2.5} />
        </motion.div>
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tight">
          {isHi ? "भुगतान पूर्ण!" : "Payment Successful!"}
        </h2>
        <p className="text-slate-700 font-semibold text-sm md:text-base">
          {isHi
            ? "धन्यवाद! आपका भुगतान सफलतापूर्वक प्राप्त हुआ।"
            : "Thank you! Your payment has been received."}
        </p>
      </div>

      {/* Downloads Section */}
      <div className="space-y-3">
        {invoiceUrl && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={handleDownloadInvoice}
            className="w-full p-4 sm:p-5 rounded-2xl bg-blue-50/70 border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition-all flex items-center justify-between gap-4 group shadow-xs cursor-pointer text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
                <FileText size={22} />
              </div>
              <div>
                <p className="font-black text-slate-900 text-sm sm:text-base">
                  {isHi ? "GST इनवॉयस" : "GST Invoice"}
                </p>
                <p className="text-xs text-slate-600 font-bold mt-0.5">
                  {isHi ? "कर रसीद डाउनलोड करें" : "Download Tax Receipt"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-blue-700 font-black text-xs uppercase tracking-wider group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Download size={16} />
              <span className="hidden sm:inline">{isHi ? "डाउनलोड" : "Download"}</span>
            </div>
          </motion.button>
        )}
      </div>

      {/* Next step: KYC */}
      {onCompleteKyc && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="p-5 md:p-6 rounded-2xl bg-blue-50 border-2 border-blue-300 shadow-xs"
        >
          <p className="font-black text-slate-900 text-base md:text-lg mb-1">
            {isHi ? "अगला कदम: अपना केवाईसी पूरा करें" : "Next step: complete your KYC"}
          </p>
          <p className="text-sm text-slate-700 font-medium leading-relaxed mb-4">
            {isHi
              ? "आपकी बेसिक लिस्टिंग बन गई है। वेरिफिकेशन के लिए व्यावसायिक संचालन, आधार/पैन, दस्तावेज़, चेहरा सत्यापन और फोटो जमा करें। आप बाद में लॉगिन करके भी यह पूरा कर सकते हैं।"
              : "Your basic listing is created. Submit your business operations, Aadhaar/PAN, documents, face verification and photos for verification. You can also finish this later by logging in."}
          </p>
          <button
            type="button"
            onClick={onCompleteKyc}
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm uppercase tracking-wider shadow-md shadow-blue-600/30 transition-all cursor-pointer active:scale-95"
          >
            {isHi ? "केवाईसी पूरा करें" : "Complete KYC now"}
          </button>
        </motion.div>
      )}

      {/* Optional: Logistics Partner profile (only offered to Logistics-category signups) */}
      {isLogisticsBusiness && onCompleteLogisticsProfile && !logisticsOfferDismissed && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.27 }}
          className="p-5 md:p-6 rounded-2xl bg-teal-50 border-2 border-teal-300 shadow-xs"
        >
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shrink-0">
              <Truck size={20} />
            </div>
            <p className="font-black text-slate-900 text-base md:text-lg">
              {isHi
                ? "क्या आप अपनी लॉजिस्टिक्स पार्टनर प्रोफाइल भी पूरी करना चाहेंगे?"
                : "Would you also like to complete your Logistics Partner profile?"}
            </p>
          </div>
          <p className="text-sm text-slate-700 font-medium leading-relaxed mb-4">
            {isHi
              ? "अपनी सेवाएं, फ्लीट/वाहन क्षमता, कवरेज रूट, वेयरहाउस और दरें जोड़ें ताकि ग्राहक Pincode Partner पर आपसे सीधे शिपमेंट के लिए कोटेशन मांग सकें।"
              : "Add your services, fleet / vehicle capacity, coverage routes, warehouse details and pricing so customers can discover you and request shipment quotations on Pincode Partner."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onCompleteLogisticsProfile}
              className="flex-1 h-12 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm uppercase tracking-wider shadow-md shadow-teal-600/30 transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2"
            >
              {isHi ? "हाँ, प्रोफाइल पूरी करें" : "Yes, Complete Logistics Profile"} <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => setLogisticsOfferDismissed(true)}
              className="h-12 px-6 rounded-xl bg-white border-2 border-slate-200 text-slate-500 font-black text-xs uppercase tracking-wider hover:bg-slate-50 transition-all cursor-pointer"
            >
              {isHi ? "अभी नहीं" : "Skip for now"}
            </button>
          </div>
        </motion.div>
      )}

      {/* Certificate Coming Soon */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="p-5 md:p-6 rounded-2xl bg-amber-50/80 border-2 border-amber-200 shadow-xs"
      >
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
            <Mail size={22} />
          </div>
          <div>
            <p className="font-black text-slate-900 text-sm md:text-base mb-1">
              {isHi ? "प्रमाणपत्र और डिजिटल कार्ड जल्द आ रहे हैं" : "Certificate & Digital Card Coming Soon"}
            </p>
            <p className="text-sm text-slate-700 font-medium leading-relaxed">
              {isHi
                ? "आपका प्रमाणपत्र और आपका डिजिटल कार्ड जल्द ही उपलब्ध कराया जाएगा। केवाईसी जमा करने के बाद आपकी स्वीकृति 3 से 4 दिनों में हो जाएगी।"
                : "Your certificate and your digital card will be provided soon. After you submit your KYC, your approval is done within 3 to 4 days."}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Footer Message */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-center text-xs sm:text-sm font-semibold text-slate-600 px-4"
      >
        {isHi
          ? "आपका भुगतान प्राप्त हो गया है। इनवॉयस और केवाईसी पूरा करने का लिंक आपके ईमेल पर भेज दिया गया है। 🎉"
          : "Your payment is received. The invoice and the link to complete your KYC have been sent to your email. 🎉"}
      </motion.p>

      {/* Back to Home Button */}
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        onClick={handleBackToHome}
        className="w-full mt-4 h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm uppercase tracking-wider shadow-md shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
      >
        <Home size={18} />
        {isHi ? "होम पर जाएं" : "Back to Home"}
      </motion.button>
    </motion.div>
  );
};

export default StepPaymentSuccess;