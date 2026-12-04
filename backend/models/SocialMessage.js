const mongoose = require('mongoose');

const socialMessageSchema = new mongoose.Schema({
    conversationId: {
        type: mongoose.Schema.ObjectId,
        ref: 'SocialConversation',
        required: true
    },
    sender: {
        type: mongoose.Schema.ObjectId,
        ref: 'SocialUser',
        required: true
    },
    receiver: {
        type: mongoose.Schema.ObjectId,
        ref: 'SocialUser',
        required: true
    },
    text: {
        type: String,
        required: [true, 'Please add a message text']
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

module.exports = mongoose.model('SocialMessage', socialMessageSchema);
