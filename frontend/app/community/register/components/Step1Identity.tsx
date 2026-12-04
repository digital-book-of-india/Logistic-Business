
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, Mic, Globe, MapPin, Map, Plus, Search, X, CheckCircle2, Loader2, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RegistrationFormData, Language } from "./types";

// This site only onboards logistics & transportation businesses, so the
// category picker below only ever suggests logistics subcategories.
const POPULAR_CATEGORIES: string[] = [
    "Packers & Movers", "Truck Transportation", "Full Truck Load (FTL)", "LTL",
    "Supply Chain Management", "Multimodal Logistics", "Road Cargo Transportation",
    "Freight Forwarding", "International Shipping", "Cold Storage", "Warehouse & Storage",
    "Mini Truck Rental", "Industrial Goods Transportation", "Courier & Parcel",
    "Express Delivery", "Air Cargo", "Customs Clearance", "Railway Freight",
    "Container Transportation", "Last-Mile Delivery", "E-commerce Logistics",
    "Loading & Unloading", "Fleet Management",
];

interface IdentityStepProps {
    formData: RegistrationFormData;
    setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
    fieldErrors: Record<string, string | null>;
    language: Language;
    t: (key: string) => any;
    tc: (text: string) => string;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    handleKeyUp: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    handleBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    toggleVoiceInput: (fieldName: string) => void;
    isListening: boolean;
    listeningField: string | null;
    catSearchTerm: string;
    setCatSearchTerm: (val: string) => void;
    showCatSuggestions: boolean;
    setShowCatSuggestions: (val: boolean) => void;
    isCatLoading: boolean;
    googleCategories: any[];
    mainCategories: any[];
    catSuggestionRef: React.RefObject<HTMLDivElement>;
    areaInput: string;
    setAreaInput: (val: string) => void;
    addServiceArea: (val: string) => void;
    removeServiceArea: (val: string) => void;
    addServiceLocation: () => void;
    removeServiceLocation: (idx: number) => void;
    updateServiceLocation: (idx: number, field: string, val: string) => void;
    keywordInput: string;
    setKeywordInput: (val: string) => void;
    keywordSuggestions: any[];
    showKeywordSuggestions: boolean;
    setShowKeywordSuggestions: (val: boolean) => void;
    addKeyword: (val: string) => void;
    removeKeyword: (val: string) => void;
    mainSubcategories: any[];
    suggestionRef: React.RefObject<HTMLDivElement>;
}

