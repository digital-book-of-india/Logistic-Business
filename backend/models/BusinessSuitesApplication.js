const mongoose = require('mongoose');

const BusinessSuitesApplicationSchema = new mongoose.Schema({
    businessName: {
        type: String,
        required: [true, 'Please add a business name'],
        trim: true
    },
    industry: {
        type: String,
        required: [true, 'Please select an industry']
    },
    authorizedPerson: {
        type: String,
        required: [true, 'Please add the authorized person name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number']
    },
    teamSize: {
        type: String,
        required: [true, 'Please add team size']
    },
    headquarters: {
        type: String,
        required: [true, 'Please add headquarters location']
    },
    outlets: {
        type: String,
        required: [true, 'Please add number of outlets']
    },
    objectives: {
        type: String,
        required: [true, 'Please describe your objectives and challenges']
    },
    status: {
        type: String,
        enum: ['pending', 'reviewed', 'scheduled', 'onboarded', 'rejected'],
        default: 'pending'
    },
    submittedBy: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'userModel',
        default: null
    },
    userModel: {
        type: String,
        enum: ['Business', 'User', null],
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('BusinessSuitesApplication', BusinessSuitesApplicationSchema);
