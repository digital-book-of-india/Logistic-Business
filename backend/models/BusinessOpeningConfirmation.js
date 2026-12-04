const mongoose = require('mongoose');

const BusinessOpeningConfirmationSchema = new mongoose.Schema({
    businessId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Business',
        required: true,
        index: true
    },
    shiftId: {
        type: String, // ID of the slot in businessHours
        required: true
    },
    targetDate: {
        type: String, // YYYY-MM-DD
        required: true
    },
    scheduledStartTime: {
        type: Date,
        required: true
    },
    scheduledEndTime: {
        type: Date,
        required: true
    },
    actualOpenTime: {
        type: Date
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'skipped', 'rescheduled', 'completed'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('BusinessOpeningConfirmation', BusinessOpeningConfirmationSchema);
