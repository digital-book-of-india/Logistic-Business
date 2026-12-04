const mongoose = require('mongoose');

const globalSettingsSchema = new mongoose.Schema({
    liveListingBase: {
        type: Number,
        default: 182450
    },
    liveListingCurrent: {
        type: Number,
        default: 182450
    },
    liveListingMinIncrement: {
        type: Number,
        default: 1
    },
    liveListingMaxIncrement: {
        type: Number,
        default: 4
    },
    liveListingMinInterval: {
        type: Number,
        default: 5000 // ms
    },
    liveListingMaxInterval: {
        type: Number,
        default: 10000 // ms
    },
    liveListingStartTime: {
        type: Number,
        default: 10 // 10 AM
    },
    liveListingEndTime: {
        type: Number,
        default: 19 // 7 PM
    },
    liveListingEnabled: {
        type: Boolean,
        default: true
    },
    // Referral System Settings
    leadPrice: {
        type: Number,
        default: 10
    },
    referralLeadCommissionPercentage: {
        type: Number,
        default: 5
    },
    partnerRegistrationBonus: {
        type: Number,
        default: 100
    },
    referrerRegistrationBonus: {
        type: Number,
        default: 100
    },
    referralRegistrationCommissionPercentage: {
        type: Number,
        default: 1
    },
    // Business Shift & Availability Settings
    shiftNotificationLeadTimeMinutes: {
        type: Number,
        default: 15
    },
    autoCloseAfterShiftEnds: {
        type: Boolean,
        default: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('GlobalSettings', globalSettingsSchema);
