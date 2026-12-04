const mongoose = require('mongoose');

const DigilockerVerificationSchema = new mongoose.Schema({
    refid: {
        type: String,
        required: true,
        unique: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending'
    },
    source: {
        type: String,
        default: 'community'
    },
    origin: String,
    sessionId: String,
    // Query string the user was on when they started verification (e.g. "?mode=kyc").
    // Without this, the callback always lands on the plain registration URL, dropping
    // KYC mode and bouncing the user back through the whole flow instead of resuming it.
    returnQuery: String,
    data: {
        name: String,
        dob: String,
        gender: String,
        address: String,
        aadhaarNumber: String,
        photo: String,
        rawXml: String
    },
    error: String,
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 3600 // Auto-delete after 1 hour
    }
});

module.exports = mongoose.model('DigilockerVerification', DigilockerVerificationSchema);
