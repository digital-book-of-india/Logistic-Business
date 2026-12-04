const mongoose = require('mongoose');

const socialPostSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.ObjectId,
        ref: 'SocialUser',
        required: true
    },
    text: {
        type: String,
        default: ''
    },
    images: [{
        type: String
    }],
    likes: [{
        type: mongoose.Schema.ObjectId,
        ref: 'SocialUser'
    }],
    comments: [{
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'SocialUser'
        },
        text: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    isStory: {
        type: Boolean,
        default: false
    },
    location: {
        type: String,
        default: ''
    },
    poll: {
        question: String,
        options: [{
            text: String,
            votes: [{
                type: mongoose.Schema.ObjectId,
                ref: 'SocialUser'
            }]
        }]
    },
    views: {
        type: Number,
        default: 0
    },
    reports: [{
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'SocialUser'
        },
        reason: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    expiresAt: {
        type: Date // only for stories
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create index for TTL if it's a story (will automatically delete document after expiresAt)
socialPostSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('SocialPost', socialPostSchema);
