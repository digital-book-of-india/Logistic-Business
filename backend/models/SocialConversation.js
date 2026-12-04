const mongoose = require('mongoose');

const socialConversationSchema = new mongoose.Schema({
    participants: [{
        type: mongoose.Schema.ObjectId,
        ref: 'SocialUser'
    }],
    lastMessage: {
        text: String,
        sender: {
            type: mongoose.Schema.ObjectId,
            ref: 'SocialUser'
        },
        timestamp: {
            type: Date,
            default: Date.now
        },
        isRead: {
            type: Boolean,
            default: false
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

socialConversationSchema.pre('save', function () {
    this.updatedAt = Date.now();
});

module.exports = mongoose.model('SocialConversation', socialConversationSchema);
