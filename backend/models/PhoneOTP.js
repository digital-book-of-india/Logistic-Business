const mongoose = require('mongoose');

const PhoneOTPSchema = new mongoose.Schema({
    phone: {
        type: String,
        required: true,
        unique: true
    },
    otp: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    count: {
        type: Number,
        default: 0
    },
    lastSent: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

// Index for automatic deletion after expiry
PhoneOTPSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('PhoneOTP', PhoneOTPSchema);
