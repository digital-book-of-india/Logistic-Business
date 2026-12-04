
export interface BusinessHours {
    [key: string]: {
        isOpen: boolean;
        slots: { open: string; close: string }[];
    };
}

export interface RegistrationFormData {
    businessName: string;
    brandName: string;
    establishmentYear: string;
    businessType: string;
    natureOfBusiness: string[];
    targetMarket: string[];
    businessCategory: string;
    subcategory: string[];
    description: string;
    keywords: string;
    gpsCoordinates: { lat: number; lng: number; address: string };
    registeredOfficeAddress: string;
    state: string;
    city: string;
    pincode: string;
    landmark: string;
    fullAddress: string;
    primaryContactNumber: string;
    secondaryContactNumber: string;
    password: string;
    confirmPassword: string;
    officialWhatsAppNumber: string;
    officialEmailAddress: string;
    businessHours: BusinessHours;
    aadhaarNumber: string;
    aadhaarVerified: boolean;
    gstNumber: string;
    gstVerified: boolean;
    gstDocument?: File;
    panNumber: string;
    joinBulkBuying: boolean;
    joinFraudAlerts: boolean;
    isServiceGlobal: string;
    serviceAreas: string[];
    serviceLocations: { locationType: string; address: string; city: string }[];
    isCustomCategory: boolean;
    customCategory: string;
    customCategoryName: string;
    isCustomSubcategory: boolean;
    customSubcategory: string;
    acceptTerms: boolean;
    msmeCertificate?: File | string;
    panCard?: File | string;
    electricityBill?: File | string;
    ownerPhoto?: File | string;
    ownerPhotoLeft?: File | string;
    ownerPhotoRight?: File | string;
    aadhaarCard?: File | string;
    aadhaarBack?: File | string;
    dob?: string;
    gender?: string;
    customNatureOfBusiness: string;
    website?: string;
    aadhaarAddress?: string;
    aadhaarName?: string;
}

export type Language = 'en' | 'hi';
