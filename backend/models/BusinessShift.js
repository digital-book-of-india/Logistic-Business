const mongoose = require('mongoose');

const BusinessShiftSchema = new mongoose.Schema({
    businessId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Business',
        required: true,
        index: true
    },
    dayOfWeek: {
        type: Number, // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
        required: true,
        min: 0,
        max: 6
    },
    startTime: {
        type: String, // HH:mm format (24-hour)
        required: true
    },
    endTime: {
        type: String, // HH:mm format (24-hour)
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('BusinessShift', BusinessShiftSchema);
