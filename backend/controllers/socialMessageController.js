const SocialMessage = require('../models/SocialMessage');
const SocialConversation = require('../models/SocialConversation');

exports.getConversations = async (req, res) => {
    try {
        const conversations = await SocialConversation.find({
            participants: req.user.id
        }).populate('participants', 'name profileImage').sort('-updatedAt');

        res.status(200).json({ success: true, data: conversations });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const conversation = await SocialConversation.findById(req.params.id);
        if (!conversation) {
            return res.status(404).json({ success: false, error: 'Conversation not found' });
        }
        
        if (!conversation.participants.includes(req.user.id)) {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }

        const messages = await SocialMessage.find({ conversationId: req.params.id }).sort('createdAt');
        
        // Mark as read if the current user is not the sender of the last message
        if (conversation.lastMessage && conversation.lastMessage.sender && conversation.lastMessage.sender.toString() !== req.user.id && !conversation.lastMessage.isRead) {
            conversation.lastMessage.isRead = true;
            await conversation.save();
        }

        res.status(200).json({ success: true, data: messages });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, text } = req.body;
        const senderId = req.user.id;

        if (!receiverId || !text) {
            return res.status(400).json({ success: false, error: 'Please provide receiverId and text' });
        }

        // Find existing conversation
        let conversation = await SocialConversation.findOne({
            participants: { $all: [senderId, receiverId] }
        });

        // Create if doesn't exist
        if (!conversation) {
            conversation = await SocialConversation.create({
                participants: [senderId, receiverId]
            });
        }

        // Create message
        const message = await SocialMessage.create({
            conversationId: conversation._id,
            sender: senderId,
            receiver: receiverId,
            text
        });

        // Update conversation lastMessage
        conversation.lastMessage = {
            text,
            sender: senderId,
            isRead: false,
            timestamp: Date.now()
        };
        await conversation.save();

        res.status(201).json({ success: true, data: message });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
