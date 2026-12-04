const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    text: {
        type: String,
        default: ''
    },
    images: [{
        type: String
    }],
    tags: [{
        type: String
    }],
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        isAdmin: {
            type: Boolean,
            default: false
        },
        text: String,
        createdAt: {
            type: Date,
            default: Date.now
        },
        replies: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            isAdmin: {
                type: Boolean,
                default: false
            },
            text: String,
            createdAt: {
                type: Date,
                default: Date.now
            }
        }]
    }],
    views: {
        type: Number,
        default: 0
    },
    isStory: {
        type: Boolean,
        default: false
    },
    expiresAt: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Pre-save hook to automatically set expiresAt to 24 hours from creation if isStory is true
PostSchema.pre('save', function() {
    if (this.isStory && !this.expiresAt) {
        // Use createdAt if available, otherwise current date
        const baseDate = this.createdAt || new Date();
        this.expiresAt = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000);
    }
});

module.exports = mongoose.model('Post', PostSchema);
