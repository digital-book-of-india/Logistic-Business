const mongoose = require('mongoose');

const AadhaarCacheSchema = new mongoose.Schema({
    aadhaarNumber: {
        type: String,
        required: true,
        unique: true
    },
    data: {
        type: Object,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        index: { expires: 86400 * 30 } // Cache for 30 days
    }
});

module.exports = mongoose.model('AadhaarCache', AadhaarCacheSchema);
