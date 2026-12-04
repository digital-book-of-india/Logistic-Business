const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { encryptDeterministic, decryptDeterministic } = require('../utils/encryption');

const BusinessSchema = new mongoose.Schema({
    // Step 1: Basic Identity
    businessName: {
        type: String,
        required: [true, 'Please add a business name']
    },
    brandName: String,
    businessCategory: {
        type: String,
        required: [true, 'Please add a business category']
    },
    isCustomCategory: {
        type: Boolean,
        default: false
    },
    customCategoryName: String,
    subcategory: [String],
    isCustomSubcategory: {
        type: Boolean,
        default: false
    },
    customSubcategory: String,
    description: String,
    whyChooseUs: String, // "Why choose us" text shown on the public page
    establishmentYear: String,
    annualTurnover: String, // the band chosen at registration, e.g. 'Up to ₹20 lakh' (decides which plan fits)
    businessType: {
        type: String,
        enum: ['Service', 'Product', 'Both', 'service', 'product', 'both', 'Service Based', 'Product Based'],
        default: 'Service'
    },
    natureOfBusiness: [String],
    customNatureOfBusiness: String,
    targetMarket: [String],
    keywords: [String],
    // Service Reach
    serviceAreas: [String], // Pincodes, Zones, Cities
    isServiceGlobal: {
        type: String,
        enum: ['Local', 'PAN India', 'International'],
        default: 'Local'
    },
    serviceLocations: [{
        locationType: { type: String, enum: ['Home', 'Office', 'Warehouse', 'Store', 'Godown', 'Other'] },
        address: String,
        city: String
    }],

    // Step 2: Location & Contact
    gpsCoordinates: {
        lat: Number,
        lng: Number,
        address: String
    },
    state: String,
    city: String,
    pincode: String,
    landmark: String,
    fullAddress: String,
    registeredOfficeAddress: String,
    primaryContactNumber: String,
    secondaryContactNumber: String,
    password: {
        type: String,
        minlength: 6,
        select: false
    },
    officialWhatsAppNumber: String,
    officialEmailAddress: {
        type: String,
        unique: true,
        sparse: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },

    // Step 3: Operations & Status
    openingTime: String,
    closingTime: String,
    weeklyOff: {
        type: String,
        default: 'None'
    },
    businessHours: {
        monday: { isOpen: { type: Boolean, default: true }, slots: [{ open: String, close: String }] },
        tuesday: { isOpen: { type: Boolean, default: true }, slots: [{ open: String, close: String }] },
        wednesday: { isOpen: { type: Boolean, default: true }, slots: [{ open: String, close: String }] },
        thursday: { isOpen: { type: Boolean, default: true }, slots: [{ open: String, close: String }] },
        friday: { isOpen: { type: Boolean, default: true }, slots: [{ open: String, close: String }] },
        saturday: { isOpen: { type: Boolean, default: true }, slots: [{ open: String, close: String }] },
        sunday: { isOpen: { type: Boolean, default: true }, slots: [{ open: String, close: String }] }
    },
    openingTime: String,
    closingTime: String,
    weeklyOff: {
        type: String,
        default: 'None'
    },
    // true when businessHours was filled with a generic placeholder (not confirmed by the
    // business itself) so the UI can show an "estimated, not confirmed" disclaimer instead
    // of presenting it as the business's real hours.
    timingsEstimated: {
        type: Boolean,
        default: false
    },

    // Step 4: Verification & Trust
    aadhaarNumber: {
        type: String,
        set: encryptDeterministic,
        get: decryptDeterministic
    },
    aadhaarCard: String, // file path for manual upload (Front)
    aadhaarBack: String, // file path for manual upload (Back)
    aadhaarVerified: {
        type: Boolean,
        default: false
    },
    website: String,
    gstNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    gstVerified: {
        type: Boolean,
        default: false
    },
    gstProof: String, // file path for GST certificate
    panNumber: String,
    dob: String, // Extracted from DigiLocker/Aadhaar
    gender: String, // Extracted from DigiLocker/Aadhaar
    aadhaarAddress: String, // Extracted from DigiLocker/Aadhaar
    aadhaarName: String, // Extracted from DigiLocker/Aadhaar
    ownerIdentityProof: String, // file path (PAN Card - Legacy)
    establishmentProof: String, // file path (Legacy)
    msmeCertificate: String, // file path
    panCard: String, // file path
    electricityBill: String, // file path
    ownerPhoto: String, // file path (Face Verification - Center)
    ownerPhotoLeft: String, // file path (Face Verification - Left)
    ownerPhotoRight: String, // file path (Face Verification - Right)

    // Step 5: Gallery & Catalog
    coverImage: String, // file path
    bannerImage: String, // file path
    gallery: [String], // array of file paths
    catalog: [String], // array of file paths (Pricing/Menu/Catalog)

    // Step 5.1: Services & Products
    services: [{
        name: String,
        description: String,
        price: Number,
        image: String // file path
    }],
    products: [{
        name: String,
        description: String,
        price: Number,
        image: String // file path
    }],

    // Step 6: Community & Tenders
    joinBulkBuying: {
        type: Boolean,
        default: false
    },
    joinFraudAlerts: {
        type: Boolean,
        default: false
    },

    // Administrative
    isActive: {
        type: Boolean,
        default: true
    },
    isCurrentlyOpen: {
        type: Boolean,
        default: false
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    emailVerificationOTP: String,
    emailVerificationOTPExpire: Date,
    isVerified: {
        type: Boolean,
        default: false
    },
    approvalStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    // Two-phase registration: basic listing + payment first, KYC afterwards.
    // Default is 'completed' so every business registered before this existed is not forced into KYC.
    kycStatus: {
        type: String,
        enum: ['pending', 'completed'],
        default: 'completed'
    },
    kycCompletedAt: Date,
    // Logistics Partner add-on (optional extra profile offered after registration
    // when the business category is Logistics; see LogisticsProfile model)
    isLogisticsPartner: {
        type: Boolean,
        default: false
    },
    logisticsProfileStatus: {
        type: String,
        enum: ['not_started', 'submitted'],
        default: 'not_started'
    },
    rejectionReason: {
        type: String,
        default: ''
    },
    hasPendingChanges: {
        type: Boolean,
        default: false
    },
    registrationIp: {
        type: String
    },
    isTwoFactorEnabled: {
        type: Boolean,
        default: false
    },
    twoFactorSecret: {
        type: String,
        select: false
    },
    passwordResetToken: {
        type: String,
        select: false
    },
    passwordResetExpire: {
        type: Date,
        select: false
    },
    // Payment specific fields
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending'
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    amountPaid: {
        type: Number,
        default: 0
    },
    // Subscription specific fields
    razorpayCustomerId: String,
    subscriptionId: String,
    subscriptionStatus: {
        type: String,
        enum: ['active', 'inactive', 'cancelled'],
        default: 'inactive'
    },
    planType: {
        type: String,
        enum: ['imes_monthly', 'imes_yearly', 'micro_monthly', 'micro_yearly', 'small_monthly', 'small_yearly', 'medium_monthly', 'medium_yearly', 'utility_monthly', 'utility_yearly', 'monthly', 'quarterly', 'yearly'],
        default: 'micro_yearly'
    },
    subscriptionStartDate: Date,
    subscriptionExpiryDate: Date,
    // Partner tracking
    registeredByPartner: {
        type: require('mongoose').Schema.Types.ObjectId,
        ref: 'Partner',
        default: null
    },
    registrationSource: {
        type: String,
        enum: ['organic', 'partner'],
        default: 'organic'
    },
    commissionPaid: {
        type: Boolean,
        default: false
    },
    pendingUpdates: {
        type: Object,
        default: {}
    },
    // Certificate specific fields
    certificateId: {
        type: String,
        unique: true,
        sparse: true
    },
    certificateUrl: String,
    certificateIssuedAt: Date,
    certificateExpiryDate: Date,
    certificateStatus: {
        type: String,
        enum: ['issued', 'expired', 'revoked'],
        default: 'issued'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    toJSON: { getters: true },
    toObject: { getters: true }
});

// Fix potential data integrity issues (e.g., strings where arrays are expected)
BusinessSchema.pre('validate', async function () {
    const arrayFields = ['services', 'products', 'subcategory', 'natureOfBusiness', 'targetMarket', 'serviceAreas', 'gallery', 'catalog', 'keywords'];
    
    arrayFields.forEach(field => {
        if (typeof this[field] === 'string') {
            console.log(`Cleaning up field: ${field} for business: ${this.businessName || this._id}`);
            try {
                const parsed = JSON.parse(this[field]);
                if (Array.isArray(parsed)) {
                    this[field] = parsed;
                } else {
                    this[field] = [];
                }
            } catch (e) {
                if (['subcategory', 'natureOfBusiness', 'serviceAreas', 'keywords', 'gallery', 'catalog'].includes(field)) {
                    this[field] = this[field].split(',').map(s => s.trim()).filter(Boolean);
                } else {
                    this[field] = [];
                }
            }
        }
    });
});

// Encrypt password using bcrypt
BusinessSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
BusinessSchema.methods.getSignedJwtToken = function () {
    return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// Match user entered password to hashed password in database
BusinessSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Business', BusinessSchema);
