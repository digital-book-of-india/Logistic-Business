"use client";
import { setEncryptedItem, getDecryptedItem, getDecryptedJSON, removeEncryptedItem } from "@/lib/storage";


import { useState, useEffect, Suspense, useRef } from "react";

import { motion, AnimatePresence } from "framer-motion";
import {
    Building2, MapPin, Clock, ShieldCheck, Image as ImageIcon, Users,
    ChevronRight, ChevronLeft, CheckCircle2, AlertCircle, X, Map,
    Loader2, CheckCircle, Plus, Search, Mic, Eye, EyeOff
} from "lucide-react";
import { saveImageToDB, saveImagesToDB, loadFileFromBase64 } from "./imagePersistence";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import { useRouter, useSearchParams } from "next/navigation";


import { RegistrationFormData, Language } from "./types";
import { toast } from "sonner";
import Image from "next/image";

// Modular Step Components
import Step1Identity from "./Step1Identity";
import Step2Location from "./Step2Location";
import Step3Operations from "./Step3Operations";
import Step4Verification from "./Step4Verification";
import StepAdditionalDocs from "./StepAdditionalDocs";
import StepFaceVerification from "./StepFaceVerification";
import Step5Gallery from "./Step5Gallery";
import Step6Community from "./Step6Community";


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
import { reverseGeocode } from "@/lib/mappls-client";


