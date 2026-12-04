const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const PartnerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name'],
        trim: true
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number'],
        unique: true,
        match: [/^[0-9]{10}$/, 'Please add a valid 10-digit phone number']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 8,
        select: false
    },
    partnerId: {
        type: String,
        unique: true,
        // e.g. DBI-PART-000123
    },
    isPhoneVerified: {
        type: Boolean,
        default: false
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    // Stats
    totalBusinessesRegistered: {
        type: Number,
        default: 0
    },
    // Wallet & Earnings
    walletBalance: {
        type: Number,
        default: 0
    },
    totalEarnings: {
        type: Number,
        default: 0
    },
    // Referral System
    referralCode: {
        type: String,
        unique: true,
        uppercase: true,
        trim: true
    },
    referredBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Partner'
    },
    referredPartnersCount: {
        type: Number,
        default: 0
    },
    referralEarnings: {
        type: Number,
        default: 0
    },
    leadEarnings: {
        type: Number,
        default: 0
    },
    referralLeadCommissions: {
        type: Number,
        default: 0
    },
    upiId: {
        type: String,
        trim: true
    },
    role: {
        type: String,
        enum: ['partner', 'employee'],
        default: 'partner'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Auto-generate unique partner ID and referral code before save
PartnerSchema.pre('save', async function () {
    // Hash password if modified
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }

    // Generate Partner ID if new document
    if (this.isNew && !this.partnerId) {
        const count = await mongoose.model('Partner').countDocuments();
        if (this.role === 'employee') {
            this.partnerId = `DBI-EMP-${String(count + 1).padStart(6, '0')}`;
        } else {
            this.partnerId = `DBI-PART-${String(count + 1).padStart(6, '0')}`;
        }
    }

    // Generate Referral Code if new and missing
    if (this.isNew && !this.referralCode) {
        const count = await mongoose.model('Partner').countDocuments();
        const namePart = this.name.substring(0, 3).toUpperCase();
        const randomPart = Math.random().toString(36).substring(2, 5).toUpperCase();
        this.referralCode = `${namePart}${randomPart}${String(count + 1)}`;
    }
});

// Sign JWT and return
PartnerSchema.methods.getSignedJwtToken = function () {
    return jwt.sign({ id: this._id, role: this.role || 'partner' }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '30d'
    });
};

// Match password
PartnerSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Partner', PartnerSchema);