const IdentityStep: React.FC<IdentityStepProps> = ({
    formData, setFormData, fieldErrors, language, t, tc,
    handleInputChange, handleKeyUp, handleBlur, toggleVoiceInput,
    isListening, listeningField, catSearchTerm, setCatSearchTerm,
    showCatSuggestions, setShowCatSuggestions, isCatLoading,
    googleCategories, mainCategories, catSuggestionRef,
    areaInput, setAreaInput, addServiceArea, removeServiceArea,
    addServiceLocation, removeServiceLocation, updateServiceLocation,
    keywordInput, setKeywordInput, keywordSuggestions,
    showKeywordSuggestions, setShowKeywordSuggestions,
    addKeyword, removeKeyword, mainSubcategories, suggestionRef
}) => {
    
    const reachTitle = formData.businessType === 'Product' ? (language === 'hi' ? 'उत्पाद पहुंच' : 'Product Reach') 
        : formData.businessType === 'Both' ? (language === 'hi' ? 'सेवा और उत्पाद पहुंच' : 'Service & Product Reach')
        : (language === 'hi' ? 'सेवा पहुंच' : 'Service Reach');

    const reachQuestion = formData.businessType === 'Product' ? (language === 'hi' ? 'आप अपने उत्पादों की आपूर्ति कहाँ करते हैं?' : 'Where do you supply your products?')
        : formData.businessType === 'Both' ? (language === 'hi' ? 'आप अपनी सेवाएँ या उत्पाद कहाँ देते हैं?' : 'Where do you serve your services or products?')
        : (language === 'hi' ? 'आप अपनी सेवाएँ कहाँ देते हैं?' : 'Where do you serve your services?');

    const reachAreaLabel = formData.businessType === 'Product' ? (language === 'hi' ? 'उत्पाद पहुंच क्षेत्र (पिनकोड, शहर या क्षेत्र)' : 'Product Reach Areas (Pincodes, Cities or Zones)')
        : formData.businessType === 'Both' ? (language === 'hi' ? 'सेवा और उत्पाद क्षेत्र (पिनकोड, शहर या क्षेत्र)' : 'Service & Product Areas (Pincodes, Cities or Zones)')
        : (language === 'hi' ? 'सेवा क्षेत्र (पिनकोड, शहर या क्षेत्र)' : 'Service Areas (Pincodes, Cities or Zones)');

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 pb-10">
            <div className="flex items-center gap-3 mb-8">
                <Building2 className="text-blue-600 w-8 h-8" />
                <h2 className="text-2xl font-bold text-slate-900 pr-24 sm:pr-0">{t('stepTitles.identity')}</h2>
            </div>
            
            <div className="space-y-4">
                {/* Business Name */}
                <div className="grid gap-2">
                    <Label className="text-slate-500">{t('labels.businessName')} <span className="text-red-500">*</span></Label>
                    <div className="relative group/mic">
                        <Input name="businessName" value={formData.businessName} onChange={handleInputChange} onKeyUp={handleKeyUp} onBlur={handleBlur} placeholder={t('placeholders.legalName')} className="bg-white border-slate-200 text-slate-900 shadow-sm focus-visible:ring-blue-600/50 pr-10 h-14" required />
                        <button type="button" onClick={() => toggleVoiceInput('businessName')} className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${isListening && listeningField === 'businessName' ? 'text-blue-600 animate-pulse scale-110' : 'text-slate-500 hover:text-blue-600'}`}>
                            <Mic size={18} />
                        </button>
                    </div>
                    {fieldErrors.businessName && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.businessName}</p>}
                </div>

                {/* Brand Name */}
                <div className="grid gap-2">
                    <Label className="text-slate-500">{t('labels.brandName')} <span className="text-red-500">*</span></Label>
                    <div className="relative group/mic">
                        <Input name="brandName" value={formData.brandName} onChange={handleInputChange} onKeyUp={handleKeyUp} onBlur={handleBlur} placeholder={t('placeholders.tradingName')} className="bg-white border-slate-200 text-slate-900 shadow-sm focus-visible:ring-blue-600/50 pr-10 h-14" />
                        <button type="button" onClick={() => toggleVoiceInput('brandName')} className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${isListening && listeningField === 'brandName' ? 'text-blue-600 animate-pulse scale-110' : 'text-slate-500 hover:text-blue-600'}`}>
                            <Mic size={18} />
                        </button>
                    </div>
                    {fieldErrors.brandName && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.brandName}</p>}
                </div>

                {/* Establishment Year / Month / Quarter & Business Type */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label className="text-slate-500">{t('labels.establishmentYear')} <span className="text-red-500">*</span></Label>
                        <div className="grid grid-cols-2 gap-3">
                            <Input name="establishmentYear" type="number" value={formData.establishmentYear} onChange={handleInputChange} placeholder="e.g. 2015" className="bg-white border-slate-200 text-slate-900 shadow-sm focus-visible:ring-blue-600/50 h-14" required />
                            <Select value={formData.establishmentMonth || ""} onValueChange={(val) => setFormData(prev => ({ ...prev, establishmentMonth: val }))}>
                                <SelectTrigger className="bg-white border-slate-200 text-slate-900 shadow-sm focus:ring-blue-600/50 h-14 rounded-md">
                                    <SelectValue placeholder={language === 'hi' ? "महीना" : "Month"} />
                                </SelectTrigger>
                                <SelectContent className="bg-white border-slate-200 text-slate-900 shadow-sm z-[110] max-h-64">
                                    {[
                                        { v: '01', en: 'January', hi: 'जनवरी' }, { v: '02', en: 'February', hi: 'फरवरी' },
                                        { v: '03', en: 'March', hi: 'मार्च' }, { v: '04', en: 'April', hi: 'अप्रैल' },
                                        { v: '05', en: 'May', hi: 'मई' }, { v: '06', en: 'June', hi: 'जून' },
                                        { v: '07', en: 'July', hi: 'जुलाई' }, { v: '08', en: 'August', hi: 'अगस्त' },
                                        { v: '09', en: 'September', hi: 'सितंबर' }, { v: '10', en: 'October', hi: 'अक्टूबर' },
                                        { v: '11', en: 'November', hi: 'नवंबर' }, { v: '12', en: 'December', hi: 'दिसंबर' },
                                    ].map(m => (
                                        <SelectItem key={m.v} value={m.v}>{language === 'hi' ? m.hi : m.en}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center gap-2 min-h-[16px]">
                            {formData.establishmentMonth && (
                                <span className="text-[10px] font-black uppercase tracking-widest text-blue-600/80 bg-blue-600/10 border border-blue-600/20 px-2 py-0.5 rounded">
                                    {language === 'hi' ? 'तिमाही' : 'Quarter'}: Q{Math.ceil(parseInt(formData.establishmentMonth, 10) / 3)}
                                </span>
                            )}
                            {fieldErrors.establishmentYear && <p className="text-red-400 text-xs font-medium">{fieldErrors.establishmentYear}</p>}
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label className="text-slate-500">{t('labels.businessType')} <span className="text-red-500">*</span></Label>
                        <Select value={formData.businessType} onValueChange={(val) => setFormData(prev => ({ ...prev, businessType: val }))}>
                            <SelectTrigger className="bg-white border-slate-200 text-slate-900 shadow-sm focus:ring-blue-600/50 h-14 rounded-md">
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-slate-200 text-slate-900 shadow-sm z-[110]">
                                <SelectItem value="Service">{language === 'hi' ? "सेवा (Service)" : "Service"}</SelectItem>
                                <SelectItem value="Product">{language === 'hi' ? "उत्पाद (Product)" : "Product"}</SelectItem>
                                <SelectItem value="Both">{t('labels.bothType')}</SelectItem>
                            </SelectContent>
                        </Select>
                        {fieldErrors.businessType && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.businessType}</p>}
                    </div>
                </div>

                {/* Annual turnover: the plans are priced by turnover */}
                <div className="grid gap-2">
                    <Label className="text-slate-500">{t('labels.annualTurnover')} <span className="text-red-500">*</span></Label>
                    <Select value={formData.annualTurnover || ""} onValueChange={(val) => setFormData(prev => ({ ...prev, annualTurnover: val }))}>
                        <SelectTrigger className="bg-white border-slate-200 text-slate-900 shadow-sm focus:ring-blue-600/50 h-14 rounded-md">
                            <SelectValue placeholder={language === 'hi' ? "वार्षिक टर्नओवर चुनें" : "Select your annual turnover"} />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-slate-200 text-slate-900 shadow-sm z-[110]">
                            {[
                                { value: 'Up to ₹20 lakh', hi: '₹20 लाख तक' },
                                { value: '₹20 lakh to ₹40 lakh', hi: '₹20 लाख से ₹40 लाख' },
                                { value: '₹40 lakh to ₹10 crore', hi: '₹40 लाख से ₹10 करोड़' },
                                { value: '₹10 crore to ₹100 crore', hi: '₹10 करोड़ से ₹100 करोड़' },
                                { value: '₹100 crore to ₹500 crore', hi: '₹100 करोड़ से ₹500 करोड़' },
                                { value: 'Above ₹500 crore', hi: '₹500 करोड़ से ऊपर' },
                                { value: 'Not applicable (utility)', hi: 'लागू नहीं (यूटिलिटी)' },
                            ].map((o) => (
                                <SelectItem key={o.value} value={o.value}>{language === 'hi' ? o.hi : o.value}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {fieldErrors.annualTurnover && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.annualTurnover}</p>}
                </div>

                {/* Nature of Business / Deals */}
                <div className="grid gap-2">
                    <Label className="text-slate-500">{language === 'hi' ? "व्यवसाय की प्रकृति (Nature of Deals)" : "Nature of Business / Deals"} <span className="text-red-500">*</span></Label>
                    <div className="flex flex-wrap gap-2">
                        {[
                            { en: 'Raw material seller', hi: 'कच्चा माल विक्रेता' },
                            { en: 'Manufacturer', hi: 'निर्माता' },
                            { en: 'Wholesaler', hi: 'थोक विक्रेता' },
                            { en: 'Distributor', hi: 'वितरक' },
                            { en: 'Trader', hi: 'व्यापारी' },
                            { en: 'Retailer', hi: 'खुदरा विक्रेता' },
                            { en: 'Other', hi: 'अन्य' }
                        ].map((deal) => {
                            const isSelected = formData.natureOfBusiness.includes(deal.en);
                            return (
                                <button
                                    key={deal.en}
                                    type="button"
                                    onClick={() => {
                                        setFormData(prev => ({
                                            ...prev,
                                            natureOfBusiness: isSelected 
                                                ? prev.natureOfBusiness.filter(n => n !== deal.en)
                                                : [...prev.natureOfBusiness, deal.en]
                                        }));
                                    }}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border ${
                                        isSelected 
                                            ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20' 
                                            : 'bg-white border-slate-300 text-slate-700 hover:border-blue-600 hover:text-blue-700'
                                    }`}
                                >
                                    {language === 'hi' ? deal.hi : deal.en}
                                </button>
                            );
                        })}
                    </div>
                    {formData.natureOfBusiness.includes('Other') && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-2">
                            <Input
                                placeholder={language === 'hi' ? "अपने व्यवसाय की प्रकृति दर्ज करें" : "Enter your nature of business"}
                                value={formData.customNatureOfBusiness}
                                onChange={(e) => setFormData(prev => ({ ...prev, customNatureOfBusiness: e.target.value }))}
                                className="bg-white border-slate-200 text-slate-900 shadow-sm focus-visible:ring-blue-600/50 h-12"
                            />
                        </motion.div>
                    )}
                    {fieldErrors.natureOfBusiness && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.natureOfBusiness}</p>}
                </div>

                {/* Target Market (B2B / B2C / D2C) */}
                <div className="grid gap-2 pt-4 border-t border-white/5">
                    <Label className="text-slate-500">{language === 'hi' ? "लक्षित बाज़ार (Target Market)" : "Target Market"} <span className="text-red-500">*</span></Label>
                    <div className="flex flex-wrap gap-3 mt-1">
                        {[
                            { id: 'B2B', en: 'B2B (Business to Business)', hi: 'B2B (व्यवसाय से व्यवसाय)' },
                            { id: 'B2C', en: 'B2C (Business to Consumer)', hi: 'B2C (व्यवसाय से उपभोक्ता)' },
                            { id: 'D2C', en: 'D2C (Direct to Consumer)', hi: 'D2C (सीधे उपभोक्ता तक)' }
                        ].map((market) => {
                            const isSelected = formData.targetMarket.includes(market.id);
                            return (
                                <button
                                    key={market.id}
                                    type="button"
                                    onClick={() => {
                                        setFormData(prev => ({
                                            ...prev,
                                            targetMarket: isSelected 
                                                ? prev.targetMarket.filter(m => m !== market.id)
                                                : [...prev.targetMarket, market.id]
                                        }));
                                    }}
                                    className={`px-6 py-4 rounded-2xl flex-1 flex flex-col items-center gap-2 border transition-all ${
                                        isSelected 
                                            ? 'bg-blue-50 border-blue-600 shadow-lg shadow-blue-600/20' 
                                            : 'bg-white border-slate-300 text-slate-700 hover:border-blue-600'
                                    }`}
                                >
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                                        isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                                    }`}>
                                        <Users size={20} className={isSelected ? 'text-white' : 'text-slate-600'} />
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-widest text-center ${
                                        isSelected ? 'text-blue-600' : 'text-slate-700'
                                    }`}>
                                        {language === 'hi' ? market.hi : market.en}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    {fieldErrors.targetMarket && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.targetMarket}</p>}
                    <p className="text-[11px] text-slate-600 italic mt-1">
                        {language === 'hi' ? "आप दोनों भी चुन सकते हैं यदि आपका व्यवसाय दोनों क्षेत्रों में कार्य करता है।" : "You can select both if your business serves both segments."}
                    </p>
                </div>

                {/* --- SERVICE REACH SECTION --- */}
                <div className="pt-8 border-t border-slate-200 mt-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-blue-600/10 flex items-center justify-center">
                            <Globe className="text-blue-600 w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 uppercase tracking-wider">{reachTitle}</h3>
                            <p className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">{reachQuestion}</p>
                        </div>
                    </div>

                    {/* Global Reach Selection */}
                    <div className="grid gap-4">
                        <div className="grid grid-cols-3 gap-3">
                            {['Local', 'PAN India', 'International'].map((option) => (
                                <button key={option} type="button" onClick={() => setFormData(prev => ({ ...prev, isServiceGlobal: option }))} className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 group ${formData.isServiceGlobal === option ? 'bg-blue-600/20 border-blue-600 shadow-lg shadow-blue-600/20' : 'bg-slate-50 border-slate-200 hover:border-slate-200'}`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${formData.isServiceGlobal === option ? 'bg-blue-600 text-white' : 'bg-slate-50 text-white group-hover:text-white'}`}>
                                        {option === 'Local' && <MapPin size={20} className="text-slate-500" />}
                                        {option === 'PAN India' && <Map size={20} className="text-slate-500" />}
                                        {option === 'International' && <Globe size={20} className="text-slate-500" />}
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${formData.isServiceGlobal === option ? 'text-blue-600' : 'text-slate-600'}`}>
                                        {option}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Reach Areas (Pincodes / Zones) */}
                    <div className="grid gap-4">
                        <Label className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">{reachAreaLabel}</Label>
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Input value={areaInput} onChange={(e) => setAreaInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addServiceArea(areaInput); setAreaInput(""); } }} placeholder="Type Pincode, Zone (e.g. NCR) or City..." className="bg-slate-50 border-slate-200 text-slate-900 h-12" />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                        <Search className="w-4 h-4 text-slate-500" />
                                    </div>
                                </div>
                                <Button type="button" onClick={() => { addServiceArea(areaInput); setAreaInput(""); }} className="h-12 bg-blue-600/20 border border-blue-600/30 text-blue-600 hover:bg-blue-600 hover:text-white font-bold px-4">
                                    <Plus size={18} />
                                </Button>
                            </div>

                            {/* Popular Quick Select Chips */}
                            <div className="flex flex-wrap gap-2">
                                {['East Delhi', 'West Delhi', 'North Delhi', 'South Delhi', 'Delhi', 'Delhi-NCR', 'Gurgaon', 'Noida', 'PAN India', 'Global'].map((zone) => (
                                    <button key={zone} type="button" onClick={() => addServiceArea(zone)} className="px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-[9px] font-bold text-slate-600 hover:border-blue-600 hover:text-blue-600 transition-all uppercase tracking-tighter">
                                        + {zone}
                                    </button>
                                ))}
                            </div>

                            {/* Selected Areas Tags */}
                            {formData.serviceAreas.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-4 bg-blue-600/5 rounded-2xl border border-blue-600/10">
                                    {formData.serviceAreas.map((area) => (
                                        <Badge key={area} variant="secondary" className="bg-blue-600/20 text-blue-600 border-blue-600/30 px-3 py-1.5 flex items-center gap-2 animate-in zoom-in duration-300">
                                            {area}
                                            <X size={14} className="cursor-pointer hover:text-slate-900" onClick={() => removeServiceArea(area)} />
                                        </Badge>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Specific Operational Presence */}
                    <div className="grid gap-4 pt-6 border-t border-white/5">
                        <div className="flex items-center justify-between">
                            <div>
                                <Label className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">{language === 'hi' ? 'विशिष्ट परिचालन स्थल (वैकल्पिक)' : 'Specific operational sites (Optional)'}</Label>
                                <p className="text-[9px] text-slate-600 italic">{language === 'hi' ? 'यदि आपके पास कहीं और गोदाम, वेयरहाउस या कार्यालय है तो उल्लेख करें।' : 'Mention if you have a Godown, Warehouse, or Office elsewhere.'}</p>
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={addServiceLocation} className="border-blue-600/30 bg-blue-600 text-white hover:bg-blue-600/80 h-8 text-[9px] font-black uppercase tracking-widest px-3">
                                <Plus size={14} className="mr-1 text-white" /> {language === 'hi' ? 'साइट जोड़ें' : 'Add Site'}
                            </Button>
                        </div>
                        
                        <div className="space-y-4 mt-2">
                            {formData.serviceLocations.map((loc, idx) => (
                                <motion.div key={idx} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 relative group hover:border-blue-600/20 transition-all">
                                    <button type="button" onClick={() => removeServiceLocation(idx)} className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition-colors">
                                        <X size={16} />
                                    </button>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label className="text-[9px] uppercase text-slate-600 font-bold tracking-widest">Site Type</Label>
                                            <Select value={loc.locationType} onValueChange={(val) => updateServiceLocation(idx, 'locationType', val)}>
                                                <SelectTrigger className="bg-white border-white/5 text-slate-900 h-10 rounded-xl">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="bg-white border-slate-200 text-slate-900 shadow-sm">
                                                    <SelectItem value="Office">Office</SelectItem>
                                                    <SelectItem value="Warehouse">Warehouse</SelectItem>
                                                    <SelectItem value="Godown">Godown</SelectItem>
                                                    <SelectItem value="Store">Store/Shop</SelectItem>
                                                    <SelectItem value="Home">Home-based</SelectItem>
                                                    <SelectItem value="Other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label className="text-[9px] uppercase text-slate-600 font-bold tracking-widest">City</Label>
                                            <Input value={loc.city} onChange={(e) => updateServiceLocation(idx, 'city', e.target.value)} placeholder="e.g. New Delhi" className="bg-white border-white/5 text-slate-900 h-10 rounded-xl" />
                                        </div>
                                    </div>
                                    <div className="grid gap-2 mt-4">
                                        <Label className="text-[9px] uppercase text-slate-600 font-bold tracking-widest">Full Address / Specific Place Info</Label>
                                        <Textarea value={loc.address} onChange={(e) => updateServiceLocation(idx, 'address', e.target.value)} placeholder="Enter full address of this site..." className="bg-white border-white/5 text-slate-900 min-h-[60px] rounded-xl text-xs" />
                                    </div>
                                </motion.div>
                            ))}
                            {formData.serviceLocations.length === 0 && (
                                <div className="text-center py-6 border border-dashed border-white/5 rounded-2xl bg-slate-50">
                                    <p className="text-[10px] text-slate-500 italic font-medium uppercase tracking-widest">No extra operational sites added</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Business Category */}
                <div className="grid gap-2 pt-8 border-t border-slate-200">
                    <Label className="text-slate-500">{t('labels.businessCategory')} <span className="text-red-500">*</span></Label>
                    <div className="relative" ref={catSuggestionRef}>
                        {!formData.isCustomCategory ? (
                            <div className="relative group/mic">
                                <Input value={catSearchTerm} onChange={(e) => { setCatSearchTerm(e.target.value); setShowCatSuggestions(true); setFormData(prev => ({ ...prev, businessCategory: e.target.value })); }} onKeyUp={handleKeyUp} onBlur={handleBlur} name="catSearchTerm" onFocus={() => setShowCatSuggestions(true)} placeholder={t('placeholders.categorySearch')} className="bg-white border-slate-200 text-slate-900 shadow-sm focus-visible:ring-blue-600/50 pr-20 h-12" />
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 gap-2">
                                    <button type="button" onClick={() => toggleVoiceInput('catSearchTerm')} className={`transition-colors ${isListening && listeningField === 'catSearchTerm' ? 'text-blue-600 animate-pulse' : 'text-slate-500 hover:text-blue-600'}`}>
                                        <Mic className="w-4 h-4" />
                                    </button>
                                    <div className="w-[1px] h-4 bg-slate-100" />
                                    {isCatLoading ? <Loader2 className="w-4 h-4 animate-spin text-blue-600" /> : <Search className="w-4 h-4 text-slate-600" />}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {formData.customCategoryName && (
                                    <div className="flex items-center gap-2 bg-blue-600/20 border border-blue-600/30 px-3 py-2 rounded-lg w-fit animate-in fade-in zoom-in duration-300">
                                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                                        <span className="text-slate-900 font-bold text-sm">{formData.customCategoryName}</span>
                                        <button type="button" onClick={() => setFormData(prev => ({ ...prev, customCategoryName: "" }))} className="hover:text-red-400 transition-colors ml-1">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                )}
                                <div className="flex items-center gap-3">
                                    <div className="relative flex-1 group/mic">
                                        <Input name="customCategoryName" value={formData.customCategoryName} onChange={handleInputChange} placeholder={language === 'hi' ? "अपनी श्रेणी का नाम यहाँ लिखें..." : "Type your category name here..."} className="bg-blue-600/5 border-blue-600/30 text-white focus-visible:ring-blue-600/50 pr-10 h-14 font-bold text-lg" autoFocus />
                                        <button type="button" onClick={() => toggleVoiceInput('customCategoryName')} className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${isListening && listeningField === 'customCategoryName' ? 'text-blue-600 animate-pulse' : 'text-slate-500 hover:text-blue-600'}`}>
                                            <Mic size={18} />
                                        </button>
                                    </div>
                                    <Button type="button" variant="outline" onClick={() => { setFormData(prev => ({ ...prev, isCustomCategory: false, customCategoryName: "" })); setCatSearchTerm(""); }} className="h-14 border-slate-200 hover:bg-slate-50 text-slate-600">
                                        {language === 'hi' ? "वापस खोजें" : "Back to Search"}
                                    </Button>
                                </div>
                                <p className="text-[10px] text-blue-600/70 font-black uppercase tracking-widest bg-blue-600/10 px-3 py-1.5 rounded-lg border border-blue-600/20 w-fit">
                                    {language === 'hi' ? "सूचना: यह श्रेणी एडमिन द्वारा सत्यापित की जाएगी" : "Note: This category will be verified by admin"}
                                </p>
                            </div>
                        )}
                        {fieldErrors.businessCategory && !formData.isCustomCategory && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.businessCategory}</p>}
                        
                        <AnimatePresence>
                            {showCatSuggestions && (catSearchTerm.length > 0 || mainCategories.length > 0) && (
                                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute z-[100] w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-2xl backdrop-blur-xl max-h-[400px] overflow-y-auto scrollbar-hide overflow-x-hidden">
                                    {(() => {
                                        const term = catSearchTerm.trim().toLowerCase();
                                        const popular = POPULAR_CATEGORIES.filter((c) => !term || c.toLowerCase().includes(term)).slice(0, term ? 8 : 14);
                                        if (popular.length === 0) return null;
                                        return (
                                            <div className="p-2 border-b border-slate-100 bg-amber-50/40">
                                                <div className="px-3 py-1 text-[10px] font-black uppercase tracking-widest text-amber-600">POPULAR CATEGORIES</div>
                                                <div className="flex flex-wrap gap-2 px-3 py-2">
                                                    {popular.map((name) => (
                                                        <button
                                                            key={name}
                                                            type="button"
                                                            onClick={() => { setFormData(prev => ({ ...prev, isCustomCategory: false, businessCategory: name, subcategory: [] })); setCatSearchTerm(name); setShowCatSuggestions(false); }}
                                                            className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[12.5px] font-bold text-slate-700 shadow-sm hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors"
                                                        >
                                                            {name}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })()}
                                    {googleCategories.length > 0 && (
                                        <div className="p-2 border-b border-white/5">
                                            <div className="px-3 py-1 text-[10px] font-black uppercase tracking-widest text-blue-600">GOOGLE CATEGORIES</div>
                                            {googleCategories.map((cat) => (
                                                <div key={cat._id} onClick={() => { setFormData(prev => ({ ...prev, isCustomCategory: false, businessCategory: cat.name, subcategory: [] })); setCatSearchTerm(cat.name); setShowCatSuggestions(false); }} className="px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-3 rounded-lg">
                                                    <Plus className="w-4 h-4 text-blue-600" />
                                                    <span className="text-slate-900 font-medium">{tc(cat.name)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="p-2">
                                        <div className="px-3 py-1 text-[10px] font-black uppercase tracking-widest text-blue-600">MAIN CATEGORIES</div>
                                        {mainCategories.filter(c => c.name.toLowerCase().includes(catSearchTerm.toLowerCase())).slice(0, 15).map((cat) => (
                                            <div key={cat._id} onClick={() => { setFormData(prev => ({ ...prev, isCustomCategory: false, businessCategory: cat.name, subcategory: [] })); setCatSearchTerm(cat.name); setShowCatSuggestions(false); }} className="px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-3 rounded-lg">
                                                <Plus className="w-4 h-4 text-blue-600" />
                                                <span className="text-slate-900 font-medium">{tc(cat.name)}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {catSearchTerm.trim() && (
                                        <div onClick={() => { setFormData(prev => ({ ...prev, isCustomCategory: true, customCategoryName: catSearchTerm })); setShowCatSuggestions(false); }} className="p-4 border-t border-white/5 hover:bg-slate-50 cursor-pointer flex items-center gap-3 transition-colors bg-blue-600/10">
                                            <Plus className="w-4 h-4 text-blue-600" />
                                            <span className="text-slate-900 text-sm">Add "{catSearchTerm}" as Custom Category</span>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>


                </div>

                {/* Business Description */}
                <div className="grid gap-2">
                    <Label className="text-slate-500">{t('labels.businessDescription')} <span className="text-red-500">*</span></Label>
                    <div className="relative group/mic">
                        <Textarea name="description" value={formData.description} onChange={handleInputChange} onKeyUp={handleKeyUp} onBlur={handleBlur} placeholder={t('placeholders.aboutSection')} className="bg-slate-50 border-slate-200 text-slate-900 min-h-[100px] pr-10" />
                        <button type="button" onClick={() => toggleVoiceInput('description')} className={`absolute right-3 top-4 transition-colors ${isListening && listeningField === 'description' ? 'text-blue-600 animate-pulse' : 'text-slate-500 hover:text-blue-600'}`}>
                            <Mic size={18} />
                        </button>
                    </div>
                    <div className="flex items-center justify-between mt-1 ml-1">
                        {fieldErrors.description ? (
                            <p className="text-red-400 text-xs font-medium">{fieldErrors.description}</p>
                        ) : (
                            <p className="text-slate-700 text-[11px] italic">
                                {language === 'hi' ? 'न्यूनतम 50 अक्षर आवश्यक' : 'Minimum 50 characters required'}
                            </p>
                        )}
                        <p className={`text-[11px] font-bold shrink-0 pl-2 ${formData.description.trim().length < 50 ? 'text-slate-700' : 'text-blue-600'}`}>
                            {formData.description.trim().length}/50
                        </p>
                    </div>
                </div>

                {/* Keywords */}
                <div className="grid gap-2">
                    <Label className="text-slate-500">{t('labels.keywords')} <span className="text-red-500">*</span></Label>
                    <div className="space-y-3">
                        <div className="flex flex-wrap gap-2 min-h-[40px] p-2 rounded-lg bg-slate-50 border border-slate-200">
                            {formData.keywords ? formData.keywords.split(',').map((tag, idx) => (
                                <Badge key={idx} variant="secondary" className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-600 border-blue-600/20 flex items-center gap-1 py-1 px-3 group">
                                    {tag.trim()}
                                    <X className="w-3 h-3 cursor-pointer group-hover:text-red-400 transition-colors" onClick={() => removeKeyword(tag.trim())} />
                                </Badge>
                            )) : <span className="text-slate-600 text-xs italic p-1">{language === 'hi' ? 'बेहतर पहुंच के लिए कीवर्ड जोड़ें...' : 'Add keywords for better reach...'}</span>}
                        </div>
                        {fieldErrors.keywords && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.keywords}</p>}
                        {fieldErrors.subcategory && <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{fieldErrors.subcategory}</p>}
                        
                        <div className="relative" ref={suggestionRef}>
                            <div className="relative group/mic">
                                <Input value={keywordInput} onChange={(e) => setKeywordInput(e.target.value)} onFocus={() => setShowKeywordSuggestions(true)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addKeyword(keywordInput); setKeywordInput(""); } }} placeholder={t('placeholders.keywordType')} className="bg-slate-50 border-slate-200 text-slate-900 pr-20 h-12" />
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                    {keywordInput.trim() && (
                                        <button type="button" onClick={() => { addKeyword(keywordInput); setKeywordInput(""); }} className="bg-blue-600 hover:bg-blue-600/90 text-white rounded-full p-1 transition-colors">
                                            <Plus size={14} />
                                        </button>
                                    )}
                                    <button type="button" onClick={() => toggleVoiceInput('keywordInput')} className={`transition-colors ${isListening && listeningField === 'keywordInput' ? 'text-blue-600 animate-pulse' : 'text-slate-500 hover:text-blue-600'}`}>
                                        <Mic size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Subcategories (Moved here) */}
                    {!formData.isCustomCategory && mainSubcategories && mainSubcategories.length > 0 && (
                        <div className="grid gap-2 pt-2 border-t border-white/5 mt-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-blue-600/70">Suggested Tags / Subcategories (Select to add)</Label>
                            <div className="flex flex-wrap gap-2">
                                {mainSubcategories.map((sub: any, idx: number) => {
                                    const isSelected = formData.subcategory && formData.subcategory.includes(sub.name);
                                    return (
                                        <button
                                            key={sub._id || sub.name || idx}
                                            type="button"
                                            onClick={() => {
                                                if (isSelected) {
                                                    removeKeyword(sub.name);
                                                } else {
                                                    addKeyword(sub.name);
                                                }
                                            }}
                                            className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-all flex items-center gap-2 ${
                                                isSelected 
                                                ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20' 
                                                : 'bg-white border-slate-300 text-slate-700 hover:border-blue-600 hover:text-blue-700'
                                            }`}
                                        >
                                            {isSelected && <CheckCircle2 className="w-3 h-3" />}
                                            {tc(sub.name)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default IdentityStep;
