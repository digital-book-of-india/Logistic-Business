const mongoose = require('mongoose');

// An enquiry sent by a visitor to a business from its public page.
const BusinessEnquirySchema = new mongoose.Schema({
    business: {
        type: mongoose.Schema.ObjectId,
        ref: 'Business',
        required: true,
        index: true
    },
    sender: {
        type: mongoose.Schema.ObjectId
    },
    name: {
        type: String,
        required: [true, 'Please provide your name'],
        trim: true,
        maxlength: 100
    },
    phone: {
        type: String,
        required: [true, 'Please provide a phone number'],
        trim: true,
        maxlength: 20
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 120
    },
    message: {
        type: String,
        required: [true, 'Please write your enquiry'],
        trim: true,
        maxlength: 1500
    },
    // Optional: the product / service the visitor is asking about
    item: {
        type: String,
        trim: true,
        maxlength: 150
    },
    isRead: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('BusinessEnquiry', BusinessEnquirySchema);
