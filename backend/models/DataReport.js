const mongoose = require('mongoose');

const dataReportSchema = new mongoose.Schema({
    businessNameOrUrl: {
        type: String,
        required: [true, 'Please add a business name or URL'],
        trim: true
    },
    errorType: {
        type: String,
        required: [true, 'Please select an error type'],
        enum: ['phone', 'address', 'closed', 'other']
    },
    details: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'resolved'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('DataReport', dataReportSchema);
