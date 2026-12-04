const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number'],
        unique: true
    },
    gender: {
        type: String,
        enum: ['female', 'male', 'other']
    },
    avatar: {
        type: String, // Base64 or URL
        default: ''
    },
    password: {
        type: String,
        required: [function() { return !this.googleId && this.authProvider !== 'Marketplace'; }, 'Please add a password'],
        minlength: 6,
        select: false
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    // 'Marketplace' means this account was created on demand from a valid
    // Marketplace session (see middleware/auth.js's resolveMarketplaceSession)
    // -- it has no local password, same idea as a Google-signed-up account.
    authProvider: {
        type: String,
        enum: ['Local', 'Google', 'Marketplace'],
        default: 'Local'
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    profileType: {
        type: String,
        default: 'user'
    },
    isPhoneVerified: {
        type: Boolean,
        default: false
    },
    registrationIp: {
        type: String
    },
    location: {
        state: String,
        city: String,
        area: String,
        lat: Number,
        lng: Number
    },
    // "Login alerts" setting: push + email when the account is logged into (default ON)
    loginAlerts: {
        type: Boolean,
        default: true
    },
    isTwoFactorEnabled: {
        type: Boolean,
        default: false
    },
    twoFactorSecret: {
        type: String,
        select: false
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    status: {
        type: String,
        enum: ['active', 'suspended'],
        default: 'active'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Encrypt password using bcrypt
UserSchema.pre('save', async function () {
    if (!this.isModified('password') || !this.password) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
UserSchema.methods.getSignedJwtToken = function () {
    return jwt.sign({ id: this._id, role: this.profileType || 'user' }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