export default function RegisterPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const isUpdateMode = searchParams.get("mode") === "update";
    const formContainerRef = useRef<HTMLDivElement>(null);

    const [currentStep, setCurrentStep] = useState(1);
    const [isPersistenceLoaded, setIsPersistenceLoaded] = useState(false);
    const [language, setLanguage] = useState<'en' | 'hi'>('en');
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
                        setFormData(prev => ({ ...prev, businessCategory: currentTranscript }));
                    } else {
                        setFormData(prev => ({ ...prev, [fieldName]: currentTranscript }));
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
                    setCategoryTranslationCache(prev => ({ ...prev, [name]: translated }));
                }
            } catch (err) {

            }
        }
    };
    const [loading, setLoading] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [rejectionReason, setRejectionReason] = useState<string | null>(null);

    // Dynamic Translation Cache
    const [categoryTranslationCache, setCategoryTranslationCache] = useState<{ [key: string]: string }>({});

    const initialBusinessHours = {
        monday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        tuesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        wednesday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        thursday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        friday: { isOpen: true, slots: [{ open: "09:00", close: "18:00" }] },
        saturday: { isOpen: true, slots: [{ open: "09:00", close: "13:00" }] },
        sunday: { isOpen: false, slots: [{ open: "00:00", close: "00:00" }] },
    };

    // Form State
    const [formData, setFormData] = useState({
        businessName: "",
        brandName: "",
        establishmentYear: "",
        businessType: "Service",
        natureOfBusiness: [] as string[],
        customNatureOfBusiness: "",
        targetMarket: [] as string[],
        businessCategory: "",
        subcategory: [] as string[],
        description: "",
        keywords: "",
        // Service/Product Reach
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
        ownerPhoto: ""
    });

    // OTP State
    const [otp, setOtp] = useState("");
    const [showOTPField, setShowOTPField] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);

    const [isPhoneVerified, setIsPhoneVerified] = useState(false);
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
                setFormData(prev => ({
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
                    setFormData(prev => ({
                        ...prev,
                        city: place.city || prev.city,
                        state: place.state || prev.state,
                        pincode: place.pincode || prev.pincode,
                        fullAddress: prev.fullAddress || place.formatted
                    }));
                });
            }, () => {});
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
        const savedData = getDecryptedItem("dbi_registration_form");
        const savedStep = getDecryptedItem("dbi_registration_step");
        const gstV = getDecryptedItem('temp_gstVerified');
        const digiV = getDecryptedItem('temp_digiVerified');
        const gstName = getDecryptedItem('temp_gstName');
        const pan = getDecryptedItem('temp_pan');
        const aadhaar = getDecryptedItem('temp_aadhaar');
        const phoneV = getDecryptedItem('temp_phoneVerified');
        const secondaryPhoneV = getDecryptedItem('temp_secondaryPhoneVerified');
        const emailV = getDecryptedItem('temp_emailVerified');

        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                setFormData(prev => ({ ...prev, ...parsed }));
            } catch (e) {
                console.error("Error loading persisted form data", e);
            }
        }

        if (savedStep) {
            const step = parseInt(savedStep);
            if (step >= 1 && step <= 6) setCurrentStep(step);
        }

        if (gstV === 'true') {
            setGstVerified(true);
            if (gstName) setGstBusinessName(gstName);
            if (pan) setFormData(prev => ({ ...prev, panNumber: pan }));
        }

        if (digiV === 'true') {
            const parsedData = getDecryptedJSON<any>('temp_digiData');
            if (parsedData) {
                setDigilockerData(parsedData);
                setDigilockerVerified(true);
                if (aadhaar) setFormData(prev => ({ ...prev, aadhaarNumber: aadhaar }));
            }
        }

        if (phoneV === 'true') setIsPhoneVerified(true);
        if (secondaryPhoneV === 'true') setIsSecondaryPhoneVerified(true);
        if (emailV === 'true') setIsEmailVerified(true);

        setIsPersistenceLoaded(true);
    }, []);

    // --- PERSISTENCE: SAVE ON CHANGE ---
    useEffect(() => {
        if (!isPersistenceLoaded) return;
        setEncryptedItem("dbi_registration_form", formData);
        setEncryptedItem("dbi_registration_step", currentStep.toString());
    }, [formData, currentStep, isPersistenceLoaded]);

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
                    setGoogleCategories(data.data);
                    // Trigger auto-translation for google categories if Hindi
                    if (language === 'hi') {
                        autoTranslateCategories(data.data.map((c: any) => c.name));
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

        setFormData(prev => {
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
        setFormData(prev => {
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
        setFormData(prev => ({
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
        setFormData(prev => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: { ...prev.businessHours[day as keyof typeof prev.businessHours], slots: newSlots }
            }
        }));
    };

    const addSlot = (day: string) => {
        setFormData(prev => ({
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
        setFormData(prev => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: {
                    ...prev.businessHours[day as keyof typeof prev.businessHours],
                    slots: currentSlots.filter((_, i) => i !== index)
                }
            }
        }));
    };

    const copyToAllHours = (sourceDay: string) => {
        const sourceData = formData.businessHours[sourceDay as keyof typeof formData.businessHours];
        setFormData(prev => {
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
            setFormData(prev => ({
                ...prev,
                subcategory: [...(prev.subcategory || []), sub]
            }));
        }
    };

    const removeSubcategory = (subToRemove: string) => {
        setFormData(prev => ({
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
                if (data.success) setMainCategories(data.data);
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
                try { setCoverImage(loadFileFromBase64(savedCover, 'cover.webp')); } catch(e) {}
            }
            if (savedGallery) {
                try {
                    const base64s = JSON.parse(savedGallery);
                    setGalleryImages(base64s.map((b: string, i: number) => loadFileFromBase64(b, `gallery_${i}.webp`)));
                } catch(e) {}
            }
            if (savedCatalog) {
                try {
                    const base64s = JSON.parse(savedCatalog);
                    setCatalogImages(base64s.map((b: string, i: number) => loadFileFromBase64(b, `catalog_${i}.webp`)));
                } catch(e) {}
            }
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
        setFormData(prev => ({
            ...prev,
            serviceAreas: prev.serviceAreas.includes(trimmed) ? prev.serviceAreas : [...prev.serviceAreas, trimmed]
        }));
    };

    const removeServiceArea = (area: string) => {
        setFormData(prev => ({
            ...prev,
            serviceAreas: prev.serviceAreas.filter(a => a !== area)
        }));
    };

    const addServiceLocation = () => {
        setFormData(prev => ({
            ...prev,
            serviceLocations: [...prev.serviceLocations, { locationType: 'Office', city: '', address: '' }]
        }));
    };

    const removeServiceLocation = (idx: number) => {
        setFormData(prev => ({
            ...prev,
            serviceLocations: prev.serviceLocations.filter((_, i) => i !== idx)
        }));
    };

    const updateServiceLocation = (idx: number, field: string, val: string) => {
        setFormData(prev => {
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
                setFormData(prev => {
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
                setGstError(data.message || "GST verification failed");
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

    const handleDigilockerVerify = async () => {
        setDigilockerLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/digilocker/initiate`, {
                body: JSON.stringify({
                    source: 'community',
                    origin: window.location.origin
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
                    setFormData(prev => ({ ...prev, businessCategory: newValue }));
                } else {
                    setFormData(prev => ({ ...prev, [name]: newValue }));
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
                    setFormData(prev => ({ ...prev, businessCategory: newValue }));
                } else {
                    setFormData(prev => ({ ...prev, [name]: newValue }));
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
            setFormData(prev => ({ ...prev, [name]: digits }));

            // Set real-time error if not 10 digits
            if (digits.length > 0 && digits.length < 10) {
                setFieldErrors(prev => ({ ...prev, [name]: "Please enter a valid 10-digit phone number" }));
            } else {
                setFieldErrors(prev => ({ ...prev, [name]: null }));
            }

            // Handle verification resets
            if (name === "primaryContactNumber") {
                // setIsPhoneVerified(false);
                setShowPhoneOTPField(false);
            }
            if (name === "secondaryContactNumber") {
                // setIsSecondaryPhoneVerified(false);
                setShowSecondaryPhoneOTPField(false);
            }
            return;
        }

        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear field error when user types
        setFieldErrors(prev => ({ ...prev, [name]: null }));

        // If email changes, reset verification
        if (name === "officialEmailAddress") {
            // setIsEmailVerified(false);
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

                setFiles(prev => ({ ...prev, [fieldName]: newFiles }));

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
                setFiles(prev => ({ ...prev, [fieldName]: file }));

                // Generate preview for cover image
                if (fieldName === 'coverImage' && file.type.startsWith('image/')) {
                    setPreviews(prev => ({ ...prev, coverImage: URL.createObjectURL(file) }));
                }
            }
        }
    };

    const handleSendOTP = async () => {
        if (!formData.officialEmailAddress) {
            setError("Please enter an email address first");
            return;
        }
        setOtpLoading(true);
        setError(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: formData.officialEmailAddress })
            });
            const data = await res.json();
            if (data.success) {
                setShowOTPField(true);
            } else {
                setError(data.error || "Failed to send OTP");
            }
        } catch (err) {
            setError("Failed to connect to server");
        } finally {
            setOtpLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        if (!otp) {
            setError("Please enter the OTP");
            return;
        }
        setOtpLoading(true);
        setError(null);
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
                setError(data.error || "Invalid OTP");
            }
        } catch (err) {
            setError("Failed to connect to server");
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
        if (!phone || phone.length !== 10) {
            setFieldErrors(prev => ({ ...prev, primaryContactNumber: language === 'hi' ? "कृपया एक वैध 10-अंकों का फोन नंबर दर्ज करें" : "Please enter a valid 10-digit phone number" }));
            return;
        }
        if (primaryResendTimer > 0) return;
        setPhoneOtpLoading(true);
        setFieldErrors(prev => ({ ...prev, primaryContactNumber: null }));
        setError(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone })
            });
            const data = await res.json();
            if (data.success) {
                setShowPhoneOTPField(true);
                setPrimaryResendTimer(600);
                toast.success(language === 'hi' ? "OTP आपके मोबाइल नंबर पर भेजा गया" : "OTP sent to your mobile number");
            } else {
                setFieldErrors(prev => ({ ...prev, primaryContactNumber: data.error || "Failed to send OTP" }));
            }
        } catch (err) {
            setFieldErrors(prev => ({ ...prev, primaryContactNumber: "Failed to connect to server" }));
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
        if (!phone || phone.length !== 10) {
            setFieldErrors(prev => ({ ...prev, secondaryContactNumber: language === 'hi' ? "कृपया एक वैध 10-अंकों का फोन नंबर दर्ज करें" : "Please enter a valid 10-digit phone number" }));
            return;
        }
        if (secondaryResendTimer > 0) return;
        setSecondaryPhoneOtpLoading(true);
        setFieldErrors(prev => ({ ...prev, secondaryContactNumber: null }));
        setError(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/otp/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone })
            });
            const data = await res.json();
            if (data.success) {
                setShowSecondaryPhoneOTPField(true);
                setSecondaryResendTimer(600);
                toast.success(language === 'hi' ? "OTP आपके द्वितीयक मोबाइल नंबर पर भेजा गया" : "OTP sent to your secondary mobile number");
            } else {
                setFieldErrors(prev => ({ ...prev, secondaryContactNumber: data.error || "Failed to send OTP" }));
            }
        } catch (err) {
            setFieldErrors(prev => ({ ...prev, secondaryContactNumber: "Failed to connect to server" }));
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
                                    setFormData(prev => ({
                                        ...prev,
                                        aadhaarNumber: data.data.aadhaarNumber,
                                        aadhaarVerified: true,
                                        dob: data.data.dob || prev.dob,
                                        gender: data.data.gender || prev.gender,
                                        aadhaarName: data.data.name || prev.aadhaarName,
                                        aadhaarAddress: data.data.address || prev.aadhaarAddress
                                    }));
                                    setEncryptedItem('temp_aadhaar', formattedAadhaar);
                                }
                                toast.success("Identity details loaded!");
                            }
                    } catch (err) {
                        console.error("Error fetching digilocker data:", err);
                    }
                };
                fetchDigiData();
            }
            window.history.replaceState({}, '', window.location.pathname);
        } else if (status === 'error') {
            toast.error("Digilocker verification failed or was cancelled");
            window.history.replaceState({}, '', window.location.pathname);
        }
    }, [language]);

    useEffect(() => {
        const fetchMainCategories = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/main-categories?limit=100`);
                const data = await res.json();
                if (data.success && data.data) {
                    const activeCats = data.data.filter((c: any) => c.isActive);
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

        if (isUpdateMode) {
            const fetchBusinessData = async () => {
                const businessId = searchParams.get("businessId");
                const bToken = getDecryptedItem("businessToken");
                const pToken = getDecryptedItem("partnerToken");
                
                if (!bToken && !pToken) {
                    router.push("/login?type=business");
                    return;
                }
                
                setLoading(true);
                try {
                    let res;
                    if (businessId && pToken) {
                        // Partner editing a business
                        res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/partner/businesses/${businessId}`, {
                            headers: { "Authorization": `Bearer ${pToken}` }
                        });
                    } else if (bToken) {
                        // Business editing itself
                        res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/me`, {
                            headers: { "Authorization": `Bearer ${bToken}` }
                        });
                    } else {
                        throw new Error("Invalid access");
                    }

                    const data = await res.json();
                    if (data.success) {
                        const b = data.data;
                        setFormData(prev => ({
                            ...prev,
                            businessName: b.businessName || "",
                            brandName: b.brandName || "",
                            establishmentYear: b.establishmentYear || "",
                            businessType: b.businessType || "Service Based",
                            businessCategory: b.businessCategory || "Automotive",
                            subcategory: b.subcategory || [],
                            description: b.description || "",
                            targetMarket: b.targetMarket || [],
                            keywords: Array.isArray(b.keywords) ? b.keywords.join(", ") : (b.keywords || ""),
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
                            acceptTerms: true,
                            dob: b.dob || "",
                            gender: b.gender || "",
                            aadhaarAddress: b.aadhaarAddress || "",
                            aadhaarName: b.aadhaarName || ""
                        }));

                        setIsEmailVerified(true);
                        setIsPhoneVerified(true);
                        setGstVerified(!!b.gstNumber);
                        setDigilockerVerified(!!b.aadhaarNumber);
                        
                        if (b.rejectionReason) setRejectionReason(b.rejectionReason);
                    }
                } catch (err) {
                    console.error("Failed to fetch business data", err);
                    toast.error("Failed to load business details");
                } finally {
                    setLoading(false);
                }
            };
            fetchBusinessData();
        }
    }, [isUpdateMode, router]);

    // Removed DigiLocker message listener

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

                    setFormData(prev => ({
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
                    setFormData(prev => ({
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
            if (!formData.businessType) {
                newErrors.businessType = language === 'hi' ? "व्यवसाय का प्रकार चुनें" : "Please select business type";
                isValid = false;
            }
            if (!formData.description?.trim()) {
                newErrors.description = language === 'hi' ? "व्यवसाय का विवरण आवश्यक है" : "Business description is required";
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
            // DigiLocker and GST are now optional as per user request
            // No blocking validation here
        } else if (step === 5) {
            if (!formData.panNumber || formData.panNumber.length !== 10) {
                newErrors.panNumber = language === 'hi' ? "वैध 10-अंकीय पैन नंबर आवश्यक है" : "Valid 10-digit PAN number is required";
                isValid = false;
            }
            if (!files['panCard']) {
                newErrors.panCard = language === 'hi' ? "पैन कार्ड फोटो अपलोड करना आवश्यक है" : "PAN card photo is required";
                isValid = false;
            }
        } else if (step === 6) {
            if (!formData.ownerPhoto) {
                newErrors.ownerPhoto = language === 'hi' ? "चेहरा सत्यापन आवश्यक है" : "Face verification is required";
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
                        setError(language === 'hi' ? data.message : (data.type === 'email' ? 'Email already registered' : 'Phone number already registered'));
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
        setCurrentStep(prev => Math.min(prev + 1, 8));
        setTimeout(() => {
            formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
    };
    const prevStep = () => {
        lastStepChangeTime.current = Date.now();
        setCurrentStep(prev => Math.max(prev - 1, 1));
        setTimeout(() => {
            formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Safety check to prevent auto-click when transitioning from Step 5 to 6
        if (Date.now() - lastStepChangeTime.current < 500) {
            console.log("Submit blocked: Too fast after step change");
            return;
        }

        setLoading(true);
        setError(null);

        // --- VALIDATE ALL STEPS BEFORE PAYMENT ---
        if (!isUpdateMode) {
            for (let i = 1; i <= 7; i++) {
                if (!validateStep(i)) {
                    setCurrentStep(i);
                    setLoading(false);
                    setError(language === 'hi' ? "कृपया सभी आवश्यक जानकारी भरें" : "Please fill all required fields before payment");
                    return;
                }
            }
        }

        if (!isUpdateMode && (!formData.acceptTerms)) {
            setError(language === 'hi' ? "पंजीकरण के साथ आगे बढ़ने के लिए आपको नियम और शर्तें तथा गोपनीयता नीति स्वीकार करनी होगी।" : "You must accept the Terms and Conditions & Privacy Policy to proceed with registration.");
            setLoading(false);
            return;
        }

        const buildApiBody = () => {
            const apiBody = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                if ((key === 'subcategory' || key === 'natureOfBusiness') && Array.isArray(value)) {
                    value.forEach(item => apiBody.append(key, item as string));
                } else if (typeof value === 'object' && value !== null) {
                    apiBody.append(key, JSON.stringify(value));
                } else {
                    apiBody.append(key, value.toString());
                }
            });
            // Images from Step 5
            if (coverImage) apiBody.append("coverImage", coverImage);
            galleryImages.forEach(file => apiBody.append("gallery", file));
            catalogImages.forEach(file => apiBody.append("catalog", file));

            Object.entries(files).forEach(([key, value]) => {
                if (key === 'coverImage' || key === 'gallery' || key === 'catalog') return; // Handled separately
                if (value instanceof File) apiBody.append(key, value);
                else if (Array.isArray(value)) value.forEach(file => apiBody.append(key, file));
            });

            const partnerInfo = typeof window !== 'undefined' ? getDecryptedJSON<any>("partnerInfo") || {} : {};
            const pid = partnerInfo.id || partnerInfo._id;
            if (pid) {
                apiBody.append("registeredByPartner", pid);
                apiBody.append("registrationSource", "partner");
            } else {
                apiBody.append("registrationSource", "organic");
            }

            return apiBody;
        };

        if (isUpdateMode) {
            const businessId = searchParams.get("businessId");
            const bToken = getDecryptedItem("businessToken");
            const pToken = getDecryptedItem("partnerToken");
            
            const headers: any = {};
            let updateUrl = `${process.env.NEXT_PUBLIC_API_URL}/business/update-details`;

            if (businessId && pToken) {
                headers["Authorization"] = `Bearer ${pToken}`;
                updateUrl = `${process.env.NEXT_PUBLIC_API_URL}/partner/businesses/${businessId}`;
            } else if (bToken) {
                headers["Authorization"] = `Bearer ${bToken}`;
            } else {
                setError("Authorization failed");
                setLoading(false);
                return;
            }

            try {
                const res = await fetch(updateUrl, {
                    method: "PUT", headers, body: buildApiBody()
                });
                const data = await res.json();
                if (data.success) {
                    setSuccess(true);
                    toast.success("Business updated successfully!");
                    if (pToken) {
                        setTimeout(() => router.push("/dashboard/businesses"), 2000);
                    }
                } else {
                    setError(data.error || "Update failed");
                }
            } catch (err) {
                setError("Network error or server connection failed.");
            } finally {
                setLoading(false);
            }
            return;
        }

        // --- NEW REGISTRATION FLOW ---
        try {
            // 1. Create Payment Subscription instead of order
            const orderRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/create-payment-order`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.businessName,
                    email: formData.officialEmailAddress,
                    contact: formData.primaryContactNumber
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
                order_id: orderData.orderId,
                name: "Digital Book Of India",
                description: "Yearly Premium Subscription (₹3,540)",
                handler: async function (paymentResponse: any) {

                    try {
                        setLoading(true);
                        // 3. Register Business with Payment Details after successful payment
                        const apiBody = buildApiBody();
                        apiBody.append("razorpay_order_id", paymentResponse.razorpay_order_id || orderData.orderId);
                        apiBody.append("razorpay_payment_id", paymentResponse.razorpay_payment_id);
                        apiBody.append("razorpay_signature", paymentResponse.razorpay_signature);

                        const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/register`, {
                            method: "POST",
                            body: apiBody
                        });
                        const verifyContentType = verifyRes.headers.get("content-type");
                        if (verifyContentType && verifyContentType.includes("application/json")) {
                            const verifyData = await verifyRes.json();
                            if (verifyData.success) {
                                setSuccess(true);
                                // Clear ALL temporary registration data
                                removeEncryptedItem('temp_phoneVerified');
                                removeEncryptedItem('temp_secondaryPhoneVerified');
                                removeEncryptedItem('temp_emailVerified');
                                removeEncryptedItem('temp_gstVerified');
                                removeEncryptedItem('temp_digiVerified');
                                removeEncryptedItem('temp_gstName');
                                removeEncryptedItem('temp_pan');
                                removeEncryptedItem('temp_aadhaar');
                                removeEncryptedItem('temp_digiData');
                                removeEncryptedItem("dbi_registration_form");
                                removeEncryptedItem("dbi_registration_step");
                                // No auto-redirect as per user request - show success view with 72-96h message
                            } else {
                                setError(verifyData.error || "Registration failed after payment");
                            }
                        } else {
                            setError(`Registration Server Error: ${verifyRes.status}`);
                        }
                    } catch (err) {
                        setError("Registration submission error. Please contact support.");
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

    const renderStep = () => {
        const commonProps = {
            formData: formData as any,
            setFormData: setFormData as React.Dispatch<React.SetStateAction<RegistrationFormData>>,
            fieldErrors,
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
                        phoneOtpLoading={phoneOtpLoading}
                        phoneOtp={phoneOtp}
                        setPhoneOtp={setPhoneOtp}
                        showPhoneOTPField={showPhoneOTPField}
                        handleSendPhoneOTP={handleSendPhoneOTP}
                        handleVerifyPhoneOTP={handleVerifyPhoneOTP}
                        primaryResendTimer={primaryResendTimer}
                        isSecondaryPhoneVerified={isSecondaryPhoneVerified}
                        secondaryPhoneOtpLoading={secondaryPhoneOtpLoading}
                        secondaryPhoneOtp={secondaryPhoneOtp}
                        setSecondaryPhoneOtp={setSecondaryPhoneOtp}
                        showSecondaryPhoneOTPField={showSecondaryPhoneOTPField}
                        handleSendSecondaryPhoneOTP={handleSendSecondaryPhoneOTP}
                        handleVerifySecondaryPhoneOTP={handleVerifySecondaryPhoneOTP}
                        secondaryResendTimer={secondaryResendTimer}
                        isEmailVerified={isEmailVerified}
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
                    />
                );
            case 8:
                return (
                    <Step6Community
                        formData={formData as any}
                        setFormData={setFormData as any}
                        language={language}
                        t={t}
                        isUpdateMode={isUpdateMode}
                    />
                );
            default:
                return null;
        }
    };

    if (success) {
        return (
            <main className="pt-32 pb-24 container mx-auto px-4 max-w-2xl text-center space-y-8 relative z-10">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="space-y-6"
                >
                    <div className="relative inline-block">
                        <CheckCircle2 className="w-24 h-24 text-primary mx-auto" />
                        <motion.div
                            className="absolute inset-0 bg-primary/20 blur-3xl -z-10 rounded-full"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-display font-bold uppercase tracking-widest">
                        {language === 'hi' ? (
                            <>पंजीकरण <span className="text-primary italic">प्राप्त हुआ</span></>
                        ) : (
                            <>Registration <span className="text-primary italic">Received</span></>
                        )}
                    </h1>
                </motion.div>

                <div className="glass-strong p-8 rounded-3xl border border-white/10 space-y-6">
                    <p className="text-xl text-white/70 leading-relaxed">
                        {t('messages.successMessage')}
                        <span className="block mt-2 text-primary font-bold">{t('messages.notificationNote')}</span>
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                            <h3 className="text-primary font-bold uppercase text-xs tracking-widest mb-2 flex items-center gap-2">
                                <Clock size={14} /> {t('messages.approvalWindow')}
                            </h3>
                            <p className="text-sm text-white/50">{t('messages.approvalText')}</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                            <h3 className="text-primary font-bold uppercase text-xs tracking-widest mb-2 flex items-center gap-2">
                                <ShieldCheck size={14} /> {t('messages.verificationTitle')}
                            </h3>
                            <p className="text-sm text-white/50">{t('messages.verificationText')}</p>
                        </div>
                    </div>

                    <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-center">
                        <p className="text-sm text-blue-300">
                            {t('messages.emailConfirm')}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button variant="glow" size="lg" asChild className="rounded-2xl px-12">
                        <a href="/dashboard/login?type=business">{t('messages.goToLogin')}</a>
                    </Button>
                    <Button variant="outline" size="lg" asChild className="rounded-2xl px-12 border-white/10 text-white/50">
                        <a href="/dashboard">{t('messages.backHome')}</a>
                    </Button>
                </div>
            </main>
        );
    }

    return (
        <main className="pt-32 pb-24 relative z-10 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8 md:mb-12">
                    <h1 className="text-2xl sm:text-3xl md:text-5xl font-display font-bold uppercase tracking-widest mb-3 md:mb-4 px-2">
                        {language === 'en' ? (
                            <>DBI <span className="text-primary italic">Partner</span> Registration</>
                        ) : (
                            <>DBI <span className="text-primary italic">साझेदार</span> पंजीकरण</>
                        )}
                    </h1>
                    <p className="text-muted-foreground uppercase text-[10px] sm:text-xs md:text-sm tracking-[0.15em] sm:tracking-[0.2em]">{t('joinNetwork')}</p>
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

                {/* Progress Bar */}
                <div className="max-w-4xl mx-auto mb-12 px-4">
                    <div className="relative flex justify-between items-start isolate">
                        <div className="absolute top-5 left-0 w-full h-[1px] bg-white/10 -translate-y-1/2 z-0" />
                        <motion.div
                            className="absolute top-5 left-0 h-[2px] bg-primary -translate-y-1/2 z-0"
                            initial={{ width: "0%" }}
                            animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                        />
                        {steps.map((step: any) => (
                            <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => (isUpdateMode || step.id < currentStep) && setCurrentStep(step.id)}
                                    suppressHydrationWarning
                                    className={`relative w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${currentStep === step.id ? "bg-primary border-primary text-white scale-110 glow-sm" :
                                        currentStep > step.id ? "bg-primary/10 border-primary/50 text-primary backdrop-blur-md" : "bg-slate-900 border-white/20 text-white/40"
                                        }`}
                                >
                                    <step.icon size={16} className="sm:w-[18px] sm:h-[18px]" suppressHydrationWarning />
                                </button>
                                <span className={`text-[8px] sm:text-[10px] font-bold uppercase tracking-tighter sm:tracking-widest ${currentStep === step.id ? "text-primary" : "text-white/40"}`}>
                                    {step.title}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Form Container */}
                <div ref={formContainerRef} className="max-w-4xl mx-auto glass-strong border-white/10 rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-8 md:p-12 shadow-2xl relative overflow-hidden">

                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

                    <div className="absolute top-12 right-4 sm:top-6 sm:right-8 z-[20] scale-90 sm:scale-100 origin-top-right">
                        <div className="flex bg-white/5 border border-white/10 rounded-full p-1 backdrop-blur-md">
                            <button
                                type="button"
                                onClick={() => setLanguage('en')}
                                className={`px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-all ${language === 'en' ? 'bg-primary text-white shadow-lg' : 'text-white/40 hover:text-white/70'}`}
                            >
                                English
                            </button>
                            <button
                                type="button"
                                onClick={() => setLanguage('hi')}
                                className={`px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-all ${language === 'hi' ? 'bg-primary text-white shadow-lg' : 'text-white/40 hover:text-white/70'}`}
                            >
                                हिंदी
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
                            <AlertCircle size={20} />
                            <span className="text-sm font-medium">{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <AnimatePresence mode="wait">
                            {renderStep()}
                        </AnimatePresence>

                        <div className="mt-12 flex items-center justify-between pt-8 border-t border-white/10">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={prevStep}
                                disabled={currentStep === 1 || loading}
                                className="rounded-xl px-4 sm:px-8 border-white/10 text-white/70 hover:bg-white/5 hover:text-white disabled:opacity-30 transition-all font-display uppercase tracking-widest text-[10px] sm:text-xs h-10 sm:h-12"
                            >
                                <ChevronLeft className="mr-1 sm:mr-2 w-3 h-3 sm:w-4 h-4" /> {t('prev')}
                            </Button>

                            {currentStep < 8 ? (
                                <Button
                                    type="button"
                                    onClick={nextStep}
                                    className="font-bold border-none transition-all duration-300 rounded-xl px-8 sm:px-12 h-10 sm:h-12 shadow-lg bg-primary text-white hover:bg-primary/90 shadow-primary/20 font-display uppercase tracking-widest text-[10px] sm:text-xs"
                                >
                                    {t('next')} <ChevronRight className="ml-1 sm:mr-2 w-3 h-3 sm:w-4 h-4" />
                                </Button>
                            ) : (
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="font-bold border-none transition-all duration-300 rounded-xl px-8 sm:px-12 h-10 sm:h-12 shadow-lg bg-primary text-white hover:bg-primary/90 shadow-primary/20 font-display uppercase tracking-widest text-[10px] sm:text-xs"
                                >
                                    {loading ? t('registering') : (isUpdateMode ? (language === 'hi' ? "अपडेट करें" : "Update Business") : t('submit'))}
                                </Button>
                            )}
                        </div>
                    </form>

                </div>
            </div>
        </main>
    );
}
