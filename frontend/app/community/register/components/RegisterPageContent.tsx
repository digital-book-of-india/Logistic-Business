"use client";
import { setEncryptedItem, getDecryptedItem, getDecryptedJSON, removeEncryptedItem } from "@/lib/storage";


import { useState, useEffect, Suspense, useRef, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
const DigitalVisitingCard = dynamic(() => import("./DigitalVisitingCard"));

import { motion, AnimatePresence } from "framer-motion";
import {
    Clock, ShieldCheck, Image as ImageIcon, Users,
    ChevronRight, ChevronLeft, CheckCircle2, AlertCircle,
    LogIn, Home
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RegistrationFormData, Language } from "./types";
import { saveImageToDB, saveImagesToDB, loadFileFromBase64 } from "./imagePersistence";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
// Modular Step Components
import StepPhoneVerification from "./StepPhoneVerification";
import Step1Identity from "./Step1Identity";
import Step2Location from "./Step2Location";
import Step3Operations from "./Step3Operations";
import Step4Verification from "./Step4Verification";
import StepAdditionalDocs from "./StepAdditionalDocs";
const StepFaceVerification = dynamic(() => import("./StepFaceVerification"));
import Step5Gallery from "./Step5Gallery";
import Step6Community from "./Step6Community";
const StepVictoryPreview = dynamic(() => import("./StepVictoryPreview"));
const StepCertificateSuccess = dynamic(() => import("./StepCertificateSuccess"));
const StepPaymentSuccess = dynamic(() => import("./StepPaymentSuccess"));
import StepRegistrationMode from "./StepRegistrationMode";
import { Lock, HelpCircle, MessageCircle } from "lucide-react";


const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (typeof window === "undefined") return resolve(false);
        if ((window as any).Razorpay) return resolve(true);
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};
import { TRANSLATIONS, STEPS as steps } from "./translations";

// Detects a Logistics-category registration so we can offer the optional
// Logistics Partner profile right after Step 9 (payment) completes, without
// touching the category list itself — admins don't need a special flag for it.
const isLogisticsCategorySelection = (formData: Partial<RegistrationFormData>): boolean => {
    const haystack = [
        formData.businessCategory,
        formData.customCategoryName,
        ...((formData.subcategory as string[]) || [])
    ].filter(Boolean).join(' ').toLowerCase();
    return haystack.includes('logistic') || haystack.includes('transport') || haystack.includes('courier') || haystack.includes('packers') || haystack.includes('mover') || haystack.includes('freight') || haystack.includes('shifting');
};

// Verhoeff Algorithm for Aadhaar Validation
const d_verhoeff = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
];
const p_verhoeff = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
];
const inv_verhoeff = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

const validateAadhaar = (aadhaar: string) => {
    if (!aadhaar || aadhaar.length !== 12) return false;
    let c = 0;
    const invertedArray = aadhaar.split('').map(Number).reverse();
    for (let i = 0; i < invertedArray.length; i++) {
        c = d_verhoeff[c][p_verhoeff[(i % 8)][invertedArray[i]]];
    }
    return (c === 0);
};

import { PLAN_FAMILIES, planKey, isPlanKey, cycleOf, familyOf, familyInfo, priceOf, withGst, type PlanKey } from "@/lib/plans";
import { reverseGeocode } from "@/lib/mappls-client";

// The plans come from lib/plans.ts, which mirrors backend/config/plans.js. Base prices are GST-exclusive; 18% GST is added on top.
const planLabelOf = (key: PlanKey) => `${familyInfo(familyOf(key)).title} (${cycleOf(key) === 'yearly' ? 'Yearly' : 'Monthly'})`;

