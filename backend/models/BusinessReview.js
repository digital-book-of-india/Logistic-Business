const mongoose = require('mongoose');

// A public review left for a business.
const BusinessReviewSchema = new mongoose.Schema({
    business: {
        type: mongoose.Schema.ObjectId,
        ref: 'Business',
        required: true,
        index: true
    },
    reviewer: {
        type: mongoose.Schema.ObjectId,
        required: true
    },
    name: {
        type: String,
        required: [true, 'Please provide your name'],
        trim: true,
        maxlength: 80
    },
    rating: {
        type: Number,
        required: [true, 'Please give a rating'],
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        trim: true,
        maxlength: 1000
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('BusinessReview', BusinessReviewSchema);
