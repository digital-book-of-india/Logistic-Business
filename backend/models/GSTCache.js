const mongoose = require('mongoose');

const GSTCacheSchema = new mongoose.Schema({
    gstNumber: {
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
        index: { expires: 86400 } // Cache for 24 hours
    }
});

module.exports = mongoose.model('GSTCache', GSTCacheSchema);
