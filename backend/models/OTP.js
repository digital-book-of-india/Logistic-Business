const mongoose = require('mongoose');

const OTPSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    otp: {
        type: String,
        required: true
    },
    count: {
        type: Number,
        default: 1
    },
    lastSent: {
        type: Date,
        default: Date.now
    },
    createdAt: {
        type: Date,
        default: Date.now,
        index: { expires: 86400 } // Keep for 24 hours to enforce rate limit
    }
});

module.exports = mongoose.model('OTP', OTPSchema);
