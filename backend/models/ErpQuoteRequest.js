const mongoose = require('mongoose');

// A request for an ERP quote, submitted from the "Request ERP Quote" section on the Mapping Plans page.
const ErpQuoteRequestSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Please add your full name'],
        trim: true,
        maxlength: 100
    },
    companyName: {
        type: String,
        trim: true,
        maxlength: 150
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        trim: true,
        lowercase: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    phone: {
        type: String,
        required: [true, 'Please add a mobile number'],
        trim: true,
        maxlength: 20
    },
    businessCategory: {
        type: String,
        trim: true,
        maxlength: 150
    },
    businessLocation: {
        type: String,
        trim: true,
        maxlength: 200
    },
    teamSize: {
        type: String,
        trim: true,
        maxlength: 50
    },
    erpRequirements: {
        type: String,
        trim: true,
        maxlength: 2000
    },
    message: {
        type: String,
        trim: true,
        maxlength: 1500
    },
    status: {
        type: String,
        enum: ['new', 'contacted', 'closed'],
        default: 'new'
    },
    ip: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

ErpQuoteRequestSchema.index({ email: 1, phone: 1, createdAt: -1 });

module.exports = mongoose.model('ErpQuoteRequest', ErpQuoteRequestSchema);
