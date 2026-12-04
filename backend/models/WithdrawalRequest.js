const mongoose = require('mongoose');

const WithdrawalRequestSchema = new mongoose.Schema({
    partner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Partner',
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 1
    },
    upiId: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'completed'],
        default: 'pending'
    },
    processedAt: {
        type: Date
    },
    rejectionReason: {
        type: String
    },
    transactionId: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('WithdrawalRequest', WithdrawalRequestSchema);