export default function RegisterPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const isUpdateMode = searchParams.get("mode") === "update";
    // Two-phase registration: Identity + Contact -> payment -> "Complete your KYC" (steps 3-8)
    const isKycMode = searchParams.get("mode") === "kyc";
    const planParam = searchParams.get("plan");
    const [selectedPlan, setSelectedPlan] = useState<PlanKey>(isPlanKey(planParam) ? planParam : 'micro_yearly');
    const priceFor = (key: PlanKey) => withGst(priceOf(familyOf(key), cycleOf(key)));
    const planPricing = priceFor(selectedPlan);
    const planOptions = PLAN_FAMILIES.flatMap((f) =>
        (['monthly', 'yearly'] as const).map((cycle) => {
            const key = planKey(f.family, cycle);
            return {
                key,
                family: f.family,
                name: f.name,
                title: f.title,
                cycle,
                label: planLabelOf(key),
                months: cycle === 'yearly' ? 12 : 1,
                eligibility: f.eligibility,
                ...priceFor(key),
            };
        })
    );
    // Registration starts with the plan. Opened with no plan chosen (any "Register Your Business" button), the person is sent
    // to the plans page first and comes back here with the plan they picked. KYC, update and the DigiLocker return skip this.
    // (The plan is remembered in this browser tab only so the DigiLocker return can keep it.)
    useEffect(() => {
        let saved: string | null = null;
        try { saved = sessionStorage.getItem("dbi_reg_plan"); } catch { /* storage blocked: no remembered plan */ }
        if (isPlanKey(planParam)) {
            try { sessionStorage.setItem("dbi_reg_plan", planParam); } catch { /* ignore */ }
            return;
        }
        if (isUpdateMode || isKycMode) return;
        // coming back from DigiLocker the person is mid-registration: keep the plan they had chosen
        if (searchParams.get("digilocker")) { if (isPlanKey(saved)) setSelectedPlan(saved); return; }
        // any other visit with no plan: ask for the plan first, every time
        router.replace("/mapping-plans?from=register");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const formContainerRef = useRef<HTMLDivElement>(null);

    const [currentStep, setCurrentStep] = useState(1);
    const [registrationMode, setRegistrationMode] = useState<'pending' | 'self' | 'assisted'>('pending');
    const [isPersistenceLoaded, setIsPersistenceLoaded] = useState(false);
    const [language, setLanguage] = useState<'en' | 'hi'>('en');
    const [pageLoading, setPageLoading] = useState(true);
    const [kycSubmitted, setKycSubmitted] = useState(false);
    const [isPhoneVerified, setIsPhoneVerified] = useState(false);
    const [files, setFiles] = useState<{ [key: string]: File | File[] | null }>({
        aadhaarCard: null,
        aadhaarBack: null,
        ownerIdentityProof: null,
        establishmentProof: null,
        gstProof: null,
        msmeCertificate: null,
        panCard: null,
        electricityBill: null,
        coverImage: null,
        gallery: null,
        catalog: null
    });

    // Default business hours
    const initialBusinessHours = {
        monday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        tuesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        wednesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        thursday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        friday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        saturday: { isOpen: true, slots: [{ open: "09:00", close: "13:00" }] },
        sunday: { isOpen: false, slots: [{ open: "00:00", close: "00:00" }] },
    };

    // Default form data
    const defaultFormData = {
        businessName: "",
        brandName: "",
        establishmentYear: "",
        annualTurnover: "",
        establishmentMonth: "",
        businessType: "Service",
        natureOfBusiness: [] as string[],
        customNatureOfBusiness: "",
        targetMarket: [] as string[],
        businessCategory: "",
        subcategory: [] as string[],
        description: "",
        keywords: "",
        isServiceGlobal: "Local" as string,
        serviceAreas: [] as string[],
        serviceLocations: [] as { locationType: string; city: string; address: string }[],
        gpsCoordinates: { lat: 28.6139, lng: 77.2090, address: "" },
        registeredOfficeAddress: "",
        state: "",
        city: "",
        pincode: "",
        landmark: "",
        fullAddress: "",
        primaryContactNumber: "",
        secondaryContactNumber: "",
        password: "",
        confirmPassword: "",
        officialWhatsAppNumber: "",
        officialEmailAddress: "",
        businessHours: initialBusinessHours,
        aadhaarNumber: "",
        aadhaarVerified: false,
        gstNumber: "",
        gstVerified: false,
        panNumber: "",
        joinBulkBuying: true,
        joinFraudAlerts: true,
        isCustomCategory: false,
        customCategory: "",
        customCategoryName: "",
        isCustomSubcategory: false,
        customSubcategory: "",
        acceptTerms: false,
        dob: "",
        gender: "",
        website: "",
        aadhaarAddress: "",
        aadhaarName: "",
        msmeCertificate: "",
        panCard: "",
        electricityBill: "",
        ownerPhoto: "",
        aadhaarPhoto: ""
    } as RegistrationFormData;

    // Form State - Initialize from localStorage if available
    const [formData, setFormData] = useState<RegistrationFormData>(() => {
        const saved = getDecryptedItem('registrationFormData');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.warn('Failed to parse saved form data:', e);
            }
        }
        return defaultFormData;
    });

    // Load on mount - no loading screen
    useEffect(() => {
        setPageLoading(false);
    }, []);

    const t = (path: string) => {
        const keys = path.split('.');
        let result: any = TRANSLATIONS[language];
        for (const key of keys) {
            if (result[key] === undefined) return path;
            result = result[key];
        }
        return result;
    };

    const tc = (name: string) => {
        if (language === 'en') return name;
        // Check static dictionary first, then dynamic cache
        return (TRANSLATIONS.hi as any).categoryNames[name] || categoryTranslationCache[name] || name;
    };

    const [isListening, setIsListening] = useState(false);
    const [listeningField, setListeningField] = useState<string | null>(null);
    const recognitionRef = useRef<any>(null);
    const [approvalStatus, setApprovalStatus] = useState<'pending' | 'approved' | 'rejected' | null>(null);
    const [certificateUrl, setCertificateUrl] = useState<string | null>(null);

    const toggleVoiceInput = (fieldName: string) => {
        // If already listening to THIS field, stop it.
        if (isListening && listeningField === fieldName) {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            setIsListening(false);
            setListeningField(null);
            return;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert(language === 'hi' ? "इस ब्राउज़र में वॉयस इनपुट समर्थित नहीं है। कृपया गूगल क्रोम का उपयोग करें।" : "Voice input is not supported in this browser. Please use Chrome.");
            return;
        }

        // Stop any existing session
        if (recognitionRef.current) {
            try {
                recognitionRef.current.abort();
            } catch (e) { }
        }

        // SET IMMEDIATELY FOR UI FEEDBACK (Pulse)
        setIsListening(true);
        setListeningField(fieldName);

        // Small delay to ensure previous session is cleared and UI updates
        setTimeout(() => {
            try {
                const recognition = new SpeechRecognition();
                recognitionRef.current = recognition;

                recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
                recognition.interimResults = true;
                recognition.continuous = false;
                recognition.maxAlternatives = 1;

                recognition.onstart = () => {

                };

                recognition.onresult = (event: any) => {
                    let currentTranscript = '';
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        currentTranscript += event.results[i][0].transcript;
                    }

                    if (fieldName === 'keywordInput') {
                        setKeywordInput(currentTranscript);
                    } else if (fieldName === 'catSearchTerm') {
                        setCatSearchTerm(currentTranscript);
                        setFormData((prev: RegistrationFormData) => ({ ...prev, businessCategory: currentTranscript }));
                    } else {
                        setFormData((prev: RegistrationFormData) => ({ ...prev, [fieldName]: currentTranscript }));
                    }
                };

                recognition.onerror = (event: any) => {

                    if (event.error === 'not-allowed') {
                        alert(language === 'hi' ? "कृपया माइक्रोफ़ोन एक्सेस की अनुमति दें!" : "Please allow microphone access!");
                    } else if (event.error === 'network') {
                        alert(language === 'hi' ? "नेटवर्क समस्या - कृपया इंटरनेट चेक करें।" : "Network error - please check internet connection.");
                    } else if (event.error === 'no-speech') {
                        alert(language === 'hi' ? "कोई आवाज़ नहीं सुनी गई। कृपया जोर से बोलें या पुनः प्रयास करें।" : "No speech detected. Please speak louder or try again.");
                    } else if (event.error === 'audio-capture') {
                        alert(language === 'hi' ? "माइक्रोफ़ोन नहीं मिला। कृपया अपना माइक्रोफ़ोन जांचें।" : "No microphone found. Please check your microphone.");
                    }
                    setIsListening(false);
                    setListeningField(null);
                };

                recognition.onend = () => {

                    setIsListening(false);
                    setListeningField(null);
                };

                recognition.start();
            } catch (err) {

                setIsListening(false);
                setListeningField(null);
            }
        }, 150);
    };

    const autoTranslateCategories = async (names: string[]) => {
        if (language !== 'hi') return;

        const toTranslate = names.filter(name =>
            !(TRANSLATIONS.hi as any).categoryNames[name] && !categoryTranslationCache[name]
        );

        if (toTranslate.length === 0) return;

        // Fetch translations in batches or individually if needed
        // For efficiency, we can batch them if the API allows, or fetch sequentially
        for (const name of toTranslate) {
            try {
                // Using the same Input Tools API for translation/transliteration
                const url = `https://inputtools.google.com/request?text=${encodeURIComponent(name)}&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=test`;
                const res = await fetch(url);
                const data = await res.json();
                if (data[0] === 'SUCCESS' && data[1] && data[1][0] && data[1][0][1]) {
                    const translated = data[1][0][1][0];
                    setCategoryTranslationCache((prev: { [key: string]: string }) => ({ ...prev, [name]: translated }));
                }
            } catch (err) {

            }
        }
    };
    const [loading, setLoading] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [isLogisticsSignup, setIsLogisticsSignup] = useState(false);
    const [invoiceUrl, setInvoiceUrl] = useState<string | null>(null);
    const [invoiceNo, setInvoiceNo] = useState<string | null>(null);
    const [rejectionReason, setRejectionReason] = useState<string | null>(null);
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const hiddenCardRef = useRef<HTMLDivElement>(null);

    // Dynamic Translation Cache
    const [categoryTranslationCache, setCategoryTranslationCache] = useState<{ [key: string]: string }>({});

    // Restore payment success state and form data from localStorage on mount
    useEffect(() => {
        const savedSuccess = getDecryptedItem('paymentSuccess');
        const savedInvoiceUrl = getDecryptedItem('paymentInvoiceUrl');
        const savedInvoiceNo = getDecryptedItem('paymentInvoiceNo');
        const savedFormData = getDecryptedItem('registrationFormData');

        // The KYC page is its own screen: a stale "payment successful" flag must not cover it
        if (savedSuccess === 'true' && !isKycMode) {
            setPaymentSuccess(true);
            if (savedInvoiceUrl) setInvoiceUrl(savedInvoiceUrl);
            if (savedInvoiceNo) setInvoiceNo(savedInvoiceNo);
            if (getDecryptedItem('dbi_last_registration_is_logistics') === 'true') setIsLogisticsSignup(true);

            // If formData is empty but we have saved data, restore it
            if (savedFormData && (!formData.businessName || formData.businessName === '')) {
                try {
                    const parsedFormData = JSON.parse(savedFormData);
                    setFormData(parsedFormData);
                } catch (e) {
                    console.warn('Failed to parse saved form data:', e);
                }
            }
        }
    }, []);

    // Restore form data when success page is shown (after resetCompleteForm clears it)
    useEffect(() => {
        if (success && (!formData || !formData.businessName || formData.businessName.trim() === '')) {
            const saved = getDecryptedItem('registrationFormData');
            if (saved) {
                try {
                    const restored = JSON.parse(saved);
                    setFormData(restored);
                } catch (e) {
                    console.warn('Failed to restore form data on success:', e);
                }
            }
        }
    }, [success]);

    // OTP State
    const [otp, setOtp] = useState("");
    const [showOTPField, setShowOTPField] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);

    const [phoneOtpLoading, setPhoneOtpLoading] = useState(false);
    const [phoneOtp, setPhoneOtp] = useState("");
    const [showPhoneOTPField, setShowPhoneOTPField] = useState(false);

    const [isSecondaryPhoneVerified, setIsSecondaryPhoneVerified] = useState(false);
    const [secondaryPhoneOtpLoading, setSecondaryPhoneOtpLoading] = useState(false);
    const [secondaryPhoneOtp, setSecondaryPhoneOtp] = useState("");
    const [showSecondaryPhoneOTPField, setShowSecondaryPhoneOTPField] = useState(false);

    const [primaryResendTimer, setPrimaryResendTimer] = useState(0);
    const [secondaryResendTimer, setSecondaryResendTimer] = useState(0);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
    const [isLocating, setIsLocating] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const lastStepChangeTime = useRef<number>(0);
    const [mainCategories, setMainCategories] = useState<{ _id: string, name: string }[]>([]);
    const [mainSubcategories, setMainSubcategories] = useState<{ _id: string, name: string }[]>([]);

    // Google Categories Search State
    const [googleCategories, setGoogleCategories] = useState<{ _id: string, name: string }[]>([]);
    const [catSearchTerm, setCatSearchTerm] = useState("");
    const [showCatSuggestions, setShowCatSuggestions] = useState(false);
    const [isCatLoading, setIsCatLoading] = useState(false);
    const catSuggestionRef = useRef<HTMLDivElement>(null);

    // Keyword Suggestions State
    const [keywordInput, setKeywordInput] = useState("");
    const [keywordSuggestions, setKeywordSuggestions] = useState<{ text: string, type: string }[]>([]);
    const [showKeywordSuggestions, setShowKeywordSuggestions] = useState(false);
    const [keywordPage, setKeywordPage] = useState(1);
    const [hasMoreKeywords, setHasMoreKeywords] = useState(false);
    const [isLoadingMoreKeywords, setIsLoadingMoreKeywords] = useState(false);
    const suggestionRef = useRef<HTMLDivElement>(null);

    const fetchKeywordSuggestions = async (query: string, pageNum: number = 1, append: boolean = false) => {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        if (pageNum > 1) setIsLoadingMoreKeywords(true);

        try {
            let url = `${API_URL}/business/suggestions?q=${encodeURIComponent(query)}&page=${pageNum}&limit=20`;
            if (formData.businessCategory) {
                url += `&category=${encodeURIComponent(formData.businessCategory)}`;
            }
            if (formData.subcategory.length > 0) {
                url += `&subcategory=${encodeURIComponent(formData.subcategory.join(','))}`;
            }
            if (formData.gpsCoordinates && formData.gpsCoordinates.lat && formData.gpsCoordinates.lng) {
                url += `&lat=${formData.gpsCoordinates.lat}&lng=${formData.gpsCoordinates.lng}`;
            }
            if (formData.city) {
                url += `&city=${encodeURIComponent(formData.city)}`;
            }
            if (formData.state) {
                url += `&state=${encodeURIComponent(formData.state)}`;
            }

            const res = await fetch(url);
            const data = await res.json();

            if (data.success) {
                if (append) {
                    setKeywordSuggestions(prev => {
                        // Avoid duplicates if any
                        const existingTexts = new Set(prev.map(p => p.text));
                        const newOnes = data.data.filter((d: any) => !existingTexts.has(d.text));
                        return [...prev, ...newOnes];
                    });
                } else {
                    setKeywordSuggestions(data.data);
                    setShowKeywordSuggestions(data.data.length > 0);
                }
                setHasMoreKeywords(data.hasMore);
                setKeywordPage(pageNum);
            }
        } catch (err) {

        } finally {
            setIsLoadingMoreKeywords(false);
        }
    };

    // Initialize search term when businessCategory changes (for update mode/auto-fill)
    useEffect(() => {
        if (formData.businessCategory && !catSearchTerm) {
            setCatSearchTerm(formData.businessCategory);
        }
    }, [formData.businessCategory]);

    // Keyword debounced fetch (Reset to page 1)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchKeywordSuggestions(keywordInput, 1, false);
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [keywordInput, formData.businessCategory, formData.subcategory, formData.gpsCoordinates?.lat, formData.gpsCoordinates?.lng]);

    // Auto-locate on page load (if no location set)
    useEffect(() => {
        if (!formData.gpsCoordinates?.lat && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                const { latitude, longitude } = position.coords;
                setFormData((prev: RegistrationFormData) => ({
                    ...prev,
                    gpsCoordinates: {
                        ...prev.gpsCoordinates,
                        lat: latitude,
                        lng: longitude
                    }
                }));
                // Also trigger a silent geocode to get city/state if possible
                reverseGeocode(latitude, longitude).then(place => {
                    if (!place) return;
                    setFormData((prev: RegistrationFormData) => ({
                        ...prev,
                        city: place.city || prev.city,
                        state: place.state || prev.state,
                        pincode: place.pincode || prev.pincode,
                        fullAddress: prev.fullAddress || place.formatted
                    }));
                });
            }, () => { });
        }
    }, []);

    // Click outside to close suggestions
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
                setShowKeywordSuggestions(false);
            }
            if (catSuggestionRef.current && !catSuggestionRef.current.contains(event.target as Node)) {
                setShowCatSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // --- PERSISTENCE: LOAD ON MOUNT ---
    useEffect(() => {
        // KYC works on the saved business from the server, not on a locally persisted registration
        // form/step — but verification flags (Aadhaar/DigiLocker, GST) still need to survive a
        // refresh during KYC, and isPersistenceLoaded must still flip true so the save effects
        // below run; otherwise every refresh during KYC mode re-shows "Verify" even after success.
        const savedData = isKycMode ? null : getDecryptedItem("dbi_registration_form");
        const savedStep = isKycMode ? null : getDecryptedItem("dbi_registration_step");
        const gstV = getDecryptedItem('temp_gstVerified');
        const digiV = getDecryptedItem('temp_digiVerified');
        const gstName = getDecryptedItem('temp_gstName');
        const pan = getDecryptedItem('temp_pan');
        const aadhaar = getDecryptedItem('temp_aadhaar');
        const phoneV = getDecryptedItem('temp_phoneVerified');
        const secondaryPhoneV = getDecryptedItem('temp_secondaryPhoneVerified');
        const emailV = getDecryptedItem('temp_emailVerified');
        const savedMode = getDecryptedItem('dbi_registration_mode');

        if (savedMode === 'self' || savedMode === 'assisted') {
            setRegistrationMode(savedMode);
        }

        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                setFormData((prev: RegistrationFormData) => ({
                    ...prev,
                    ...parsed,
                    businessHours: parsed.businessHours || initialBusinessHours
                }));
            } catch (e) {
                console.error("Error loading persisted form data", e);
            }
        }

        if (savedStep) {
            const step = parseInt(savedStep);
            if ((step >= 1 && step <= 6) || step === 9) setCurrentStep(step); // 9 = payment page (after Identity + Contact)
        }

        if (gstV === 'true') {
            setGstVerified(true);
            if (gstName) setGstBusinessName(gstName);
            if (pan) setFormData((prev: RegistrationFormData) => ({ ...prev, panNumber: pan }));
        }

        if (digiV === 'true') {
            const parsedData = getDecryptedJSON<any>('temp_digiData');
            if (parsedData) {
                setDigilockerData(parsedData);
                setDigilockerVerified(true);
                if (aadhaar) setFormData((prev: RegistrationFormData) => ({
                    ...prev,
                    aadhaarNumber: aadhaar,
                    ownerPhoto: parsedData.photo || prev.ownerPhoto
                }));
            }
        }

        // Load persisted Aadhaar photo
        const savedAadhaarPhoto = getDecryptedItem('temp_aadhaarPhoto');
        if (savedAadhaarPhoto) {
            setFormData((prev: RegistrationFormData) => ({
                ...prev,
                aadhaarPhoto: savedAadhaarPhoto
            }));
        }

        // Load persisted document files
        const docFieldNames = ['aadhaarCard', 'aadhaarBack', 'panCard', 'gstProof', 'msmeCertificate', 'electricityBill'];
        const persistedFiles: Record<string, File> = {};

        docFieldNames.forEach(fieldName => {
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
                } catch (err) {
                    console.error(`Failed to restore ${fieldName}:`, err);
                }
            }
        });

        if (Object.keys(persistedFiles).length > 0) {
            setFiles((prev: { [key: string]: File | File[] | null }) => ({ ...prev, ...persistedFiles }));
        }

        if (phoneV === 'true') setIsPhoneVerified(true);
        if (secondaryPhoneV === 'true') setIsSecondaryPhoneVerified(true);
        if (emailV === 'true') setIsEmailVerified(true);

        setIsPersistenceLoaded(true);
    }, []);

    // --- KYC MODE: owner already registered + paid, so skip phone verification and start at step 3 ---
    useEffect(() => {
        if (!isKycMode) return;
        setPaymentSuccess(false);
        ['paymentSuccess', 'paymentInvoiceUrl', 'paymentInvoiceNo', 'registrationFormData', 'dbi_last_registration_is_logistics'].forEach((k) => removeEncryptedItem(k));
        setIsPhoneVerified(true);
        setIsEmailVerified(true);
        setRegistrationMode('self');
        setCurrentStep(3);
    }, [isKycMode]);

    // --- PERSISTENCE: SAVE ON CHANGE ---
    useEffect(() => {
        if (!isPersistenceLoaded) return;
        setEncryptedItem("dbi_registration_form", formData);
        setEncryptedItem("dbi_registration_step", currentStep.toString());
        setEncryptedItem("dbi_registration_mode", registrationMode);
    }, [formData, currentStep, registrationMode, isPersistenceLoaded]);

    // --- PERSISTENCE: SAVE FILES ---
    useEffect(() => {
        if (!isPersistenceLoaded || Object.keys(files).length === 0) return;

        const filesToSave: { [key: string]: string } = {};

        Object.entries(files).forEach(([key, value]) => {
            if (value instanceof File) {
                const reader = new FileReader();
                reader.onload = () => {
                    const base64 = reader.result as string;
                    setEncryptedItem(`dbi_file_${key}`, base64);
                };
                reader.readAsDataURL(value);
            } else if (Array.isArray(value) && value.length > 0 && value[0] instanceof File) {
                const reader = new FileReader();
                reader.onload = () => {
                    const base64 = reader.result as string;
                    setEncryptedItem(`dbi_file_${key}`, base64);
                };
                reader.readAsDataURL(value[0]);
            }
        });
    }, [files, isPersistenceLoaded]);

    // --- PERSISTENCE: SAVE VERIFICATION STATES ---
    useEffect(() => {
        if (!isPersistenceLoaded) return;
        setEncryptedItem('temp_phoneVerified', isPhoneVerified ? 'true' : 'false');
    }, [isPhoneVerified, isPersistenceLoaded]);

    useEffect(() => {
        if (!isPersistenceLoaded) return;
        setEncryptedItem('temp_secondaryPhoneVerified', isSecondaryPhoneVerified ? 'true' : 'false');
    }, [isSecondaryPhoneVerified, isPersistenceLoaded]);

    useEffect(() => {
        if (!isPersistenceLoaded) return;
        setEncryptedItem('temp_emailVerified', isEmailVerified ? 'true' : 'false');
    }, [isEmailVerified, isPersistenceLoaded]);



    // Generate the digital-card QR code as soon as there's enough data to encode — not
    // gated behind payment/verification, since every card preview (during the form and
    // after success) should show a scannable code, not the template's empty placeholder.
    // (Previously this only ran on `success`, which flips true solely on the
    // update-details path — a fresh registration's card never got a QR at all.)
    useEffect(() => {
        const phone = formData.primaryContactNumber || '';
        const bName = formData.businessName || '';
        if (!bName && !phone) return;
        const qrText = `BEGIN:VCARD\nVERSION:3.0\nFN:${bName}\nTEL:+91${phone}\nEMAIL:${formData.officialEmailAddress || ''}\nURL:https://digitalbookofindia.com\nEND:VCARD`;
        import('qrcode').then(QRCode => {
            QRCode.default.toDataURL(qrText, { width: 200, margin: 1, color: { dark: '#000000', light: '#ffffff' } })
                .then(url => setQrDataUrl(url))
                .catch(() => { });
        }).catch(() => { });
    }, [formData.businessName, formData.primaryContactNumber, formData.officialEmailAddress]);

    // Auto-email the digital card once QR is rendered inside the hidden card div
    useEffect(() => {
        if (!qrDataUrl || !cardRef.current || !formData.officialEmailAddress) return;
        const emailCard = async () => {
            try {
                await new Promise(resolve => setTimeout(resolve, 900));
                if (!cardRef.current) return;
                const html2canvas = (await import('html2canvas')).default;
                const canvas = await html2canvas(cardRef.current, {
                    scale: 2, useCORS: true, allowTaint: true, backgroundColor: null,
                });
                const cardBase64 = canvas.toDataURL('image/png').split(',')[1];
                await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/send-digital-card`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: formData.officialEmailAddress, cardBase64 }),
                });
            } catch {
                // Non-critical — card email failure should not affect UX
            }
        };
        emailCard();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [qrDataUrl]);

    // Google Categories Debounced Fetch
    useEffect(() => {
        const fetchGoogleCats = async () => {
            if (catSearchTerm.length < 1) { // 1 char instead of 2
                setGoogleCategories([]);
                return;
            }
            setIsCatLoading(true);
            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            try {
                const res = await fetch(`${API_URL}/google-categories?search=${encodeURIComponent(catSearchTerm)}&limit=15`);
                const data = await res.json();
                if (data.success) {
                    // This site only onboards logistics & transportation businesses,
                    // so keep only categories relevant to that industry.
                    const LOGISTICS_KEYWORDS = ["transport", "logistic", "freight", "courier", "shipping", "cargo", "fleet", "delivery", "warehous", "trucking", "mover", "haulage", "supply chain", "container", "parcel", "cold storage", "clearance"];
                    const filtered = data.data.filter((c: any) => LOGISTICS_KEYWORDS.some(k => c.name.toLowerCase().includes(k)));
                    setGoogleCategories(filtered);
                    // Trigger auto-translation for google categories if Hindi
                    if (language === 'hi') {
                        autoTranslateCategories(filtered.map((c: any) => c.name));
                    }
                }
            } catch (err) {

            } finally {
                setIsCatLoading(false);
            }
        };

        const timeoutId = setTimeout(fetchGoogleCats, 400);
        return () => clearTimeout(timeoutId);
    }, [catSearchTerm]);

    // Keyword Logic
    const addKeyword = (keyword: string) => {
        const trimmed = keyword.trim().toLowerCase();
        if (!trimmed) return;

        setFormData((prev: RegistrationFormData) => {
            const existingKeywords = prev.keywords ? prev.keywords.split(',').map(k => k.trim().toLowerCase()) : [];
            let newKeywordsStr = prev.keywords;
            if (!existingKeywords.includes(trimmed)) {
                newKeywordsStr = [...existingKeywords, trimmed].join(', ');
            }

            const currentSub = prev.subcategory || [];
            const subExists = currentSub.some(s => s.toLowerCase() === trimmed);

            return {
                ...prev,
                keywords: newKeywordsStr,
                subcategory: subExists ? currentSub : [...currentSub, keyword.trim()]
            };
        });

        setKeywordInput("");
        setShowKeywordSuggestions(false);
    };

    const removeKeyword = (keywordToRemove: string) => {
        const keywordLower = keywordToRemove.toLowerCase();
        setFormData((prev: RegistrationFormData) => {
            const existing = prev.keywords ? prev.keywords.split(',').map(k => k.trim().toLowerCase()) : [];
            const filtered = existing.filter(k => k !== keywordLower).join(', ');

            return {
                ...prev,
                keywords: filtered,
                subcategory: (prev.subcategory || []).filter(s => s.toLowerCase() !== keywordLower)
            };
        });
    };

    const handleKeywordScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (scrollHeight - scrollTop <= clientHeight + 30 && hasMoreKeywords && !isLoadingMoreKeywords) {
            fetchKeywordSuggestions(keywordInput, keywordPage + 1, true);
        }
    };

    const handleToggleDay = (day: string) => {
        setFormData((prev: RegistrationFormData) => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: {
                    ...prev.businessHours[day as keyof typeof prev.businessHours],
                    isOpen: !prev.businessHours[day as keyof typeof prev.businessHours].isOpen
                }
            }
        }));
    };

    const handleSlotChange = (day: string, index: number, field: 'open' | 'close', value: string) => {
        const newSlots = [...formData.businessHours[day as keyof typeof formData.businessHours].slots];
        newSlots[index] = { ...newSlots[index], [field]: value };
        setFormData((prev: RegistrationFormData) => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: { ...prev.businessHours[day as keyof typeof prev.businessHours], slots: newSlots }
            }
        }));
    };

    const addSlot = (day: string) => {
        setFormData((prev: RegistrationFormData) => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: {
                    ...prev.businessHours[day as keyof typeof prev.businessHours],
                    slots: [...prev.businessHours[day as keyof typeof prev.businessHours].slots, { open: "09:00", close: "18:00" }]
                }
            }
        }));
    };

    const removeSlot = (day: string, index: number) => {
        const currentSlots = formData.businessHours[day as keyof typeof formData.businessHours].slots;
        if (currentSlots.length <= 1) return;
        setFormData((prev: RegistrationFormData) => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: {
                    ...prev.businessHours[day as keyof typeof prev.businessHours],
                    slots: currentSlots.filter((_: any, i: number) => i !== index)
                }
            }
        }));
    };

    const copyToAllHours = (sourceDay: string) => {
        const sourceData = formData.businessHours[sourceDay as keyof typeof formData.businessHours];
        setFormData((prev: RegistrationFormData) => {
            const newHours = { ...prev.businessHours };
            Object.keys(newHours).forEach(day => {
                if (day !== sourceDay && newHours[day as keyof typeof newHours].isOpen) {
                    newHours[day as keyof typeof newHours] = {
                        ...newHours[day as keyof typeof newHours],
                        slots: JSON.parse(JSON.stringify(sourceData.slots))
                    };
                }
            });
            return { ...prev, businessHours: newHours };
        });
    };
    const addSubcategory = (sub: string) => {
        if (!sub || sub === "add-new") return;
        const currentSub = formData.subcategory || [];
        if (!currentSub.includes(sub)) {
            setFormData((prev: RegistrationFormData) => ({
                ...prev,
                subcategory: [...(prev.subcategory || []), sub]
            }));
        }
    };

    const removeSubcategory = (subToRemove: string) => {
        setFormData((prev: RegistrationFormData) => ({
            ...prev,
            subcategory: (prev.subcategory || []).filter(s => s !== subToRemove)
        }));
    };


    useEffect(() => {
        const fetchMainCats = async () => {
            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            try {
                const res = await fetch(`${API_URL}/main-categories?limit=100`);
                const data = await res.json();
                // This site only onboards logistics & transportation businesses.
                if (data.success) setMainCategories(data.data.filter((c: any) => c.name === "Logistics & Transportation"));
            } catch (err) { }
        };
        fetchMainCats();
    }, []);

    useEffect(() => {
        const fetchSubCats = async () => {
            if (!formData.businessCategory) {
                setMainSubcategories([]);
                return;
            }

            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            let combinedSubs: any[] = [];

            // 1. Try to fetch internal subcategories
            try {
                const cat = mainCategories.find(c => c.name === formData.businessCategory);
                if (cat) {
                    const res = await fetch(`${API_URL}/main-categories/${cat._id}/main-subcategories?limit=100`);
                    const data = await res.json();
                    if (data.success) {
                        const blacklist = ["cannabis", "marijuana", "head shop", "horse equipment", "livestock", "farming equipment", "teacher supplies", "jails & prisons", "props", "duty free"];
                        combinedSubs = data.data.filter((s: any) => !blacklist.some(b => s.name.toLowerCase().includes(b)));
                    }
                }
            } catch (err) { }

            // 2. Fetch discovered keywords from suggestions API (for Google Categories or as extra tags)
            try {
                const suggRes = await fetch(`${API_URL}/business/suggestions?category=${encodeURIComponent(formData.businessCategory)}&limit=100`);
                const suggData = await suggRes.json();
                if (suggData.success && suggData.data) {
                    suggData.data.forEach((item: any) => {
                        if (!combinedSubs.some(s => s.name.toLowerCase() === item.text.toLowerCase())) {
                            combinedSubs.push({ name: item.text, isDiscovered: true });
                        }
                    });
                }
            } catch (err) { }

            setMainSubcategories(combinedSubs);
        };
        fetchSubCats();
    }, [formData.businessCategory, formData.isCustomCategory, mainCategories]);


    // File State (legacy - kept for API body building)
    // Gallery State (used by Step5Gallery)
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [galleryImages, setGalleryImages] = useState<File[]>([]);
    const [catalogImages, setCatalogImages] = useState<File[]>([]);

    // Image Persistence Load
    useEffect(() => {
        const loadImages = async () => {
            const savedCover = localStorage.getItem('temp_img_cover');
            const savedGallery = localStorage.getItem('temp_imgs_gallery');
            const savedCatalog = localStorage.getItem('temp_imgs_catalog');

            if (savedCover) {
                try { setCoverImage(loadFileFromBase64(savedCover, 'cover.webp')); } catch (e) { }
            }
            if (savedGallery) {
                try {
                    const base64s = JSON.parse(savedGallery);
                    setGalleryImages(base64s.map((b: string, i: number) => loadFileFromBase64(b, `gallery_${i}.webp`)));
                } catch (e) { }
            }
            if (savedCatalog) {
                try {
                    const base64s = JSON.parse(savedCatalog);
                    setCatalogImages(base64s.map((b: string, i: number) => loadFileFromBase64(b, `catalog_${i}.webp`)));
                } catch (e) { }
            }

            // Docs & Photo
            const docFields = ['panCard', 'msmeCertificate', 'electricityBill', 'ownerPhoto', 'ownerPhotoLeft', 'ownerPhotoRight', 'aadhaarCard', 'aadhaarBack', 'ownerIdentityProof', 'establishmentProof'];
            docFields.forEach(field => {
                const saved = localStorage.getItem(`temp_img_${field}`);
                if (saved) {
                    try {
                        const file = loadFileFromBase64(saved, `${field}.webp`);
                        setFiles((prev: { [key: string]: File | File[] | null }) => ({ ...prev, [field]: file }));
                    } catch (e) { }
                }
            });
        };
        loadImages();
    }, []);

    // Image Persistence Save
    useEffect(() => {
        if (!isPersistenceLoaded) return;
        saveImageToDB('cover', coverImage);
    }, [coverImage, isPersistenceLoaded]);

    useEffect(() => {
        if (!isPersistenceLoaded) return;
        ['panCard', 'msmeCertificate', 'electricityBill', 'ownerPhoto', 'ownerPhotoLeft', 'ownerPhotoRight', 'aadhaarCard', 'aadhaarBack', 'ownerIdentityProof', 'establishmentProof'].forEach(field => {
            if (files[field] instanceof File) {
                saveImageToDB(field, files[field] as File);
            }
        });
    }, [files, isPersistenceLoaded]);

    useEffect(() => {
        if (!isPersistenceLoaded) return;
        saveImagesToDB('gallery', galleryImages);
    }, [galleryImages, isPersistenceLoaded]);

    useEffect(() => {
        if (!isPersistenceLoaded) return;
        saveImagesToDB('catalog', catalogImages);
    }, [catalogImages, isPersistenceLoaded]);

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
        (e.target as HTMLImageElement).src = '/assets/icon-square-512.png';
    };

    // Service Area State (used by Step1Identity)
    const [areaInput, setAreaInput] = useState("");

    const addServiceArea = (area: string) => {
        const trimmed = area.trim();
        if (!trimmed) return;
        setFormData((prev: RegistrationFormData) => ({
            ...prev,
            serviceAreas: prev.serviceAreas.includes(trimmed) ? prev.serviceAreas : [...prev.serviceAreas, trimmed]
        }));
    };

    const removeServiceArea = (area: string) => {
        setFormData((prev: RegistrationFormData) => ({
            ...prev,
            serviceAreas: prev.serviceAreas.filter(a => a !== area)
        }));
    };

    const addServiceLocation = () => {
        setFormData((prev: RegistrationFormData) => ({
            ...prev,
            serviceLocations: [...prev.serviceLocations, { locationType: 'Office', city: '', address: '' }]
        }));
    };

    const removeServiceLocation = (idx: number) => {
        setFormData((prev: RegistrationFormData) => ({
            ...prev,
            serviceLocations: prev.serviceLocations.filter((_: any, i: number) => i !== idx)
        }));
    };

    const updateServiceLocation = (idx: number, field: string, val: string) => {
        setFormData((prev: RegistrationFormData) => {
            const updated = [...prev.serviceLocations];
            updated[idx] = { ...updated[idx], [field]: val };
            return { ...prev, serviceLocations: updated };
        });
    };

    // GST Verification State
    const [gstLoading, setGstLoading] = useState(false);
    const [gstVerified, setGstVerified] = useState(false);
    const [gstError, setGstError] = useState<string | null>(null);
    const [gstBusinessName, setGstBusinessName] = useState<string | null>(null);

    const handleVerifyGST = async () => {
        const gst = (formData.gstNumber || "").trim();
        if (!gst) {
            setGstError("Please enter a GST number first");
            return;
        }
        if (gst.length !== 15) {
            setGstError("Please enter a valid 15-digit GST Number");
            return;
        }
        setGstLoading(true);
        setGstError(null);
        setGstVerified(false);
        setGstBusinessName(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/verification/verify-gst`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id_number: gst })
            });
            const data = await res.json();
            if (data.success) {
                const gstInfo = data.data?.data || data.data || data;
                const name = gstInfo.business_name || gstInfo.legal_name || gstInfo.businessName || null;
                const pan = gstInfo.pan_number || gstInfo.pan || null;
                const addr = gstInfo.address || gstInfo.pradr || {};

                console.log('GST Verification Success:', { name, pan, addr });

                setGstVerified(true);
                setEncryptedItem('temp_gstVerified', 'true');
                if (name) setEncryptedItem('temp_gstName', name);
                if (pan) setEncryptedItem('temp_pan', pan);

                setGstBusinessName(name);

                // Auto-fill form data
                setFormData((prev: RegistrationFormData) => {
                    const combinedFullAddress = addr && Object.keys(addr).length > 0 ?
                        `${addr.addr1 || addr.bno || ''}, ${addr.addr2 || addr.st || ''}, ${addr.locality || addr.loc || ''}, ${addr.city || addr.dst || ''}, ${addr.state || addr.stcd || ''}, ${addr.pin || addr.pncd || ''}`.trim().replace(/, ,/g, ',').replace(/^, /, '').replace(/,$/, '').replace(/,+/g, ',').replace(/,\s*,/g, ',') :
                        prev.fullAddress;

                    const newAddress = combinedFullAddress;

                    return {
                        ...prev,
                        businessName: name || prev.businessName,
                        panNumber: pan || prev.panNumber,
                        gstVerified: true,
                        state: addr?.state || addr?.stcd || prev.state,
                        city: addr?.city || addr?.dst || prev.city,
                        pincode: addr?.pin || addr?.pncd || prev.pincode,
                        registeredOfficeAddress: newAddress || prev.registeredOfficeAddress,
                        fullAddress: combinedFullAddress || prev.fullAddress
                    };
                });
            } else {
                let msg = data.message || "GST verification failed";
                if (msg.includes("GST Numbe")) msg = "Please enter a valid 15-digit GST Number";
                setGstError(msg);
            }
        } catch (err) {
            setGstError("Could not connect to verification server");
        } finally {
            setGstLoading(false);
        }
    };

    // DigiLocker State
    const [digilockerLoading, setDigilockerLoading] = useState(false);
    const [digilockerVerified, setDigilockerVerified] = useState(false);
    const [digilockerData, setDigilockerData] = useState<any>(null);

    // Aadhaar Local Cache Check
    const handleAadhaarVerify = async () => {
        const aadhaar = (formData.aadhaarNumber || "").replace(/\D/g, "");
        if (aadhaar.length !== 12) {
            toast.error(language === 'hi' ? "कृपया 12-अंकीय आधार नंबर दर्ज करें" : "Please enter a valid 12-digit Aadhaar number");
            return;
        }

        setDigilockerLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/verification/verify-aadhaar`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ aadhaarNumber: aadhaar })
            });
            const data = await res.json();

            if (data.success && data.isCached) {
                // FOUND IN CACHE/DB!
                const d = data.data;
                setDigilockerVerified(true);
                setDigilockerData(d);
                setEncryptedItem('temp_digiVerified', 'true');
                setEncryptedItem('temp_digiData', d);

                const last4 = aadhaar.slice(-4);
                const formattedAadhaar = `XXXX XXXX ${last4}`;
                setEncryptedItem('temp_aadhaar', formattedAadhaar);

                setFormData((prev: RegistrationFormData) => ({
                    ...prev,
                    aadhaarNumber: aadhaar,
                    aadhaarVerified: true,
                    dob: d.dob || prev.dob,
                    gender: d.gender || prev.gender,
                    aadhaarName: d.name || prev.aadhaarName,
                    aadhaarAddress: d.address || prev.aadhaarAddress,
                    ownerPhoto: d.photo || prev.ownerPhoto
                }));

                toast.success(language === 'hi' ? "आधार विवरण डेटाबेस से प्राप्त किया गया!" : "Aadhaar details fetched from database!");
                setDigilockerLoading(false);
            } else {
                // NOT FOUND - Proceed to DigiLocker redirect
                toast.info(language === 'hi' ? "डेटाबेस में नहीं मिला, DigiLocker पर रीडायरेक्ट कर रहे हैं..." : "Not found in database, redirecting to DigiLocker...");
                handleDigilockerVerify();
            }
        } catch (err) {
            console.error("Aadhaar verify error:", err);
            handleDigilockerVerify(); // Fallback to normal flow
        }
    };

    const handleDigilockerVerify = async () => {
        setDigilockerLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/digilocker/initiate`, {
                body: JSON.stringify({
                    source: 'community',
                    origin: window.location.origin,
                    // So the callback can send the browser back to this exact URL (e.g. "?mode=kyc")
                    // instead of the plain registration page, which used to drop KYC mode and bounce
                    // the user back through phone verification instead of resuming where they left off.
                    returnQuery: window.location.search
                }),
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();

            if (data.success && (data.url || data.authorization_url)) {
                const targetUrl = data.url || data.authorization_url;
                toast.success("Redirecting to DigiLocker...");
                // Directly redirect instead of opening a popup to avoid blockers
                window.location.href = targetUrl;
            } else if (data.url || data.authorization_url) {
                const targetUrl = data.url || data.authorization_url;
                window.location.href = targetUrl;
            } else {
                toast.error("Failed to generate authorization URL");
            }
        } catch (error) {
            console.error('Digilocker error:', error);
            toast.error("An error occurred while connecting to Digilocker");
            setDigilockerLoading(false);
        }
    };

    const transliterateWord = async (word: string) => {
        if (!word || word.trim() === "" || language !== 'hi') return word;
        // Skip if already contains Devanagari or is a number/special char
        if (!/[a-zA-Z]/.test(word)) return word;

        try {
            const url = `https://inputtools.google.com/request?text=${encodeURIComponent(word)}&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=test`;
            const res = await fetch(url);
            const data = await res.json();
            if (data[0] === 'SUCCESS' && data[1] && data[1][0] && data[1][0][1]) {
                return data[1][0][1][0];
            }
        } catch (err) {

        }
        return word;
    };

    const handleKeyUp = async (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (language !== 'hi') return;

        const target = e.target as HTMLInputElement;
        const name = target.name;
        const value = target.value;

        const transliterateFields = ['businessName', 'brandName', 'registeredOfficeAddress', 'description', 'customCategory', 'customSubcategory', 'keywordInput', 'catSearchTerm', 'weeklyOff'];

        if (e.key === ' ' && transliterateFields.includes(name)) {
            const words = value.split(' ');
            if (words.length < 2) return;

            const lastWord = words[words.length - 2];
            if (!lastWord) return;

            const transliterated = await transliterateWord(lastWord);
            if (transliterated !== lastWord) {
                words[words.length - 2] = transliterated;
                const newValue = words.join(' ');

                if (name === 'keywordInput') {
                    setKeywordInput(newValue);
                } else if (name === 'catSearchTerm') {
                    setCatSearchTerm(newValue);
                    setFormData((prev: RegistrationFormData) => ({ ...prev, businessCategory: newValue }));
                } else {
                    setFormData((prev: RegistrationFormData) => ({ ...prev, [name]: newValue }));
                }
            }
        }
    };

    const handleBlur = async (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (language !== 'hi') return;

        const target = e.target as HTMLInputElement;
        const name = target.name;
        const value = target.value;

        const transliterateFields = ['businessName', 'brandName', 'registeredOfficeAddress', 'description', 'customCategory', 'customSubcategory', 'keywordInput', 'catSearchTerm', 'weeklyOff'];

        if (transliterateFields.includes(name)) {
            const words = value.split(' ');
            let hasChanged = false;
            const newWords = await Promise.all(words.map(async (word) => {
                if (/[a-zA-Z]/.test(word)) {
                    const translated = await transliterateWord(word);
                    if (translated !== word) {
                        hasChanged = true;
                        return translated;
                    }
                }
                return word;
            }));

            if (hasChanged) {
                const newValue = newWords.join(' ');
                if (name === 'keywordInput') {
                    setKeywordInput(newValue);
                } else if (name === 'catSearchTerm') {
                    setCatSearchTerm(newValue);
                    setFormData((prev: RegistrationFormData) => ({ ...prev, businessCategory: newValue }));
                } else {
                    setFormData((prev: RegistrationFormData) => ({ ...prev, [name]: newValue }));
                }
            }
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;

        // --- MOBILE NUMBER VALIDATION (+91 Logic) ---
        if (name === "primaryContactNumber" || name === "secondaryContactNumber" || name === "officialWhatsAppNumber") {
            let digits = value.replace(/\D/g, "");

            // Handle +91, 91, or 0 prefixes only if length > 10
            if (digits.length > 10) {
                if (digits.startsWith("91")) {
                    digits = digits.slice(2);
                } else if (digits.startsWith("0")) {
                    digits = digits.slice(1);
                }
            }

            digits = digits.slice(0, 10);
            // Must start with 6, 7, 8, or 9
            if (digits.length > 0 && !["6", "7", "8", "9"].includes(digits[0])) {
                return; // Ignore invalid start digit
            }

            // If secondary number matches primary, don't allow it
            if (name === "secondaryContactNumber" && digits === formData.primaryContactNumber) {
                setFieldErrors(prev => ({ ...prev, secondaryContactNumber: language === 'hi' ? "द्वितीयक नंबर प्राथमिक से अलग होना चाहिए" : "Secondary number must be different from primary" }));
                return;
            }

            // Clear error if fixed
            if (name === "secondaryContactNumber" && digits !== formData.primaryContactNumber) {
                setFieldErrors(prev => ({ ...prev, secondaryContactNumber: null }));
            }

            setFormData((prev: RegistrationFormData) => ({ ...prev, [name]: digits }));

            // Set real-time error if not 10 digits
            if (digits.length > 0 && digits.length < 10) {
                setFieldErrors(prev => ({ ...prev, [name]: "Please enter a valid 10-digit phone number" }));
            } else {
                setFieldErrors(prev => ({ ...prev, [name]: null }));
            }

            // Handle verification resets
            if (name === "primaryContactNumber") {
                setIsPhoneVerified(false);
                setShowPhoneOTPField(false);
            }
            if (name === "secondaryContactNumber") {
                setIsSecondaryPhoneVerified(false);
                setShowSecondaryPhoneOTPField(false);
            }
            return;
        }

        setFormData((prev: RegistrationFormData) => ({ ...prev, [name]: value }));
        // Clear field error when user types
        setFieldErrors(prev => ({ ...prev, [name]: null }));

        // If email changes, reset verification
        if (name === "officialEmailAddress") {
            setIsEmailVerified(false);
            setShowOTPField(false);
        }
    };

    const [previews, setPreviews] = useState<{ [key: string]: string | string[] | null }>({
        coverImage: null,
        gallery: [],
        catalog: null
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
        if (e.target.files && e.target.files.length > 0) {
            if (fieldName === 'gallery' || fieldName === 'catalog') {
                const selectedFiles = Array.from(e.target.files);
                const currentFiles = (files[fieldName] as File[]) || [];
                const currentPreviews = (previews[fieldName] as string[]) || [];

                // Calculate how many more we can add
                const availableSlots = 10 - currentFiles.length;
                if (availableSlots <= 0) {
                    toast.error("Maximum 10 files allowed.");
                    return;
                }

                const newFilesToAdd = selectedFiles.slice(0, availableSlots);
                const newFiles = [...currentFiles, ...newFilesToAdd];

                setFiles((prev: { [key: string]: File | File[] | null }) => ({ ...prev, [fieldName]: newFiles }));

                // Generate previews
                const newPreviewsToAdd = newFilesToAdd.map(file => {
                    if (file.type.startsWith('image/')) {
                        return URL.createObjectURL(file);
                    }
                    return '/digilocker-icon.webp'; // Fallback for pdfs if any
                });

                setPreviews(prev => ({ ...prev, [fieldName]: [...currentPreviews, ...newPreviewsToAdd] }));

                if (selectedFiles.length > availableSlots) {
                    toast.error(`Only ${availableSlots} more files could be added (Max 10 total).`);
                }
            } else {
                const file = e.target.files[0];
                setFiles((prev: { [key: string]: File | File[] | null }) => ({ ...prev, [fieldName]: file }));

                // Generate preview for cover image
                if (fieldName === 'coverImage' && file.type.startsWith('image/')) {
                    setPreviews(prev => ({ ...prev, coverImage: URL.createObjectURL(file) }));
                }
            }
        }
    };

    const handleSendOTP = async () => {
        // Step 1: Validate email format
        if (!formData.officialEmailAddress) {
            setFieldErrors(prev => ({ ...prev, officialEmailAddress: language === 'hi' ? "ईमेल आवश्यक है" : "Please enter an email address first" }));
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.officialEmailAddress)) {
            setFieldErrors(prev => ({ ...prev, officialEmailAddress: language === 'hi' ? "कृपया एक वैध ईमेल दर्ज करें" : "Please enter a valid email address" }));
            return;
        }

        setOtpLoading(true);
        setFieldErrors(prev => ({ ...prev, officialEmailAddress: null }));

        try {
            // Step 2: Check if email already exists
            const checkRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/check-exists`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.officialEmailAddress })
            });
            const checkData = await checkRes.json();

            if (checkData.exists) {
                setFieldErrors(prev => ({ ...prev, officialEmailAddress: language === 'hi' ? "यह ईमेल पहले से पंजीकृत है" : "This email is already registered" }));
                setOtpLoading(false);
                return;
            }

            // Step 3: Only send OTP if email doesn't exist
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: formData.officialEmailAddress })
            });
            const data = await res.json();
            if (data.success) {
                setShowOTPField(true);
            } else {
                setFieldErrors(prev => ({ ...prev, officialEmailAddress: data.error || (language === 'hi' ? "OTP भेजने में विफल" : "Failed to send OTP") }));
            }
        } catch (err) {
            setFieldErrors(prev => ({ ...prev, officialEmailAddress: language === 'hi' ? "सर्वर से कनेक्ट नहीं हो सका" : "Failed to connect to server" }));
        } finally {
            setOtpLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        if (!otp) {
            setFieldErrors(prev => ({ ...prev, officialEmailAddress: "Please enter the OTP" }));
            return;
        }
        setOtpLoading(true);
        setFieldErrors(prev => ({ ...prev, officialEmailAddress: null }));
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: formData.officialEmailAddress, otp })
            });
            const data = await res.json();
            if (data.success) {
                setIsEmailVerified(true);
                setShowOTPField(false);
                setOtp("");
            } else {
                setFieldErrors(prev => ({ ...prev, officialEmailAddress: data.error || "Invalid OTP" }));
            }
        } catch (err) {
            setFieldErrors(prev => ({ ...prev, officialEmailAddress: "Failed to connect to server" }));
        } finally {
            setOtpLoading(false);
        }
    };

    useEffect(() => {
        let primaryInterval: NodeJS.Timeout;
        if (primaryResendTimer > 0) {
            primaryInterval = setInterval(() => {
                setPrimaryResendTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(primaryInterval);
    }, [primaryResendTimer]);

    useEffect(() => {
        let secondaryInterval: NodeJS.Timeout;
        if (secondaryResendTimer > 0) {
            secondaryInterval = setInterval(() => {
                setSecondaryResendTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(secondaryInterval);
    }, [secondaryResendTimer]);

    const formatTimer = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    const handleSendPhoneOTP = async () => {
        const phone = formData.primaryContactNumber;

        // Step 1: Validate phone format
        if (!phone || phone.length !== 10) {
            setFieldErrors(prev => ({ ...prev, primaryContactNumber: language === 'hi' ? "कृपया एक वैध 10-अंकों का फोन नंबर दर्ज करें" : "Please enter a valid 10-digit phone number" }));
            return;
        }

        if (primaryResendTimer > 0) return;

        setPhoneOtpLoading(true);
        setFieldErrors(prev => ({ ...prev, primaryContactNumber: null }));
        setError(null);

        try {
            // Step 2: Check if phone already exists
            const checkRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/check-exists`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone })
            });
            const checkData = await checkRes.json();

            if (checkData.exists) {
                setFieldErrors(prev => ({ ...prev, primaryContactNumber: language === 'hi' ? "यह फोन नंबर पहले से पंजीकृत है" : "This phone number is already registered" }));
                setPhoneOtpLoading(false);
                return;
            }

            // Step 3: Only send OTP if phone doesn't exist
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone, isRegistration: true })
            });
            const data = await res.json();
            if (data.success) {
                setShowPhoneOTPField(true);
                setPrimaryResendTimer(30);
                toast.success(language === 'hi' ? "OTP आपके मोबाइल नंबर पर भेजा गया" : "OTP sent to your mobile number");
            } else {
                setFieldErrors(prev => ({ ...prev, primaryContactNumber: data.error || (language === 'hi' ? "OTP भेजने में विफल" : "Failed to send OTP") }));
            }
        } catch (err) {
            setFieldErrors(prev => ({ ...prev, primaryContactNumber: language === 'hi' ? "सर्वर से कनेक्ट नहीं हो सका" : "Failed to connect to server" }));
        } finally {
            setPhoneOtpLoading(false);
        }
    };

    const handleVerifyPhoneOTP = async () => {
        const phone = formData.primaryContactNumber;
        if (!phoneOtp || phoneOtp.length !== 6) {
            setFieldErrors(prev => ({ ...prev, primaryContactNumber: language === 'hi' ? "कृपया 6-अंकों का OTP दर्ज करें" : "Please enter the 6-digit OTP" }));
            return;
        }
        setPhoneOtpLoading(true);
        setFieldErrors(prev => ({ ...prev, primaryContactNumber: null }));
        setError(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone, otp: phoneOtp })
            });
            const data = await res.json();
            if (data.success) {
                setIsPhoneVerified(true);
                setShowPhoneOTPField(false);
                setPhoneOtp("");
                setPrimaryResendTimer(0);
                toast.success(language === 'hi' ? "फोन सफलतापूर्वक सत्यापित!" : "Phone verified successfully!");
            } else {
                setFieldErrors(prev => ({ ...prev, primaryContactNumber: data.error || "Invalid OTP" }));
            }
        } catch (err) {
            setFieldErrors(prev => ({ ...prev, primaryContactNumber: "Failed to connect to server" }));
        } finally {
            setPhoneOtpLoading(false);
        }
    };

    const handleSendSecondaryPhoneOTP = async () => {
        const phone = formData.secondaryContactNumber;

        // Step 1: Validate phone format
        if (!phone || phone.length !== 10) {
            setFieldErrors(prev => ({ ...prev, secondaryContactNumber: language === 'hi' ? "कृपया एक वैध 10-अंकों का फोन नंबर दर्ज करें" : "Please enter a valid 10-digit phone number" }));
            return;
        }

        if (secondaryResendTimer > 0) return;

        setSecondaryPhoneOtpLoading(true);
        setFieldErrors(prev => ({ ...prev, secondaryContactNumber: null }));
        setError(null);

        try {
            // Step 2: Check if secondary phone already exists (but allow same as primary)
            if (phone !== formData.primaryContactNumber) {
                const checkRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/check-exists`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone })
                });
                const checkData = await checkRes.json();

                if (checkData.exists) {
                    setFieldErrors(prev => ({ ...prev, secondaryContactNumber: language === 'hi' ? "यह फोन नंबर पहले से पंजीकृत है" : "This phone number is already registered" }));
                    setSecondaryPhoneOtpLoading(false);
                    return;
                }
            }

            // Step 3: Only send OTP if phone doesn't exist
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone, isRegistration: true })
            });
            const data = await res.json();
            if (data.success) {
                setShowSecondaryPhoneOTPField(true);
                setSecondaryResendTimer(30);
                toast.success(language === 'hi' ? "OTP आपके द्वितीयक मोबाइल नंबर पर भेजा गया" : "OTP sent to your secondary mobile number");
            } else {
                setFieldErrors(prev => ({ ...prev, secondaryContactNumber: data.error || (language === 'hi' ? "OTP भेजने में विफल" : "Failed to send OTP") }));
            }
        } catch (err) {
            setFieldErrors(prev => ({ ...prev, secondaryContactNumber: language === 'hi' ? "सर्वर से कनेक्ट नहीं हो सका" : "Failed to connect to server" }));
        } finally {
            setSecondaryPhoneOtpLoading(false);
        }
    };

    const handleVerifySecondaryPhoneOTP = async () => {
        const phone = formData.secondaryContactNumber;
        if (!secondaryPhoneOtp || secondaryPhoneOtp.length !== 6) {
            setFieldErrors(prev => ({ ...prev, secondaryContactNumber: language === 'hi' ? "कृपया 6-अंकों का OTP दर्ज करें" : "Please enter the 6-digit OTP" }));
            return;
        }
        setSecondaryPhoneOtpLoading(true);
        setFieldErrors(prev => ({ ...prev, secondaryContactNumber: null }));
        setError(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone, otp: secondaryPhoneOtp })
            });
            const data = await res.json();
            if (data.success) {
                setIsSecondaryPhoneVerified(true);
                setShowSecondaryPhoneOTPField(false);
                setSecondaryPhoneOtp("");
                setSecondaryResendTimer(0);
                toast.success(language === 'hi' ? "द्वितीयक फोन सफलतापूर्वक सत्यापित!" : "Secondary phone verified successfully!");
            } else {
                setFieldErrors(prev => ({ ...prev, secondaryContactNumber: data.error || "Invalid OTP" }));
            }
        } catch (err) {
            setFieldErrors(prev => ({ ...prev, secondaryContactNumber: "Failed to connect to server" }));
        } finally {
            setSecondaryPhoneOtpLoading(false);
        }
    };

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const status = urlParams.get('digilocker');
        const refid = urlParams.get('refid');

        if (status === 'success') {
            setDigilockerVerified(true);
            toast.success("Identity verified successfully via Digilocker!");

            // Fetch the actual data from backend
            if (refid) {
                const fetchDigiData = async () => {
                    try {
                        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/digilocker/status/${refid}`);
                        const data = await res.json();
                        if (data.success && data.data) {
                            setDigilockerData(data.data);
                            setDigilockerVerified(true);
                            setCurrentStep(4); // Ensure we stay on the verification step

                            setEncryptedItem('temp_digiVerified', 'true');
                            setEncryptedItem('temp_digiData', data.data); // setEncryptedItem handles stringify and encryption

                            if (data.data.aadhaarNumber) {
                                const last4 = data.data.aadhaarNumber.slice(-4);
                                const formattedAadhaar = `XXXX XXXX ${last4}`;
                                setFormData((prev: RegistrationFormData) => ({
                                    ...prev,
                                    aadhaarNumber: data.data.aadhaarNumber,
                                    aadhaarVerified: true,
                                    dob: data.data.dob || prev.dob,
                                    gender: data.data.gender || prev.gender,
                                    aadhaarName: data.data.name || prev.aadhaarName,
                                    aadhaarAddress: data.data.address || prev.aadhaarAddress,
                                    aadhaarPhoto: data.data.photo || prev.aadhaarPhoto
                                }));
                                setEncryptedItem('temp_aadhaar', formattedAadhaar);
                                // Persist Aadhaar photo to encrypted storage
                                if (data.data.photo) {
                                    setEncryptedItem('temp_aadhaarPhoto', data.data.photo);
                                }
                            }
                            toast.success("Identity details loaded!");
                        }
                    } catch (err) {
                        console.error("Error fetching digilocker data:", err);
                    }
                };
                fetchDigiData();
            }
            // Strip only the Digilocker-specific params — wiping the whole query string
            // (as a bare replaceState(pathname) would) drops "mode=kyc" too, which made
            // any later re-check of the URL treat this as a fresh registration and bounce
            // the user back to phone OTP instead of resuming the KYC verification step.
            urlParams.delete('digilocker');
            urlParams.delete('refid');
            const cleanedQs = urlParams.toString();
            window.history.replaceState({}, '', cleanedQs ? `${window.location.pathname}?${cleanedQs}` : window.location.pathname);
        } else if (status === 'error') {
            toast.error("Digilocker verification failed or was cancelled");
            urlParams.delete('digilocker');
            urlParams.delete('refid');
            const cleanedQs = urlParams.toString();
            window.history.replaceState({}, '', cleanedQs ? `${window.location.pathname}?${cleanedQs}` : window.location.pathname);
        }
    }, [language]);

    useEffect(() => {
        const fetchMainCategories = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/main-categories?limit=100`);
                const data = await res.json();
                if (data.success && data.data) {
                    // This site only onboards logistics & transportation businesses.
                    const activeCats = data.data.filter((c: any) => c.isActive && c.name === "Logistics & Transportation");
                    setMainCategories(activeCats);
                    // Trigger auto-translation for main categories if Hindi
                    if (language === 'hi') {
                        autoTranslateCategories(activeCats.map((c: any) => c.name));
                    }
                }
            } catch (err) {
                console.error("Error fetching categories:", err);
            }
        };
        fetchMainCategories();

        if (isUpdateMode || isKycMode) {
            const fetchBusinessData = async () => {
                const token = getDecryptedItem("businessToken");
                if (!token && !isKycMode) {
                    router.push("/login?type=business");
                    return;
                }
                setLoading(true);
                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/me`, {
                        headers: token ? { "Authorization": `Bearer ${token}` } : {},
                        credentials: 'include'
                    });
                    const data = await res.json();
                    if (!data.success && isKycMode) {
                        router.push("/login?type=business&redirect=" + encodeURIComponent("/community/register?mode=kyc"));
                        return;
                    }
                    if (data.success) {
                        const b = data.data;
                        if (isKycMode && b.kycStatus !== 'pending') {
                            // Nothing left to complete
                            router.replace('/profile');
                            return;
                        }
                        setFormData((prev: RegistrationFormData) => ({
                            ...prev,
                            businessName: b.businessName || "",
                            brandName: b.brandName || "",
                            establishmentYear: b.establishmentYear || "",
                            annualTurnover: b.annualTurnover || "",
                            businessType: b.businessType || "Service Based",
                            businessCategory: b.businessCategory || "Automotive",
                            subcategory: b.subcategory || [],
                            description: b.description || "",
                            targetMarket: b.targetMarket || [],
                            keywords: (b.keywords || []).join(", "),
                            gpsCoordinates: b.gpsCoordinates || { lat: 0, lng: 0, address: "" },
                            registeredOfficeAddress: b.registeredOfficeAddress || "",
                            state: b.state || "",
                            city: b.city || "",
                            pincode: b.pincode || "",
                            landmark: b.landmark || "",
                            fullAddress: b.fullAddress || "",
                            primaryContactNumber: b.primaryContactNumber || "",
                            secondaryContactNumber: b.secondaryContactNumber || "",
                            password: "",
                            confirmPassword: "",
                            officialWhatsAppNumber: b.officialWhatsAppNumber || "",
                            officialEmailAddress: b.officialEmailAddress || "",
                            businessHours: b.businessHours || initialBusinessHours,
                            aadhaarNumber: b.aadhaarNumber || "",
                            website: b.website || "",
                            joinBulkBuying: b.joinBulkBuying || false,
                            joinFraudAlerts: b.joinFraudAlerts || false,
                            isCustomCategory: false,
                            customCategory: "",
                            isCustomSubcategory: false,
                            customSubcategory: "",
                            acceptTerms: false
                        }));

                        setIsEmailVerified(true);
                        if (b.rejectionReason) setRejectionReason(b.rejectionReason);

                        // Update approval status and certificate URL
                        setApprovalStatus(b.approvalStatus || 'pending');
                        setCertificateUrl(b.certificateUrl || null);
                    }
                } catch (err) {

                } finally {
                    setLoading(false);
                }
            };
            fetchBusinessData();
        }
    }, [isUpdateMode, isKycMode, router]);

    // Poll for approval status when on review step
    useEffect(() => {
        if (currentStep !== 9 || approvalStatus !== 'pending') return;

        const pollInterval = setInterval(async () => {
            try {
                const token = getDecryptedItem("businessToken");
                if (!token) return;

                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/me`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.success && data.data) {
                    const newStatus = data.data.approvalStatus || 'pending';
                    const newCertUrl = data.data.certificateUrl || null;

                    setApprovalStatus(newStatus);
                    setCertificateUrl(newCertUrl);
                }
            } catch (err) {
                console.error("Error polling for approval:", err);
            }
        }, 5000); // Poll every 5 seconds

        return () => clearInterval(pollInterval);
    }, [currentStep, approvalStatus, language]);

    // Removed DigiLocker message listener

    // Removed handleDigiLockerVerify

    const handleLocateMe = () => {
        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser");
            return;
        }

        setIsLocating(true);
        setError(null);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;

                try {
                    const place = await reverseGeocode(latitude, longitude);

                    const city = place?.city || "";
                    const state = place?.state || "";
                    const pincode = place?.pincode || "";
                    const landmark = place?.poi || "";
                    const readableAddress = place?.formatted || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

                    setFormData((prev: RegistrationFormData) => ({
                        ...prev,
                        city: city || prev.city,
                        state: state || prev.state,
                        pincode: pincode || prev.pincode,
                        landmark: landmark || prev.landmark,
                        fullAddress: readableAddress || prev.fullAddress,
                        gpsCoordinates: {
                            ...prev.gpsCoordinates,
                            lat: latitude,
                            lng: longitude,
                            address: `${readableAddress} (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`
                        }
                    }));
                } catch (err) {
                    setFormData((prev: RegistrationFormData) => ({
                        ...prev,
                        gpsCoordinates: {
                            ...prev.gpsCoordinates,
                            lat: latitude,
                            lng: longitude,
                            address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                        }
                    }));
                } finally {
                    setIsLocating(false);
                }
            },
            (err) => {
                let msg = "Failed to get location";
                if (err.code === 1) msg = "Location permission denied";
                else if (err.code === 2) msg = "Location unavailable";
                else if (err.code === 3) msg = "Location request timed out";
                setError(msg);
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    };

    const validateStep = (step: number) => {
        const newErrors: Record<string, string | null> = {};
        let isValid = true;

        if (step === 1) {
            if (!formData.businessName.trim()) {
                newErrors.businessName = language === 'hi' ? "व्यवसाय का नाम आवश्यक है" : "Business name is required";
                isValid = false;
            }
            if (!formData.brandName?.trim()) {
                newErrors.brandName = language === 'hi' ? "ब्रांड का नाम आवश्यक है" : "Brand name is required";
                isValid = false;
            }
            if (!formData.businessCategory) {
                newErrors.businessCategory = language === 'hi' ? "व्यवसाय श्रेणी आवश्यक है" : "Business category is required";
                isValid = false;
            }
            if (formData.subcategory.length < 1) {
                newErrors.subcategory = language === 'hi' ? "कम से कम एक उप-श्रेणी आवश्यक है" : "At least one subcategory is required";
                isValid = false;
            }
            if (!formData.establishmentYear) {
                newErrors.establishmentYear = language === 'hi' ? "स्थापना वर्ष आवश्यक है" : "Establishment year is required";
                isValid = false;
            }
            if (!formData.annualTurnover) {
                newErrors.annualTurnover = language === 'hi' ? "वार्षिक टर्नओवर चुनें" : "Please select your annual turnover";
                isValid = false;
            }
            if (!formData.businessType) {
                newErrors.businessType = language === 'hi' ? "व्यवसाय का प्रकार चुनें" : "Please select business type";
                isValid = false;
            }
            if (!formData.description?.trim()) {
                newErrors.description = language === 'hi' ? "व्यवसाय का विवरण आवश्यक है" : "Business description is required";
                isValid = false;
            } else if (formData.description.trim().length < 50) {
                newErrors.description = language === 'hi' ? "व्यवसाय का विवरण कम से कम 50 अक्षरों का होना चाहिए" : "Business description must be at least 50 characters long";
                isValid = false;
            }
            if (!formData.keywords || formData.keywords.length < 1) {
                newErrors.keywords = language === 'hi' ? "कम से कम एक कीवर्ड आवश्यक है" : "At least one keyword is required";
                isValid = false;
            }
            if (formData.natureOfBusiness.length < 1) {
                newErrors.natureOfBusiness = language === 'hi' ? "व्यवसाय की प्रकृति चुनें" : "Please select nature of business";
                isValid = false;
            }
            if (formData.targetMarket.length < 1) {
                newErrors.targetMarket = language === 'hi' ? "कृपया लक्षित बाज़ार (B2B/B2C) चुनें" : "Please select target market (B2B/B2C)";
                isValid = false;
            }
        } else if (step === 2) {
            if (!formData.gpsCoordinates.address) {
                newErrors.gpsCoordinates = language === 'hi' ? "कृपया अपना स्थान लोकेट करें" : "Please locate your position";
                isValid = false;
            }
            if (!formData.state) {
                newErrors.state = language === 'hi' ? "राज्य आवश्यक है" : "State is required";
                isValid = false;
            }
            if (!formData.city) {
                newErrors.city = language === 'hi' ? "शहर आवश्यक है" : "City is required";
                isValid = false;
            }
            if (!formData.pincode || formData.pincode.length !== 6) {
                newErrors.pincode = language === 'hi' ? "वैध 6-अंकीय पिनकोड दर्ज करें" : "Enter a valid 6-digit pincode";
                isValid = false;
            }
            if (!formData.fullAddress.trim()) {
                newErrors.fullAddress = language === 'hi' ? "पूरा पता आवश्यक है" : "Full address is required";
                isValid = false;
            }
            if (!formData.registeredOfficeAddress.trim()) {
                newErrors.registeredOfficeAddress = language === 'hi' ? "पंजीकृत कार्यालय का पता आवश्यक है" : "Registered office address is required";
                isValid = false;
            }
            if (!formData.primaryContactNumber || formData.primaryContactNumber.length !== 10) {
                newErrors.primaryContactNumber = language === 'hi' ? "वैध 10-अंकीय नंबर दर्ज करें" : "Enter a valid 10-digit number";
                isValid = false;
            }
            if (!isPhoneVerified) {
                newErrors.primaryContactNumber = language === 'hi' ? "कृपया मोबाइल नंबर सत्यापित करें" : "Please verify your mobile number";
                isValid = false;
            }
            if (formData.secondaryContactNumber && formData.secondaryContactNumber.length !== 10) {
                newErrors.secondaryContactNumber = language === 'hi' ? "वैध 10-अंकीय द्वितीयक नंबर दर्ज करें" : "Enter a valid 10-digit secondary number";
                isValid = false;
            }
            if (formData.secondaryContactNumber && formData.secondaryContactNumber.length === 10 && !isSecondaryPhoneVerified) {
                newErrors.secondaryContactNumber = language === 'hi' ? "कृपया द्वितीयक नंबर सत्यापित करें" : "Please verify secondary number";
                isValid = false;
            }
            if (formData.secondaryContactNumber && formData.secondaryContactNumber === formData.primaryContactNumber) {
                newErrors.secondaryContactNumber = language === 'hi' ? "प्राथमिक और द्वितीयक नंबर समान नहीं हो सकते" : "Primary and Secondary numbers cannot be the same";
                isValid = false;
            }
            if (!formData.officialWhatsAppNumber || formData.officialWhatsAppNumber.length !== 10) {
                newErrors.officialWhatsAppNumber = language === 'hi' ? "वैध 10-अंकीय व्हाट्सएप नंबर दर्ज करें" : "Enter a valid 10-digit WhatsApp number";
                isValid = false;
            }
            if (!formData.officialEmailAddress) {
                newErrors.officialEmailAddress = language === 'hi' ? "ईमेल आवश्यक है" : "Email is required";
                isValid = false;
            }
            if (!isEmailVerified) {
                newErrors.officialEmailAddress = language === 'hi' ? "कृपया ईमेल सत्यापित करें" : "Please verify email";
                isValid = false;
            }

            // --- PASSWORD VALIDATION ---
            const password = formData.password;
            if (!password || password.length < 8) {
                newErrors.password = language === 'hi' ? "पासवर्ड कम से कम 8 अंकों का होना चाहिए" : "Password must be at least 8 characters";
                isValid = false;
            } else {
                const hasUpper = /[A-Z]/.test(password);
                const hasNumber = /[0-9]/.test(password);
                const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

                if (!hasUpper || !hasNumber || !hasSpecial) {
                    newErrors.password = language === 'hi'
                        ? "पासवर्ड में कम से कम 1 बड़ा अक्षर, 1 नंबर और 1 विशेष अक्षर होना चाहिए"
                        : "Password must have at least 1 uppercase, 1 number and 1 special character";
                    isValid = false;
                }
            }

            if (formData.password !== formData.confirmPassword) {
                newErrors.confirmPassword = language === 'hi' ? "पासवर्ड मेल नहीं खाते" : "Passwords do not match";
                isValid = false;
            }
        } else if (step === 4) {
            if (!digilockerVerified) {
                newErrors.aadhaarNumber = language === 'hi' ? "कृपया DigiLocker से अपना आधार सत्यापित करें" : "Please verify your Aadhaar via DigiLocker";
                isValid = false;
            } else {
                if (!files['aadhaarCard']) {
                    newErrors.aadhaarCard = language === 'hi' ? "आधार कार्ड (सामने) फोटो आवश्यक है" : "Aadhaar Card (Front) photo is required";
                    isValid = false;
                }
                if (!files['aadhaarBack']) {
                    newErrors.aadhaarBack = language === 'hi' ? "आधार कार्ड (पीछे) फोटो आवश्यक है" : "Aadhaar Card (Back) photo is required";
                    isValid = false;
                }
                if (formData.aadhaarNumber && !formData.aadhaarNumber.includes('X') && !validateAadhaar(formData.aadhaarNumber.replace(/\s/g, ''))) {
                    newErrors.aadhaarNumber = language === 'hi' ? "कृपया एक वैध 12-अंकीय आधार नंबर दर्ज करें" : "Please enter a valid 12-digit Aadhaar number";
                    isValid = false;
                }
            }
        } else if (step === 5) {
            const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
            if (!formData.panNumber || !panPattern.test(formData.panNumber)) {
                newErrors.panNumber = language === 'hi' ? "वैध 10-अंकीय पैन नंबर आवश्यक है (उदा: ABCDE1234F)" : "Valid 10-digit PAN number is required (e.g. ABCDE1234F)";
                isValid = false;
            }
            if (!files['panCard']) {
                newErrors.panCard = language === 'hi' ? "पैन कार्ड फोटो अपलोड करना आवश्यक है" : "PAN card photo is required";
                isValid = false;
            }
        } else if (step === 6) {
            if (formData.ownerPhoto !== "verified" || !files['ownerPhoto']) {
                newErrors.ownerPhoto = language === 'hi' ? "कृपया चेहरा सत्यापन पूरा करें" : "Please complete face verification";
                isValid = false;
            }
        } else if (step === 7) {
            if (!coverImage) {
                newErrors.coverImage = language === 'hi' ? "कवर फोटो (दुकान के सामने की फोटो) आवश्यक है" : "Cover photo (Store front photo) is required";
                isValid = false;
            }
        }

        setFieldErrors(newErrors);
        return isValid;
    };

    const nextStep = async () => {
        if (!isUpdateMode) {
            // Validate step (at minimum for passwords to match)
            if (!validateStep(currentStep)) return;

            // Strict Existence Check for Step 2 (Phone & Email) before moving to Step 3
            if (currentStep === 2) {
                setLoading(true);
                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/check-exists`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            email: formData.officialEmailAddress,
                            phone: formData.primaryContactNumber
                        })
                    });
                    const data = await res.json();
                    if (data.exists) {
                        if (data.type === 'email') {
                            setFieldErrors(prev => ({ ...prev, officialEmailAddress: data.message || 'Email already registered' }));
                        } else {
                            setFieldErrors(prev => ({ ...prev, primaryContactNumber: data.message || 'Phone number already registered' }));
                        }
                        setLoading(false);
                        return;
                    }
                } catch (err) {
                    console.error("Existence check failed:", err);
                }
                setLoading(false);
            }
        }
        setError(null);
        lastStepChangeTime.current = Date.now();
        if (!isUpdateMode && !isKycMode && currentStep === 2) {
            // Basic listing (Identity + Contact) is done: payment comes next, KYC after payment
            setCurrentStep(9);
            setTimeout(() => {
                formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 50);
            return;
        }
        setCurrentStep(prev => Math.min(prev + 1, 8));
        setTimeout(() => {
            formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
    };
    const prevStep = () => {
        lastStepChangeTime.current = Date.now();
        if (currentStep === 9 && !isUpdateMode && !isKycMode) {
            setCurrentStep(2);
        } else {
            setCurrentStep(prev => Math.max(prev - 1, isKycMode ? 3 : 1));
        }
        setTimeout(() => {
            formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
    };

    // Complete form reset to initial state
    const resetCompleteForm = () => {
        setCurrentStep(1);
        setFormData({
            businessName: "",
            brandName: "",
            establishmentYear: "",
            annualTurnover: "",
            businessType: "Service",
            natureOfBusiness: [],
            customNatureOfBusiness: "",
            targetMarket: [],
            businessCategory: "",
            subcategory: [],
            description: "",
            keywords: "",
            isServiceGlobal: "Local",
            serviceAreas: [],
            serviceLocations: [],
            gpsCoordinates: { lat: 28.6139, lng: 77.2090, address: "" },
            registeredOfficeAddress: "",
            state: "",
            city: "",
            pincode: "",
            landmark: "",
            fullAddress: "",
            primaryContactNumber: "",
            secondaryContactNumber: "",
            password: "",
            confirmPassword: "",
            officialWhatsAppNumber: "",
            officialEmailAddress: "",
            businessHours: initialBusinessHours,
            aadhaarNumber: "",
            aadhaarVerified: false,
            gstNumber: "",
            gstVerified: false,
            panNumber: "",
            joinBulkBuying: true,
            joinFraudAlerts: true,
            isCustomCategory: false,
            customCategory: "",
            customCategoryName: "",
            isCustomSubcategory: false,
            customSubcategory: "",
            acceptTerms: false,
            dob: "",
            gender: "",
            website: "",
            aadhaarAddress: "",
            aadhaarName: "",
            msmeCertificate: "",
            panCard: "",
            electricityBill: "",
            ownerPhoto: "",
            aadhaarPhoto: ""
        } as RegistrationFormData);
        setFiles({});
        setFieldErrors({});
        setIsPhoneVerified(false);
        setIsSecondaryPhoneVerified(false);
        setIsEmailVerified(false);
        setDigilockerVerified(false);
        setCoverImage(null);
        setGalleryImages([]);
        setCatalogImages([]);
    };

    const resetCurrentStep = () => {
        // Reset only current step's data
        if (currentStep === 1) {
            // Step 1: Identity
            setFormData((prev: RegistrationFormData) => ({
                ...prev,
                businessName: "",
                brandName: "",
                establishmentYear: "",
                annualTurnover: "",
                businessType: "",
                businessCategory: "",
                subcategory: [],
                description: "",
                keywords: "",
                natureOfBusiness: [],
                customNatureOfBusiness: "",
                targetMarket: [],
            }));
        } else if (currentStep === 2) {
            // Step 2: Location & Contact
            setFormData((prev: RegistrationFormData) => ({
                ...prev,
                gpsCoordinates: { lat: 28.6139, lng: 77.2090, address: "" },
                state: "",
                city: "",
                pincode: "",
                landmark: "",
                fullAddress: "",
                registeredOfficeAddress: "",
                primaryContactNumber: "",
                secondaryContactNumber: "",
                password: "",
                confirmPassword: "",
                officialWhatsAppNumber: "",
                officialEmailAddress: "",
            }));
            setFieldErrors({});
            setIsPhoneVerified(false);
            setIsSecondaryPhoneVerified(false);
            setIsEmailVerified(false);
        } else if (currentStep === 3) {
            // Step 3: Operations
            setFormData((prev: RegistrationFormData) => ({
                ...prev,
                businessHours: {
                    monday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                    tuesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                    wednesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                    thursday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                    friday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
                    saturday: { isOpen: false, slots: [{ open: "10:00", close: "14:00" }] },
                    sunday: { isOpen: false, slots: [{ open: "10:00", close: "14:00" }] },
                },
                isServiceGlobal: "",
                serviceAreas: [],
                serviceLocations: [],
            }));
        } else if (currentStep === 4) {
            // Step 4: Face Verification
            setFormData((prev: RegistrationFormData) => ({ ...prev, ownerPhoto: "" }));
            setFiles(prev => {
                const newFiles = { ...prev };
                delete newFiles.ownerPhotoRight;
                delete newFiles.ownerPhoto;
                delete newFiles.ownerPhotoLeft;
                return newFiles;
            });
            localStorage.removeItem('temp_face_photos');
            localStorage.removeItem('temp_face_step');
            setDigilockerVerified(false);
        } else if (currentStep === 5) {
            // Step 5: Additional Docs (PAN, GST, etc)
            setFormData((prev: RegistrationFormData) => ({
                ...prev,
                panNumber: "",
                gstNumber: "",
                gstVerified: false,
            }));
            setFiles(prev => {
                const newFiles = { ...prev };
                delete newFiles.panCard;
                delete newFiles.gstProof;
                delete newFiles.msmeCertificate;
                delete newFiles.electricityBill;
                delete newFiles.aadhaarCard;
                delete newFiles.aadhaarBack;
                return newFiles;
            });
        } else if (currentStep === 6) {
            // Step 6: Face Verification (second)
            setFormData((prev: RegistrationFormData) => ({ ...prev, ownerPhoto: "" }));
            setFiles(prev => {
                const newFiles = { ...prev };
                delete newFiles.ownerPhoto;
                return newFiles;
            });
        } else if (currentStep === 7) {
            // Step 7: Gallery
            setCoverImage(null);
            setGalleryImages([]);
            setCatalogImages([]);
            setFiles(prev => {
                const newFiles = { ...prev };
                delete newFiles.coverImage;
                delete newFiles.gallery;
                delete newFiles.catalog;
                return newFiles;
            });
            localStorage.removeItem('temp_img_cover');
            localStorage.removeItem('temp_imgs_gallery');
            localStorage.removeItem('temp_imgs_catalog');
        } else if (currentStep === 8) {
            // Step 8: Community
            setFormData((prev: RegistrationFormData) => ({
                ...prev,
                joinBulkBuying: true,
                joinFraudAlerts: true,
                acceptTerms: false,
            }));
        }
        toast.success(language === 'hi' ? "स्टेप रीसेट हो गया" : "Step reset successfully!");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Safety check to prevent auto-click when transitioning from Step 5 to 6
        if (Date.now() - lastStepChangeTime.current < 500) {
            console.log("Submit blocked: Too fast after step change");
            return;
        }

        // Don't auto-submit on earlier steps - let nextStep handle progression
        if (currentStep < 8) {
            return;
        }

        // --- ONLY PROCESS PAYMENT ON STEP 8 ---
        if (currentStep === 8 && !isKycMode) {
            setLoading(true);
            setError(null);

            // FIRST: Validate ALL STEPS 1-7 before attempting payment
            if (!isUpdateMode) {
                for (let i = 1; i <= 7; i++) {
                    if (!validateStep(i)) {
                        setCurrentStep(i);
                        setLoading(false);
                        setError(language === 'hi'
                            ? `कृपया सभी आवश्यक जानकारी भरें (Step ${i})`
                            : `Please fill all required fields in Step ${i}`);
                        return;
                    }
                }

                // Check Terms & Conditions
                if (!formData.acceptTerms) {
                    setFieldErrors(prev => ({ ...prev, acceptTerms: language === 'hi' ? "नियम और शर्तें स्वीकार करनी होगी" : "You must accept the Terms and Conditions" }));
                    setLoading(false);
                    return;
                }

                // Check if phone is verified from database
                if (!isPhoneVerified) {
                    setError(language === 'hi' ? "कृपया पहले अपना फोन नंबर सत्यापित करें" : "Please verify your phone number first");
                    setCurrentStep(1);
                    setLoading(false);
                    return;
                }
            }

            // SECOND: Validate step 8 itself
            if (!validateStep(8)) {
                setLoading(false);
                return;
            }

            // THIRD: Only then proceed with payment
            await handlePrePaymentVictory();
            return;
        }


        const buildApiBody = () => {
            const apiBody = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                // Skip fields that are handled as files separately to reduce payload size
                const fileFields = ['aadhaarCard', 'aadhaarBack', 'panCard', 'gstProof', 'ownerProof', 'msmeCertificate', 'electricityBill', 'ownerPhoto', 'ownerIdentityProof', 'establishmentProof', 'certifications', 'bannerImage'];
                if (fileFields.includes(key)) return;
                // KYC only sends what steps 3-8 collect; the basic details were saved at registration
                const basicDetailKeys = ['businessName', 'brandName', 'establishmentYear', 'annualTurnover', 'establishmentMonth', 'businessType', 'natureOfBusiness', 'customNatureOfBusiness', 'targetMarket', 'businessCategory', 'subcategory', 'description', 'keywords', 'isServiceGlobal', 'serviceAreas', 'serviceLocations', 'gpsCoordinates', 'registeredOfficeAddress', 'state', 'city', 'pincode', 'landmark', 'fullAddress', 'primaryContactNumber', 'secondaryContactNumber', 'password', 'confirmPassword', 'officialWhatsAppNumber', 'officialEmailAddress', 'isCustomCategory', 'customCategory', 'customCategoryName', 'isCustomSubcategory', 'customSubcategory'];
                if (isKycMode && basicDetailKeys.includes(key)) return;

                if ((key === 'subcategory' || key === 'natureOfBusiness') && Array.isArray(value)) {
                    value.forEach(item => apiBody.append(key, item as string));
                } else if (typeof value === 'object' && value !== null) {
                    apiBody.append(key, JSON.stringify(value));
                } else {
                    apiBody.append(key, (value ?? "").toString());
                }
            });
            // Images from Step 5
            if (coverImage) apiBody.append("coverImage", coverImage);
            galleryImages.forEach(file => apiBody.append("gallery", file));
            catalogImages.forEach(file => apiBody.append("catalog", file));

            // Log all files being sent
            console.log('[DEBUG] Files object keys:', Object.keys(files));
            Object.entries(files).forEach(([key, value]) => {
                if (key === 'coverImage' || key === 'gallery' || key === 'catalog') return; // Handled separately
                if (value instanceof File) {
                    console.log(`[DEBUG] Adding file: ${key} (${value.size} bytes)`);
                    apiBody.append(key, value);
                }
                else if (Array.isArray(value)) {
                    console.log(`[DEBUG] Adding array field: ${key} (${value.length} items)`);
                    value.forEach(file => apiBody.append(key, file));
                }
            });

            // Identity source for commission gating
            apiBody.append("registrationSource", "organic");
            // New registrations only carry the basic details; KYC is completed after payment
            if (!isUpdateMode && !isKycMode) apiBody.append("kycPending", "true");
            apiBody.append("planType", selectedPlan);

            return apiBody;
        };

        if (isKycMode) {
            setLoading(true);
            setError(null);
            for (let i = 3; i <= 8; i++) {
                if (!validateStep(i)) {
                    setCurrentStep(i);
                    setLoading(false);
                    setError(language === 'hi'
                        ? `कृपया सभी आवश्यक जानकारी भरें (Step ${i})`
                        : `Please fill all required fields in Step ${i}`);
                    return;
                }
            }
            const kycToken = getDecryptedItem("businessToken");
            const kycHeaders: any = {};
            if (kycToken) kycHeaders["Authorization"] = `Bearer ${kycToken}`;
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/complete-kyc`, {
                    method: "POST", headers: kycHeaders, credentials: 'include', body: buildApiBody()
                });
                const contentType = res.headers.get("content-type");
                if (contentType && contentType.includes("application/json")) {
                    const data = await res.json();
                    if (data.success) {
                        // Login stays closed until the team approves the listing, so end this session now
                        try {
                            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/logout`, { credentials: 'include' });
                        } catch (e) { /* the server refuses this session anyway */ }
                        removeEncryptedItem("businessToken");
                        try { localStorage.removeItem('dbi_has_session'); } catch (e) { }
                        setKycSubmitted(true);
                        toast.success(language === 'hi' ? "केवाईसी जमा हो गया" : "KYC submitted for verification!");
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                        setError(data.error || "KYC submission failed");
                    }
                } else {
                    setError(`Server Error: ${res.status} ${res.statusText}`);
                }
            } catch (err) {
                setError("Network error or server connection failed.");
            } finally {
                setLoading(false);
            }
            return;
        }

        if (isUpdateMode) {
            const token = getDecryptedItem("businessToken");
            const headers: any = {};
            if (token) headers["Authorization"] = `Bearer ${token}`;

            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/update-details`, {
                    method: "PUT", headers, body: buildApiBody()
                });
                const contentType = res.headers.get("content-type");
                if (contentType && contentType.includes("application/json")) {
                    const data = await res.json();
                    if (data.success) {
                        setSuccess(true);
                    } else {
                        setError(data.error || "Update failed");
                    }
                } else {
                    setError(`Server Error: ${res.status} ${res.statusText}`);
                }
            } catch (err) {
                setError("Network error or server connection failed.");
            } finally {
                setLoading(false);
            }
            return;
        }

        // --- NEW REGISTRATION FLOW ---
        // The Pay button stays disabled until the terms are ticked, so no alert is needed here
        if (!formData.acceptTerms) {
            setLoading(false);
            return;
        }
        try {
            // Validation check removed as requested

            // 1. Create Payment Subscription instead of order
            const orderRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/create-payment-order`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.businessName,
                    email: formData.officialEmailAddress,
                    contact: formData.primaryContactNumber,
                    planType: selectedPlan
                })
            });
            const contentType = orderRes.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                setError(`Server Error while creating order.`);
                setLoading(false);
                return;
            }

            const orderData = await orderRes.json();

            if (!orderData.success) {
                setError(orderData.error || "Failed to create payment order");
                setLoading(false);
                return;
            }

            // 2. Open Razorpay Checktout Modal
            const resLoader = await loadRazorpayScript();
            if (!resLoader) {
                setError("Failed to load payment gateway. Please check your internet connection.");
                setLoading(false);
                return;
            }



            const options: any = {
                key: orderData.keyId,
                ...(orderData.orderId?.startsWith('sub_')
                    ? { subscription_id: orderData.orderId }
                    : { order_id: orderData.orderId }),
                name: "Digital Book Of India",
                description: `${planLabelOf(selectedPlan)} Subscription (₹${planPricing.total.toLocaleString('en-IN')} incl. GST)`,
                handler: async function (paymentResponse: any) {

                    try {
                        setLoading(true);

                        // 2.5 Capture Digital Visiting Card for backend email
                        let visitingCardBlob = null;
                        if (hiddenCardRef.current) {
                            try {
                                const html2canvas = (await import('html2canvas')).default;
                                const canvas = await html2canvas(hiddenCardRef.current, {
                                    scale: 2,
                                    useCORS: true,
                                    allowTaint: true,
                                    backgroundColor: "#ffffff",
                                    logging: false
                                });
                                visitingCardBlob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
                            } catch (e) {
                                console.error("Error capturing visiting card for email", e);
                            }
                        }

                        // 3. Register Business with Payment Details after successful payment
                        console.log('📤 Sending registration data to backend...');
                        const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/register`, {
                            method: "POST",
                            body: (() => {
                                const body = buildApiBody();
                                body.append("razorpay_order_id", paymentResponse.razorpay_order_id || orderData.orderId);
                                body.append("razorpay_payment_id", paymentResponse.razorpay_payment_id);
                                body.append("razorpay_signature", paymentResponse.razorpay_signature);
                                if (visitingCardBlob) {
                                    body.append("visitingCard", visitingCardBlob, "visiting-card.png");
                                }
                                console.log('✓ FormData prepared with payment details');
                                return body;
                            })()
                        });
                        console.log('📥 Backend response status:', verifyRes.status);
                        const verifyContentType = verifyRes.headers.get("content-type");
                        if (verifyContentType && verifyContentType.includes("application/json")) {
                            const verifyData = await verifyRes.json();
                            console.log('📋 Backend response:', verifyData);
                            if (verifyData.success) {
                                if (verifyData.invoiceUrl) {
                                    setInvoiceUrl(verifyData.invoiceUrl);
                                    setEncryptedItem('paymentInvoiceUrl', verifyData.invoiceUrl);
                                }
                                if (verifyData.invoiceNo) {
                                    setInvoiceNo(verifyData.invoiceNo);
                                    setEncryptedItem('paymentInvoiceNo', verifyData.invoiceNo);
                                }

                                // Robust fallback URL construction
                                if (verifyData.invoiceNo && !verifyData.invoiceUrl) {
                                    const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
                                    const domain = apiUrl.includes('/api') ? apiUrl.split('/api')[0] : apiUrl;
                                    setInvoiceUrl(`${domain}/uploads/invoices/${verifyData.invoiceNo}.pdf`);
                                }

                                // Save form data so it persists across page refreshes
                                setEncryptedItem('registrationFormData', JSON.stringify(formData));

                                // Save token for authenticated requests
                                if (verifyData.token) {
                                    setEncryptedItem("businessToken", verifyData.token);
                                }

                                // Capture the Logistics-category decision BEFORE resetCompleteForm()
                                // below wipes formData, so the success screen can still offer the
                                // optional Logistics Partner profile (step 9 add-on) afterwards.
                                const logisticsSignup = isLogisticsCategorySelection(formData);
                                setIsLogisticsSignup(logisticsSignup);
                                setEncryptedItem('dbi_last_registration_is_logistics', logisticsSignup ? 'true' : 'false');

                                // Treat any response as success and show payment success page
                                // Validation is disabled - admin will verify manually
                                setPaymentSuccess(true);
                                // Save success state to localStorage so it persists on refresh
                                setEncryptedItem('paymentSuccess', 'true');

                                // Complete form reset
                                resetCompleteForm();

                                toast.success("Payment Successful!");
                                // CLEAR ENTIRE STORAGE - Complete cleanup
                                // Remove all encrypted items
                                const keysToRemove = [
                                    'temp_phoneVerified',
                                    'temp_secondaryPhoneVerified',
                                    'temp_emailVerified',
                                    'temp_gstVerified',
                                    'temp_digiVerified',
                                    'temp_gstName',
                                    'temp_pan',
                                    'temp_aadhaar',
                                    'temp_digiData',
                                    'temp_aadhaarPhoto',
                                    'dbi_registration_form',
                                    'dbi_registration_step',
                                    'temp_gstVerified',
                                ];
                                keysToRemove.forEach(key => removeEncryptedItem(key));

                                // Clear all document file data and metadata
                                const docFields = ['aadhaarCard', 'aadhaarBack', 'panCard', 'gstProof', 'msmeCertificate', 'electricityBill'];
                                docFields.forEach(field => {
                                    removeEncryptedItem(`temp_file_data_${field}`);
                                    removeEncryptedItem(`temp_file_meta_${field}`);
                                });

                                // Clear all localStorage items related to registration
                                const localStorageKeysToRemove = [
                                    'temp_img_cover',
                                    'temp_imgs_gallery',
                                    'temp_imgs_catalog',
                                    'temp_face_photos',
                                    'temp_face_step',
                                ];
                                localStorageKeysToRemove.forEach(key => localStorage.removeItem(key));

                                // Clear any remaining DBI-related items from localStorage
                                Object.keys(localStorage).forEach(key => {
                                    if (key.startsWith('temp_') || key.startsWith('dbi_') || key.includes('registration')) {
                                        localStorage.removeItem(key);
                                    }
                                });

                                console.log('✓ All registration data cleared from storage');
                            } else {
                                // Payment succeeded but saving the business to the database FAILED.
                                // Do NOT fake success here — that hides the real error and wipes the
                                // user's already-paid-for data with no way to recover it.
                                console.error('❌ Registration failed AFTER successful payment. Payment ID:', paymentResponse.razorpay_payment_id, 'Server response:', verifyData);
                                setPaymentSuccess(false);
                                setSuccess(false);
                                setError(
                                    verifyData.error ||
                                    "Payment was successful, but we couldn't save your registration. Please contact support with your Payment ID: " + paymentResponse.razorpay_payment_id
                                );
                                toast.error(verifyData.error || "Registration failed after payment. Please contact support.");
                                // Keep form data + files in storage so the user doesn't lose everything
                                // and support/dev can retry the submission without re-charging them.
                                setEncryptedItem('lastFailedPaymentId', paymentResponse.razorpay_payment_id);
                            }
                        } else {
                            const rawBody = await verifyRes.text().catch(() => '');
                            console.error('❌ Registration Server Error (non-JSON response). Status:', verifyRes.status, 'Payment ID:', paymentResponse.razorpay_payment_id, 'Body:', rawBody);
                            setError(`Registration Server Error: ${verifyRes.status}. Payment was successful — please contact support with Payment ID: ${paymentResponse.razorpay_payment_id}`);
                        }
                    } catch (err) {
                        console.error('❌ Registration submission threw an exception AFTER successful payment. Payment ID:', paymentResponse?.razorpay_payment_id, 'Error:', err);
                        setError((err instanceof Error ? err.message : "Registration submission error.") + " Payment was successful — please contact support with Payment ID: " + paymentResponse?.razorpay_payment_id);
                    } finally {
                        setLoading(false);
                    }
                },
                prefill: {
                    name: formData.businessName,
                    email: formData.officialEmailAddress,
                    contact: formData.primaryContactNumber
                },
                theme: { color: "#10b981" },
                modal: {
                    ondismiss: function () {
                        setLoading(false);
                        // Data is preserved - user can try payment again
                    }
                }

            };


            const paymentObject = new (window as any).Razorpay(options);
            paymentObject.on("payment.failed", function (response: any) {

                setLoading(false);
                setError("Payment failed: " + response.error.description);
            });
            paymentObject.open();

        } catch (err: any) {
            setError(err.message || "Failed to initiate payment. Please try again.");
            setLoading(false);
        }
    };

    // Helper for WhatsApp Automation (Placeholder for backend trigger)
    const triggerWhatsAppSuccess = async () => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/whatsapp-verification-success`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    phone: formData.primaryContactNumber,
                    businessName: formData.businessName
                })
            });
        } catch (e) {
            console.error("WhatsApp trigger failed", e);
        }
    };

    const handlePrePaymentVictory = () => {
        // Trigger WhatsApp automation
        triggerWhatsAppSuccess();
        // Move to Victory Step
        setCurrentStep(9);
        // Reset loading state
        setLoading(false);
    };

    const renderStep = () => {
        // Show payment success page if payment just succeeded.
        // This MUST be checked before the phone-verification gate below:
        // resetCompleteForm() (called right after a successful payment)
        // sets isPhoneVerified back to false, which would otherwise bounce
        // the user back to the phone verification screen instead of showing success.
        if (kycSubmitted) {
            return (
                <div className="w-full max-w-2xl mx-auto py-12 text-center space-y-5">
                    <div className="w-20 h-20 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                    </div>
                    <h2 className="text-3xl font-black uppercase text-slate-900">
                        {language === 'hi' ? "आपका केवाईसी पूरा हो गया!" : "Your KYC is completed!"}
                    </h2>
                    <p className="text-slate-600 max-w-md mx-auto font-medium">
                        {language === 'hi'
                            ? "आपका केवाईसी पूरा हो गया है। हमारी टीम आपकी जानकारी का सत्यापन करेगी और 3 से 4 दिनों में आपकी अप्रूवल हो जाएगी। अप्रूवल के बाद ही आप लॉगिन कर पाएँगे।"
                            : "Your KYC is completed. Our team will verify your details and your approval will be done within 3 to 4 days. You will be able to log in once your listing is approved."}
                    </p>
                    <Button onClick={() => router.push('/')} className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold uppercase tracking-widest text-xs h-11 px-8">
                        {language === 'hi' ? "होम पर जाएँ" : "Back to home"}
                    </Button>
                </div>
            );
        }

        if (paymentSuccess) {
            return (
                <>
                    {/* ── Hidden Card for Downloads (Off-screen) ── */}
                    <div className="fixed -left-[2000px] top-0 pointer-events-none">
                        {(() => {
                            const photoSrc = (() => {
                                if (digilockerData?.photo) {
                                    return digilockerData.photo.startsWith('data:')
                                        ? digilockerData.photo
                                        : `data:image/jpeg;base64,${digilockerData.photo}`;
                                }
                                if (formData.ownerPhoto && typeof formData.ownerPhoto === 'string') {
                                    return formData.ownerPhoto.startsWith('data:')
                                        ? formData.ownerPhoto
                                        : `data:image/jpeg;base64,${formData.ownerPhoto}`;
                                }
                                return null;
                            })();
                            let address = formData.aadhaarAddress || formData.registeredOfficeAddress || formData.fullAddress || '';
                            if (formData.city && !address.includes(formData.city)) address += `, ${formData.city}`;
                            if (formData.state && !address.includes(formData.state)) address += `, ${formData.state}`;
                            if (formData.pincode && !address.includes(formData.pincode)) address += ` - ${formData.pincode}`;
                            return (
                                <DigitalVisitingCard
                                    ref={cardRef}
                                    businessName={gstBusinessName || formData.businessName || ''}
                                    category={formData.businessCategory || ''}
                                    description={formData.description || ''}
                                    phone={formData.primaryContactNumber || ''}
                                    whatsappNumber={formData.officialWhatsAppNumber || formData.primaryContactNumber || ''}
                                    secondaryPhone={formData.secondaryContactNumber || ''}
                                    email={formData.officialEmailAddress || ''}
                                    website={formData.website || ''}
                                    address={address}
                                    gstNumber={formData.gstNumber || ''}
                                    photoSrc={photoSrc}
                                    qrDataUrl={qrDataUrl}
                                />
                            );
                        })()}
                    </div>

                    <StepPaymentSuccess
                        businessName={formData.businessName}
                        language={language}
                        invoiceUrl={invoiceUrl}
                        invoiceNo={invoiceNo}
                        onDownloadCard={downloadVisitingCard}
                        onCompleteKyc={() => router.push('/community/register?mode=kyc')}
                        isLogisticsBusiness={isLogisticsSignup}
                        onCompleteLogisticsProfile={() => router.push('/register/logistics')}
                    />
                </>
            );
        }

        // Show phone verification first if not verified
        if (!isPhoneVerified) {
            return (
                <StepPhoneVerification
                    language={language}
                    t={t}
                    primaryContactNumber={formData.primaryContactNumber}
                    setFormData={setFormData}
                    phoneOtpLoading={phoneOtpLoading}
                    phoneOtp={phoneOtp}
                    setPhoneOtp={setPhoneOtp}
                    showPhoneOTPField={showPhoneOTPField}
                    handleSendPhoneOTP={handleSendPhoneOTP}
                    handleVerifyPhoneOTP={handleVerifyPhoneOTP}
                    primaryResendTimer={primaryResendTimer}
                    formatTimer={formatTimer}
                    isPhoneVerified={isPhoneVerified}
                    fieldErrors={fieldErrors}
                />
            );
        }

        // Show Registration Mode selection if pending
        if (isPhoneVerified && registrationMode === 'pending') {
            return (
                <StepRegistrationMode
                    language={language}
                    onSelectMode={setRegistrationMode}
                />
            );
        }

        // Show Assisted mode success page
        if (isPhoneVerified && registrationMode === 'assisted') {
            return (
                <div className="w-full max-w-2xl mx-auto py-12 text-center">
                    <div className="w-20 h-20 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <MessageCircle className="w-10 h-10 text-amber-400" />
                    </div>
                    <h2 className="text-3xl font-black uppercase text-white mb-4">
                        {language === 'hi' ? "हम जल्द ही संपर्क करेंगे!" : "We will contact you shortly!"}
                    </h2>
                    <p className="text-white/60 mb-8 max-w-md mx-auto">
                        {language === 'hi' 
                            ? `हमारे विशेषज्ञ आपको ${formData.primaryContactNumber} पर कॉल करके पंजीकरण में मदद करेंगे।` 
                            : `One of our experts will call you at ${formData.primaryContactNumber} to help you complete your registration.`}
                    </p>
                    <Button onClick={() => setRegistrationMode('self')} variant="outline" className="border-white/10 text-white/60 hover:text-white">
                        {language === 'hi' ? "वापस जाएँ और स्वयं भरें" : "Go back and fill it myself"}
                    </Button>
                </div>
            );
        }

        const commonProps = {
            formData: formData as any,
            setFormData: setFormData as React.Dispatch<React.SetStateAction<RegistrationFormData>>,
            fieldErrors,
            setFieldErrors,
            language,
            t,
            handleInputChange,
            handleKeyUp,
            handleBlur,
            toggleVoiceInput,
            isListening,
            listeningField,
        };

        switch (currentStep) {
            case 1:
                return (
                    <Step1Identity
                        {...commonProps}
                        tc={tc}
                        catSearchTerm={catSearchTerm}
                        setCatSearchTerm={setCatSearchTerm}
                        showCatSuggestions={showCatSuggestions}
                        setShowCatSuggestions={setShowCatSuggestions}
                        isCatLoading={isCatLoading}
                        googleCategories={googleCategories}
                        mainCategories={mainCategories}
                        catSuggestionRef={catSuggestionRef as any}
                        areaInput={areaInput}
                        setAreaInput={setAreaInput}
                        addServiceArea={addServiceArea}
                        removeServiceArea={removeServiceArea}
                        addServiceLocation={addServiceLocation}
                        removeServiceLocation={removeServiceLocation}
                        updateServiceLocation={updateServiceLocation}
                        keywordInput={keywordInput}
                        setKeywordInput={setKeywordInput}
                        keywordSuggestions={keywordSuggestions}
                        showKeywordSuggestions={showKeywordSuggestions}
                        setShowKeywordSuggestions={setShowKeywordSuggestions}
                        addKeyword={addKeyword}
                        removeKeyword={removeKeyword}
                        mainSubcategories={mainSubcategories}
                        suggestionRef={suggestionRef as any}
                    />
                );
            case 2:
                return (
                    <Step2Location
                        {...commonProps}
                        isLocating={isLocating}
                        handleLocateMe={handleLocateMe}
                        isPhoneVerified={isPhoneVerified}
                        setIsPhoneVerified={setIsPhoneVerified}
                        phoneOtpLoading={phoneOtpLoading}
                        phoneOtp={phoneOtp}
                        setPhoneOtp={setPhoneOtp}
                        showPhoneOTPField={showPhoneOTPField}
                        handleSendPhoneOTP={handleSendPhoneOTP}
                        handleVerifyPhoneOTP={handleVerifyPhoneOTP}
                        primaryResendTimer={primaryResendTimer}
                        isSecondaryPhoneVerified={isSecondaryPhoneVerified}
                        setIsSecondaryPhoneVerified={setIsSecondaryPhoneVerified}
                        secondaryPhoneOtpLoading={secondaryPhoneOtpLoading}
                        secondaryPhoneOtp={secondaryPhoneOtp}
                        setSecondaryPhoneOtp={setSecondaryPhoneOtp}
                        showSecondaryPhoneOTPField={showSecondaryPhoneOTPField}
                        handleSendSecondaryPhoneOTP={handleSendSecondaryPhoneOTP}
                        handleVerifySecondaryPhoneOTP={handleVerifySecondaryPhoneOTP}
                        secondaryResendTimer={secondaryResendTimer}
                        isEmailVerified={isEmailVerified}
                        setIsEmailVerified={setIsEmailVerified}
                        otpLoading={otpLoading}
                        otp={otp}
                        setOtp={setOtp}
                        showOTPField={showOTPField}
                        handleSendOTP={handleSendOTP}
                        handleVerifyOTP={handleVerifyOTP}
                        formatTimer={formatTimer}
                        showPassword={showPassword}
                        setShowPassword={setShowPassword}
                        showConfirmPassword={showConfirmPassword}
                        setShowConfirmPassword={setShowConfirmPassword}
                        isUpdateMode={isUpdateMode}
                    />
                );
            case 3:
                return (
                    <Step3Operations
                        formData={formData as any}
                        setFormData={setFormData as any}
                        language={language}
                        handleToggleDay={handleToggleDay}
                        handleSlotChange={handleSlotChange}
                        addSlot={addSlot}
                        removeSlot={removeSlot}
                        copyToAllHours={copyToAllHours}
                    />
                );
            case 4:
                return (
                    <Step4Verification
                        {...commonProps}
                        digilockerVerified={digilockerVerified}
                        digilockerLoading={digilockerLoading}
                        handleDigilockerVerify={handleDigilockerVerify}
                        handleAadhaarVerify={handleAadhaarVerify}
                        digilockerData={digilockerData}
                        setDigilockerVerified={setDigilockerVerified}
                        setDigilockerData={setDigilockerData}
                        removeEncryptedItem={removeEncryptedItem}
                        gstVerified={gstVerified}
                        gstLoading={gstLoading}
                        handleVerifyGST={handleVerifyGST}
                        gstError={gstError}
                        setGstError={setGstError}
                        gstBusinessName={gstBusinessName}
                        setGstBusinessName={setGstBusinessName}
                        setGstVerified={setGstVerified}
                        files={files}
                        setFiles={setFiles}
                        fieldErrors={fieldErrors}
                    />
                );
            case 5:
                return (
                    <StepAdditionalDocs
                        {...commonProps}
                        files={files}
                        setFiles={setFiles}
                    />
                );
            case 6:
                return (
                    <StepFaceVerification
                        {...commonProps}
                        setFiles={setFiles}
                        onContinue={nextStep}
                    />
                );
            case 7:
                return (
                    <Step5Gallery
                        formData={formData as any}
                        language={language}
                        t={t}
                        coverImage={coverImage}
                        setCoverImage={setCoverImage}
                        galleryImages={galleryImages}
                        setGalleryImages={setGalleryImages}
                        catalogImages={catalogImages}
                        setCatalogImages={setCatalogImages}
                        handleImageError={handleImageError}
                        fieldErrors={fieldErrors}
                    />
                );
            case 8:
                return (
                    <Step6Community
                        formData={formData as any}
                        setFormData={setFormData as any}
                        language={language}
                        t={t}
                        fieldErrors={fieldErrors}
                    />
                );
            case 9:
                // Show certificate success if approved
                if (approvalStatus === 'approved') {
                    return (
                        <StepCertificateSuccess
                            certificateUrl={certificateUrl}
                            businessName={formData.businessName}
                            language={language}
                        />
                    );
                }
                // Show review page if pending or rejected
                const handleRefreshApproval = async () => {
                    const token = getDecryptedItem("businessToken");
                    if (!token) {
                        setError(language === 'hi'
                            ? "टोकन नहीं मिला। कृपया पृष्ठ को रीफ्रेश करें।"
                            : "Token not found. Please refresh the page."
                        );
                        return;
                    }

                    try {
                        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/me`, {
                            headers: { "Authorization": `Bearer ${token}` }
                        });
                        const data = await res.json();
                        if (data.success && data.data) {
                            setApprovalStatus(data.data.approvalStatus || 'pending');
                            setCertificateUrl(data.data.certificateUrl || null);
                        }
                    } catch (err) {
                        console.error("Refresh error:", err);
                        setError("Could not check approval status");
                    }
                };

                return (
                    <StepVictoryPreview
                        formData={formData as any}
                        onContinue={() => handleSubmit({ preventDefault: () => { } } as any)}
                        onRefresh={handleRefreshApproval}
                        loading={loading}
                        language={language}
                        invoiceUrl={invoiceUrl}
                        invoiceNo={invoiceNo}
                        planLabel={planLabelOf(selectedPlan)}
                        pricing={planPricing}
                        plans={isUpdateMode ? undefined : planOptions}
                        selectedPlan={selectedPlan}
                        onSelectPlan={isUpdateMode ? undefined : setSelectedPlan}
                        acceptTerms={!!formData.acceptTerms}
                        onAcceptTermsChange={isUpdateMode ? undefined : (v: boolean) => setFormData((prev: RegistrationFormData) => ({ ...prev, acceptTerms: v }))}
                        photoSrc={(() => {
                            if (digilockerData?.photo) {
                                return digilockerData.photo.startsWith('data:')
                                    ? digilockerData.photo
                                    : `data:image/jpeg;base64,${digilockerData.photo}`;
                            }
                            if (formData.ownerPhoto && typeof formData.ownerPhoto === 'string') {
                                return formData.ownerPhoto.startsWith('data:')
                                    ? formData.ownerPhoto
                                    : `data:image/jpeg;base64,${formData.ownerPhoto}`;
                            }
                            return undefined;
                        })()}
                    />
                );
            default:
                return null;
        }
    };

    /* ── Download helpers ─────────────────────────────────── */
    const downloadVisitingCard = async () => {
        if (!cardRef.current) return;
        try {
            const html2canvas = (await import('html2canvas')).default;
            const canvas = await html2canvas(cardRef.current, {
                scale: 3,
                useCORS: true,
                allowTaint: true,
                backgroundColor: null,
                logging: false,
                onclone: (clonedDoc) => {
                    // Find the container with the transform and remove it
                    const elements = clonedDoc.querySelectorAll('div[style*="transform"]');
                    elements.forEach((el) => {
                        (el as HTMLElement).style.transform = 'none';
                        (el as HTMLElement).style.scale = '1';
                    });
                }
            });
            const a = document.createElement('a');
            a.download = (formData.businessName || 'DBI').replace(/\s+/g, '_') + '_VisitingCard.webp';
            a.href = canvas.toDataURL('image/png', 1.0);
            a.click();
        } catch (err) {
            console.error('Card download error:', err);
        }
    };

    const downloadVerifiedBadge = () => {
        const bname = gstBusinessName || formData.businessName || 'Your Business';
        const safe = bname.length > 22 ? bname.slice(0, 22) + '...' : bname;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0d1424"/>
      <stop offset="100%" style="stop-color:#1a2035"/>
    </linearGradient>
    <linearGradient id="gr" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#10b981"/>
      <stop offset="100%" style="stop-color:#059669"/>
    </linearGradient>
  </defs>
  <circle cx="200" cy="200" r="196" fill="url(#bg)" stroke="rgba(16,185,129,0.25)" stroke-width="2"/>
  <circle cx="200" cy="200" r="174" fill="none" stroke="rgba(16,185,129,0.1)" stroke-width="1.5"/>
  <text x="200" y="165" font-family="Arial" font-size="90" font-weight="bold" fill="url(#gr)" text-anchor="middle">✓</text>
  <text x="200" y="220" font-family="Arial" font-size="24" font-weight="bold" fill="white" text-anchor="middle" letter-spacing="4">VERIFIED</text>
  <text x="200" y="248" font-family="Arial" font-size="12.5" fill="rgba(255,255,255,0.45)" text-anchor="middle" letter-spacing="2">DIGITAL BOOK OF INDIA</text>
  <text x="200" y="282" font-family="Arial" font-size="11" fill="rgba(255,255,255,0.28)" text-anchor="middle">${safe}</text>
  <text x="200" y="330" font-family="Arial" font-size="9" fill="rgba(255,255,255,0.18)" text-anchor="middle">digitalbookofindia.com</text>
</svg>`;
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.download = 'DBI_Verified_Badge.svg'; a.href = url; a.click();
        URL.revokeObjectURL(url);
    };

    if (success) {
        // Ensure formData is loaded for card rendering
        const cardFormData = (() => {
            // Check if current formData is empty
            if (!formData.businessName || formData.businessName.trim() === '') {
                // Try to restore from localStorage
                const saved = getDecryptedItem('registrationFormData');
                if (saved) {
                    try {
                        return JSON.parse(saved);
                    } catch (e) {
                        console.warn('Failed to restore form data:', e);
                    }
                }
            }
            return formData;
        })();

        return (
            <main className="pt-20 md:pt-28 pb-24 container mx-auto px-4 max-w-2xl relative z-10">

                {/* ── Big VERIFIED stamp ───────────────────────── */}
                <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 180, damping: 18 }}
                    className="text-center mb-8"
                >
                    <div className="relative inline-flex flex-col items-center gap-4">
                        {/* Animated rings */}
                        <div className="relative">
                            {[1, 1.5, 2].map((s, i) => (
                                <motion.div
                                    key={i}
                                    animate={{ scale: [1, s, 1], opacity: [0.3, 0, 0.3] }}
                                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.5, ease: "easeOut" }}
                                    className="absolute inset-0 rounded-full bg-green-500/20"
                                />
                            ))}
                            <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-2xl shadow-green-500/50 mx-auto">
                                <CheckCircle2 className="w-16 h-16 text-white" strokeWidth={2} />
                            </div>
                        </div>

                        <div>
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-green-500 text-white font-black text-sm uppercase tracking-[0.25em] shadow-xl shadow-green-500/40 mb-3"
                            >
                                <ShieldCheck size={16} /> PAYMENT SUCCESSFUL
                            </motion.div>
                            <h1 className="text-3xl md:text-5xl font-display font-black uppercase tracking-widest text-white">
                                Welcome to <span className="text-blue-600">DBI</span>
                            </h1>
                            <p className="text-white/40 mt-2 text-sm font-medium">You're now part of India's verified business community</p>
                        </div>
                    </div>
                </motion.div>


                {/* ── Hidden Card for Downloads (Off-screen) ── */}
                <div className="fixed -left-[2000px] top-0 pointer-events-none">
                    {(() => {
                        const photoSrc = (() => {
                            // Prioritize DigiLocker/Aadhaar photo as requested
                            if (digilockerData?.photo) {
                                return digilockerData.photo.startsWith('data:')
                                    ? digilockerData.photo
                                    : `data:image/jpeg;base64,${digilockerData.photo}`;
                            }
                            if (formData.ownerPhoto && typeof formData.ownerPhoto === 'string') {
                                return formData.ownerPhoto.startsWith('data:')
                                    ? formData.ownerPhoto
                                    : `data:image/jpeg;base64,${formData.ownerPhoto}`;
                            }
                            return null;
                        })();
                        // Smart address: only append city/state/pincode if not already in the base address
                        let address = formData.aadhaarAddress || formData.registeredOfficeAddress || formData.fullAddress || '';
                        const lowerAddr = address.toLowerCase();
                        if (formData.city && !lowerAddr.includes(formData.city.toLowerCase())) address += `, ${formData.city}`;
                        if (formData.state && !lowerAddr.includes(formData.state.toLowerCase())) address += `, ${formData.state}`;
                        if (formData.pincode && !address.includes(formData.pincode)) address += ` - ${formData.pincode}`;
                        return (
                            <DigitalVisitingCard
                                ref={cardRef}
                                businessName={gstBusinessName || cardFormData.businessName || ''}
                                category={cardFormData.businessCategory || ''}
                                description={cardFormData.description || ''}
                                phone={cardFormData.primaryContactNumber || ''}
                                whatsappNumber={cardFormData.officialWhatsAppNumber || cardFormData.primaryContactNumber || ''}
                                secondaryPhone={cardFormData.secondaryContactNumber || ''}
                                email={cardFormData.officialEmailAddress || ''}
                                website={cardFormData.website || ''}
                                address={address}
                                gstNumber={cardFormData.gstNumber || ''}
                                photoSrc={photoSrc}
                                qrDataUrl={qrDataUrl}
                            />
                        );
                    })()}
                </div>

                {/* ── Digital Visiting Card Preview ────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="mb-2"
                >
                    <p className="text-center text-xs font-black uppercase tracking-[0.2em] text-blue-600 mb-2">
                        Your Digital Visiting Card
                    </p>
                    {/* Card is 780x520 — scale down to fit container, let it scroll on very small screens */}
                    <div style={{ overflowX: 'auto', paddingBottom: '0' }}>
                        {(() => {
                            const photoSrc = (() => {
                                if (digilockerData?.photo) {
                                    return digilockerData.photo.startsWith('data:')
                                        ? digilockerData.photo
                                        : `data:image/jpeg;base64,${digilockerData.photo}`;
                                }
                                if (formData.ownerPhoto && typeof formData.ownerPhoto === 'string') {
                                    return formData.ownerPhoto.startsWith('data:')
                                        ? formData.ownerPhoto
                                        : `data:image/jpeg;base64,${formData.ownerPhoto}`;
                                }
                                return null;
                            })();
                            let address = cardFormData.aadhaarAddress || cardFormData.registeredOfficeAddress || cardFormData.fullAddress || '';
                            // Only append city/state if not already present in the address string
                            const lowerAddr = address.toLowerCase();
                            if (cardFormData.city && !lowerAddr.includes(cardFormData.city.toLowerCase())) {
                                address += `, ${cardFormData.city}`;
                            }
                            if (cardFormData.state && !lowerAddr.includes(cardFormData.state.toLowerCase())) {
                                address += `, ${cardFormData.state}`;
                            }
                            if (cardFormData.pincode && !lowerAddr.includes(cardFormData.pincode.toString())) {
                                address += ` - ${cardFormData.pincode}`;
                            }
                            return (
                                <div style={{ display: 'flex', justifyContent: 'center' }}>
                                    <div style={{ transform: 'scale(0.6)', transformOrigin: 'top center', height: '312px', width: '780px', flexShrink: 0 }}>
                                        <DigitalVisitingCard
                                            businessName={gstBusinessName || cardFormData.businessName || ''}
                                            category={cardFormData.businessCategory || ''}
                                            description={cardFormData.description || ''}
                                            phone={cardFormData.primaryContactNumber || ''}
                                            whatsappNumber={cardFormData.officialWhatsAppNumber || cardFormData.primaryContactNumber || ''}
                                            secondaryPhone={cardFormData.secondaryContactNumber || ''}
                                            email={cardFormData.officialEmailAddress || ''}
                                            website={cardFormData.website || ''}
                                            address={address}
                                            gstNumber={cardFormData.gstNumber || ''}
                                            photoSrc={photoSrc}
                                            qrDataUrl={qrDataUrl}
                                        />
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </motion.div>

                {/* ── Downloads ────────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="rounded-3xl border border-blue-600/20 bg-gradient-to-br from-blue-600/10 via-blue-900/10 to-transparent p-6 sm:p-8 mb-6 shadow-2xl shadow-blue-600/10"
                >
                    <p className="text-center text-xs font-black uppercase tracking-[0.2em] text-blue-600 mb-6">
                        🎁 Your Exclusive Downloads Are Ready
                    </p>

                    <div className="grid grid-cols-1 gap-4">
                        {/* GST Invoice */}
                        {invoiceUrl || invoiceNo ? (
                            <motion.a
                                href={invoiceUrl || '#'}
                                download={`DBI-Invoice-${invoiceNo || 'Pending'}.pdf`}
                                target="_blank"
                                rel="noopener noreferrer"
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                className="relative overflow-hidden group flex flex-col items-center gap-3 p-6 rounded-2xl bg-gradient-to-br from-amber-600/20 to-orange-700/20 border border-amber-500/30 hover:border-amber-400/50 transition-all shadow-lg text-left"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                                    <span className="text-2xl">🧾</span>
                                </div>
                                <div className="text-center">
                                    <p className="font-black text-white text-sm uppercase tracking-widest">GST Invoice</p>
                                    <p className="text-[10px] text-white/40 mt-1">
                                        {invoiceNo ? `PDF · Tax compliant · ${invoiceNo}` : 'Generating Invoice...'}
                                    </p>
                                </div>
                                <div className="flex items-center gap-1.5 text-amber-400 text-[10px] font-black uppercase tracking-widest">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                    {invoiceUrl ? 'Download PDF' : 'Processing...'}
                                </div>
                            </motion.a>
                        ) : (
                            <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-white/5 border border-white/10 text-center opacity-50">
                                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-3">
                                    <span className="text-xl">🧾</span>
                                </div>
                                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Invoice Pending</p>
                                <p className="text-[8px] text-white/20 mt-1 uppercase">Will be sent to your email</p>
                            </div>
                        )}
                    </div>

                    <p className="text-center text-[10px] text-white/25 mt-4">
                        Download your business card and invoice for your records. Your profile will be live soon!
                    </p>
                </motion.div>

                {/* ── Info boxes ───────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="glass-strong p-4 sm:p-8 rounded-3xl border border-white/10 space-y-3 sm:space-y-5 mb-4 sm:mb-6"
                >
                    <p className="text-sm sm:text-base text-white/60 leading-relaxed text-center">
                        {t('messages.successMessage')}
                        <span className="block mt-1 text-blue-600 font-bold text-xs sm:text-sm">{t('messages.notificationNote')}</span>
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                        <div className="p-3 sm:p-4 bg-white/5 rounded-2xl border border-white/5">
                            <h3 className="text-blue-600 font-bold uppercase text-[9px] sm:text-[10px] tracking-widest mb-1 sm:mb-1.5 flex items-center gap-1.5 sm:gap-2">
                                <Clock size={12} className="sm:w-[13px] sm:h-[13px]" /> {t('messages.approvalWindow')}
                            </h3>
                            <p className="text-[10px] sm:text-xs text-white/40">{t('messages.approvalText')}</p>
                        </div>
                        <div className="p-3 sm:p-4 bg-white/5 rounded-2xl border border-white/5">
                            <h3 className="text-blue-600 font-bold uppercase text-[9px] sm:text-[10px] tracking-widest mb-1 sm:mb-1.5 flex items-center gap-1.5 sm:gap-2">
                                <ShieldCheck size={12} className="sm:w-[13px] sm:h-[13px]" /> {t('messages.verificationTitle')}
                            </h3>
                            <p className="text-[10px] sm:text-xs text-white/40">{t('messages.verificationText')}</p>
                        </div>
                    </div>

                    <div className="p-2 sm:p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-center">
                        <p className="text-[9px] sm:text-xs text-blue-300">{t('messages.emailConfirm')}</p>
                    </div>
                </motion.div>

                {/* ── Action buttons ───────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="flex flex-col gap-2 sm:gap-3 items-center justify-center"
                >
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full justify-center">
                        <Button
                            variant="glow"
                            size="lg"
                            asChild
                            className="rounded-full px-6 sm:px-12 h-11 sm:h-14 flex-1 sm:flex-none font-bold uppercase tracking-[0.2em] text-[9px] sm:text-[10px] shadow-[0_20px_40px_-15px_rgba(59,130,246,0.3)] hover:shadow-[0_20px_40px_-10px_rgba(59,130,246,0.5)] active:scale-95 transition-all"
                        >
                            <Link href="/community/login?type=business" className="flex items-center gap-2 sm:gap-3">
                                <LogIn size={14} className="sm:w-4 sm:h-4" />
                                {t('messages.goToLogin')}
                                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/20 flex items-center justify-center ml-0.5 sm:ml-1">
                                    <ChevronRight size={10} className="sm:w-3 sm:h-3 text-white" />
                                </div>
                            </Link>
                        </Button>
                        <Button
                            variant="outline"
                            size="lg"
                            asChild
                            className="rounded-full px-6 sm:px-12 h-11 sm:h-14 border-white/10 text-white/50 hover:text-white hover:bg-white/5 hover:border-white/20 flex-1 sm:flex-none font-bold uppercase tracking-[0.2em] text-[9px] sm:text-[10px] transition-all"
                        >
                            <Link href="/" className="flex items-center gap-2 sm:gap-3">
                                <Home size={14} className="sm:w-4 sm:h-4" />
                                {t('messages.backHome')}
                            </Link>
                        </Button>
                    </div>

                    {/* Invoice download button removed as requested */}
                </motion.div>
                {/* ── DBI BOT Floating Support ── */}
                {/* Sits above the global SupportBot FAB (bottom-4/8 right-4/8) so the two round buttons don't stack on each other */}
                <div className="fixed bottom-24 right-4 sm:right-8 z-[100] flex flex-col items-end gap-4 pointer-events-none">
                    {(showOTPField || showPhoneOTPField || currentStep >= 4) && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.5, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="bg-white/10 backdrop-blur-xl border border-white/20 p-4 rounded-2xl shadow-2xl pointer-events-auto max-w-[200px]"
                        >


                        </motion.div>
                    )}

                    <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-[0_0_30px_rgba(16,185,129,0.5)] cursor-pointer pointer-events-auto"
                        onClick={() => window.open(`https://wa.me/918000000000?text=I%20need%20support%20with%20registration`, '_blank')}
                    >
                        <HelpCircle size={28} />
                    </motion.div>
                </div>

                {/* ── Trust Lock Indicator ── */}
                <div className="fixed top-24 right-8 z-[50] hidden lg:block pointer-events-none">
                    <motion.div
                        animate={{
                            scale: [1, 1.1, 1],
                            opacity: [0.6, 1, 0.6]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="flex flex-col items-center gap-2"
                    >
                        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 backdrop-blur-md">
                            <Lock size={32} />
                        </div>
                        <p className="text-[10px] font-black text-emerald-500/60 uppercase tracking-[0.3em] vertical-text">SECURE SESSION</p>
                    </motion.div>
                </div>

                <style jsx>{`
                    .vertical-text {
                        writing-mode: vertical-rl;
                        text-orientation: mixed;
                    }
                `}</style>
            </main>
        );
    }

    return (
        <main className="pt-32 pb-20 relative z-10 px-4 min-h-screen">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8 md:mb-12">
                    <h1 className="text-lg sm:text-2xl md:text-3xl font-display font-bold uppercase tracking-widest mb-3 md:mb-4 px-2">
                        {isKycMode ? (
                            language === 'en'
                                ? <>Please complete your <span className="text-blue-600 italic">KYC</span></>
                                : <>कृपया अपना <span className="text-blue-600 italic">केवाईसी</span> पूरा करें</>
                        ) : language === 'en' ? (
                            <>India&apos;s First <span className="text-blue-600 italic">AI-Powered</span> Business OS Registration</>
                        ) : (
                            <>भारत का पहला <span className="text-blue-600 italic">AI-संचालित</span> बिजनेस ओएस पंजीकरण</>
                        )}
                    </h1>
                    <p className="text-slate-500 uppercase text-[10px] sm:text-xs md:text-sm tracking-[0.15em] sm:tracking-[0.2em] max-w-2xl mx-auto leading-relaxed">
                        {isKycMode
                            ? (language === 'en'
                                ? "Your basic listing is created and your payment is received. Complete the remaining details and documents so our team can verify your business."
                                : "आपकी बेसिक लिस्टिंग बन चुकी है और भुगतान प्राप्त हो गया है। सत्यापन के लिए शेष जानकारी और दस्तावेज़ पूरे करें।")
                            : language === 'en'
                            ? "Lock in your spot during our exclusive pre-launch phase. Your business data is now integrated into our AI-Mapping engine for launch day dominance."
                            : "हमारे विशेष प्री-लॉन्च चरण के दौरान अपनी जगह सुरक्षित करें। आपका व्यावसायिक डेटा अब लॉन्च दिवस पर प्रभुत्व के लिए हमारे AI-मैपिंग इंजन में एकीकृत हो गया है।"}
                    </p>
                </div>

                {isUpdateMode && rejectionReason && (
                    <div className="max-w-4xl mx-auto mb-8 p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400">
                        <div className="flex items-center gap-3 mb-2">
                            <AlertCircle size={20} />
                            <h3 className="font-bold uppercase tracking-widest text-xs">{t('rejectionReason')}</h3>
                        </div>
                        <p className="text-sm font-medium">{rejectionReason}</p>
                        <p className="text-[10px] uppercase tracking-wider mt-4 opacity-50">{t('correctFields')}</p>
                    </div>
                )}

                {/* Form Container */}
                <div ref={formContainerRef} className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-8 md:p-12 shadow-xl relative overflow-hidden">

                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-600/50 to-transparent" />

                    {/* Reset Button (Absolute Top) */}
                    <button
                        type="button"
                        onClick={() => {
                            // Clear all storage
                            const keysToRemove = [
                                'temp_phoneVerified',
                                'temp_secondaryPhoneVerified',
                                'temp_emailVerified',
                                'temp_gstVerified',
                                'temp_digiVerified',
                                'temp_gstName',
                                'temp_pan',
                                'temp_aadhaar',
                                'temp_digiData',
                                'temp_aadhaarPhoto',
                                'dbi_registration_form',
                                'dbi_registration_step',
                            ];
                            keysToRemove.forEach(key => removeEncryptedItem(key));

                            const docFields = ['aadhaarCard', 'aadhaarBack', 'panCard', 'gstProof', 'msmeCertificate', 'electricityBill'];
                            docFields.forEach(field => {
                                removeEncryptedItem(`temp_file_data_${field}`);
                                removeEncryptedItem(`temp_file_meta_${field}`);
                            });

                            const localStorageKeys = ['temp_img_cover', 'temp_imgs_gallery', 'temp_imgs_catalog', 'temp_face_photos', 'temp_face_step'];
                            localStorageKeys.forEach(key => localStorage.removeItem(key));

                            Object.keys(localStorage).forEach(key => {
                                if (key.startsWith('temp_') || key.startsWith('dbi_') || key.includes('registration')) {
                                    localStorage.removeItem(key);
                                }
                            });

                            // Reset form state with EXACT fields from type
                            setCurrentStep(1);
                            setFormData({
                                businessName: "",
                                brandName: "",
                                establishmentYear: "",
                                annualTurnover: "",
                                establishmentMonth: "",
                                businessType: "",
                                natureOfBusiness: [],
                                customNatureOfBusiness: "",
                                targetMarket: [],
                                businessCategory: "",
                                subcategory: [],
                                description: "",
                                keywords: "",
                                gpsCoordinates: { lat: 0, lng: 0, address: "" },
                                registeredOfficeAddress: "",
                                state: "",
                                city: "",
                                pincode: "",
                                landmark: "",
                                fullAddress: "",
                                primaryContactNumber: "",
                                secondaryContactNumber: "",
                                password: "",
                                confirmPassword: "",
                                officialWhatsAppNumber: "",
                                officialEmailAddress: "",
                                businessHours: {
                                    monday: { isOpen: true, slots: [{ open: '09:00', close: '18:00' }] },
                                    tuesday: { isOpen: true, slots: [{ open: '09:00', close: '18:00' }] },
                                    wednesday: { isOpen: true, slots: [{ open: '09:00', close: '18:00' }] },
                                    thursday: { isOpen: true, slots: [{ open: '09:00', close: '18:00' }] },
                                    friday: { isOpen: true, slots: [{ open: '09:00', close: '18:00' }] },
                                    saturday: { isOpen: false, slots: [{ open: '10:00', close: '14:00' }] },
                                    sunday: { isOpen: false, slots: [{ open: '10:00', close: '14:00' }] },
                                },
                                aadhaarNumber: "",
                                aadhaarVerified: false,
                                gstNumber: "",
                                gstVerified: false,
                                panNumber: "",
                                joinBulkBuying: false,
                                joinFraudAlerts: false,
                                serviceAreas: [],
                                isServiceGlobal: "",
                                serviceLocations: [],
                                isCustomCategory: false,
                                customCategoryName: "",
                                isCustomSubcategory: false,
                                customSubcategory: "",
                                acceptTerms: false,
                                aadhaarAddress: "",
                                aadhaarName: "",
                            });
                            setFiles({});
                            setFieldErrors({});
                            setError(null);
                            setSuccess(false);
                            setPaymentSuccess(false);
                            setGstVerified(false);
                            setDigilockerVerified(false);
                            toast.success(language === 'hi' ? "फॉर्म रीसेट हो गया" : "Form reset successfully!");
                            console.log('✓ Form completely reset');

                            // Scroll to top to show form from beginning
                            setTimeout(() => {
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }, 100);
                        }}
                        className={`${isKycMode ? 'hidden ' : ''}absolute -top-14 left-4 sm:-top-16 sm:left-8 z-[50] px-3 py-1.5 sm:px-4 sm:py-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-red-500 hover:bg-red-500/10 border border-slate-200 hover:border-red-500/20 rounded-full transition-all duration-300`}
                        title={language === 'hi' ? "फॉर्म रीसेट करें" : "Reset Form"}
                    >
                        ↻ {language === 'hi' ? 'रीसेट' : 'Reset'}
                    </button>

                    {/* Language Switcher (Top Right) */}
                    <div className="absolute top-4 right-4 sm:top-6 sm:right-8 z-[50] scale-90 sm:scale-100 origin-top-right">
                        <div className="flex bg-slate-50 border border-slate-200 rounded-full p-1 shadow-sm">
                            <button
                                type="button"
                                onClick={() => setLanguage('en')}
                                className={`px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-all ${language === 'en' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-500'}`}
                            >
                                English
                            </button>
                            <button
                                type="button"
                                onClick={() => setLanguage('hi')}
                                className={`px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-all ${language === 'hi' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-500'}`}
                            >
                                हिंदी
                            </button>
                        </div>
                    </div>

                    <div className="h-8 sm:hidden" /> {/* Spacer for language switcher on mobile */}

                    <AnimatePresence>
                        {error && !error.includes('certificateUrl') && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="mb-8 p-4 rounded-2xl bg-red-500/10 backdrop-blur-xl border border-red-500/30 text-red-400 flex items-center gap-4 shadow-[0_10px_30px_-10px_rgba(239,68,68,0.3)] relative z-10"
                            >
                                <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                                    <AlertCircle size={20} className="animate-pulse" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-0.5 opacity-50">System Alert</p>
                                    <p className="text-sm font-bold leading-tight">{error}</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit}>
                        <AnimatePresence mode="wait">
                            {renderStep()}
                        </AnimatePresence>

                       <div className="mt-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-6 border-t border-slate-200">
                       <div className="flex gap-2 w-full sm:w-auto">
                       {/* PREV: white bg, slate border */}
        <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === (isKycMode ? 3 : 1) || loading || !isPhoneVerified}
            className="flex-1 sm:flex-none rounded-xl px-3 sm:px-6 bg-white border border-slate-200 text-slate-600 shadow-sm hover:bg-slate-50 hover:text-blue-600 hover:border-blue-200 disabled:bg-slate-50 disabled:text-slate-300 disabled:border-slate-100 disabled:shadow-none disabled:opacity-100 disabled:cursor-not-allowed transition-all font-display uppercase tracking-widest text-[10px] font-bold h-9 sm:h-10"
        >
            <ChevronLeft className="mr-1.5 w-3.5 h-3.5" /> {t('prev')}
        </Button>

        {/* RESET STEP: soft blue tint, same theme */}
        <Button
            type="button"
            variant="outline"
            onClick={resetCurrentStep}
            disabled={loading}
            className="flex-1 sm:flex-none rounded-xl px-3 sm:px-4 bg-blue-600  border border-blue-100 text-white shadow-sm hover:bg-blue-600/90 hover:text-white hover:border-blue-200 disabled:bg-slate-50 disabled:text-slate-300 disabled:border-slate-100 disabled:opacity-100 disabled:cursor-not-allowed transition-all font-display uppercase tracking-widest text-[10px] font-bold h-9 sm:h-10"
        >
            ↻ {language === 'hi' ? 'रीसेट स्टेप' : 'Reset Step'}
        </Button>
    </div>

                            {currentStep < 8 ? (
                                <Button
                                    type="button"
                                    onClick={nextStep}
                                    className="w-full sm:w-auto font-bold border-none transition-all duration-300 rounded-lg px-6 sm:px-8 h-9 sm:h-10 shadow-lg bg-blue-600 text-white hover:bg-blue-600/90 shadow-blue-600/20 font-display uppercase tracking-widest text-[10px]"
                                >
                                    {t('next')} <ChevronRight className="ml-1.5 w-3.5 h-3.5" />
                                </Button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={loading || (currentStep === 9 && !isUpdateMode && !isKycMode && !formData.acceptTerms)}
                                    title={currentStep === 9 && !isUpdateMode && !isKycMode && !formData.acceptTerms ? "Accept the Terms & Conditions to enable payment" : undefined}
                                    className="w-full sm:w-auto relative overflow-hidden group flex flex-col items-center justify-center rounded-xl px-6 py-2 bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 text-white shadow-2xl shadow-green-500/30 hover:shadow-green-500/50 hover:from-green-500 hover:to-emerald-600 disabled:opacity-40 disabled:blur-[1.5px] disabled:grayscale disabled:cursor-not-allowed transition-all duration-300 border border-green-400/30 h-9 sm:h-10"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
                                    {loading ? (
                                        <span className="flex items-center gap-2 text-xs font-black uppercase tracking-widest">
                                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                                            {isKycMode ? 'Submitting KYC...' : 'Processing Payment...'}
                                        </span>
                                    ) : (
                                        <>
                                            <span className="flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-widest relative z-10">
                                                {isKycMode
                                                    ? '✅ Submit KYC for Verification'
                                                    : `🔒 Pay ₹${planPricing.total.toLocaleString('en-IN')} — Activate ${planLabelOf(selectedPlan)} Subscription`}
                                            </span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </form>

                </div>
                {/* Hidden card for background capture */}
                <div style={{ position: 'fixed', left: '-9999px', top: '-9999px' }}>
                    <div ref={hiddenCardRef}>
                        {(() => {
                            let address = formData.aadhaarAddress || formData.registeredOfficeAddress || formData.fullAddress || '';
                            const lowerAddr = address.toLowerCase();
                            if (formData.city && !lowerAddr.includes(formData.city.toLowerCase())) address += `, ${formData.city}`;
                            if (formData.state && !lowerAddr.includes(formData.state.toLowerCase())) address += `, ${formData.state}`;
                            if (formData.pincode && !lowerAddr.includes(formData.pincode.toString())) address += ` - ${formData.pincode}`;

                            const photoSrc = (() => {
                                if (digilockerData?.photo) return digilockerData.photo.startsWith('data:') ? digilockerData.photo : `data:image/jpeg;base64,${digilockerData.photo}`;
                                if (formData.ownerPhoto && typeof formData.ownerPhoto === 'string') return formData.ownerPhoto.startsWith('data:') ? formData.ownerPhoto : `data:image/jpeg;base64,${formData.ownerPhoto}`;
                                return null;
                            })();

                            return (
                                <DigitalVisitingCard
                                    businessName={gstBusinessName || formData.businessName || ''}
                                    category={formData.businessCategory || ''}
                                    description={formData.description || ''}
                                    phone={formData.primaryContactNumber || ''}
                                    whatsappNumber={formData.officialWhatsAppNumber || formData.primaryContactNumber || ''}
                                    secondaryPhone={formData.secondaryContactNumber || ''}
                                    email={formData.officialEmailAddress || ''}
                                    website={formData.website || ''}
                                    address={address}
                                    gstNumber={formData.gstNumber || ''}
                                    photoSrc={photoSrc}
                                    qrDataUrl={qrDataUrl}
                                />
                            );
                        })()}
                    </div>
                </div>
            </div>

            {/* 
            {!success && (
                <VoiceFormAssistant
                    language={language}
                    formData={formData}
                    setFormData={setFormData}
                    currentStep={currentStep}
                    setCurrentStep={setCurrentStep}
                    isPhoneVerified={isPhoneVerified}
                    registrationMode={registrationMode}
                    setRegistrationMode={setRegistrationMode}
                    setCatSearchTerm={setCatSearchTerm}
                    addKeyword={addKeyword}
                    paymentSuccess={paymentSuccess}
                />
            )}
            */}
        </main>
    );
}
