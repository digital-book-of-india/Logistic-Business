const mongoose = require('mongoose');

const PhoneVerificationSchema = new mongoose.Schema({
    phone: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    verifiedAt: {
        type: Date,
        default: Date.now
    },
    ipAddress: String,
    userAgent: String,
    status: {
        type: String,
        enum: ['verified', 'failed'],
        default: 'verified'
    }
}, { timestamps: true });

module.exports = mongoose.model('PhoneVerification', PhoneVerificationSchema);
