const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');

// @desc    Send a message
// @route   POST /api/chat/send
// @access  Private
exports.sendMessage = async (req, res) => {
    try {
        const { text, receiverId } = req.body;
        const senderId = req.user.id;
        
        // In the existing codebase, auth middleware sets req.computedRole
        let isAdmin = req.computedRole === 'admin';

        // Find the user ID involved in this conversation
        // If sender is admin, receiverId is the user.
        // If sender is user, the user is senderId.
        let userId = isAdmin ? receiverId : senderId;

        // If an admin is testing from the social app, receiverId will be 'admin'.
        // Treat them as a regular user sending to support in this context.
        if (receiverId === 'admin') {
            userId = senderId;
            isAdmin = false;
        }

        if (!userId) {
            return res.status(400).json({ success: false, error: 'User ID is required' });
        }

        // Find or create conversation for this user
        let conversation = await Conversation.findOne({ participants: userId });

        if (!conversation) {
            conversation = await Conversation.create({
                participants: [userId]
            });
        }

        const message = await Message.create({
            conversationId: conversation._id,
            sender: senderId,
            isAdminMessage: isAdmin,
            text
        });

        // Update conversation last message
        conversation.lastMessage = message._id;
        conversation.updatedAt = Date.now();
        await conversation.save();

        res.status(201).json({ success: true, data: message });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get chat history with a specific user
// @route   GET /api/chat/history/:userId
// @access  Private
exports.getChatHistory = async (req, res) => {
    try {
        const { userId } = req.params;
        const isAdmin = req.computedRole === 'admin';

        // If not admin, you can only fetch your own chat history
        if (!isAdmin && req.user.id !== userId) {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }

        const conversation = await Conversation.findOne({ participants: userId });

        if (!conversation) {
            return res.status(200).json({ success: true, data: [] });
        }

        const messages = await Message.find({ conversationId: conversation._id }).sort({ createdAt: 1 });

        // If admin is viewing, mark user messages as read
        if (isAdmin) {
            await Message.updateMany(
                { conversationId: conversation._id, isAdminMessage: false, read: false },
                { $set: { read: true } }
            );
        } else {
            // If user is viewing, mark admin messages as read
            await Message.updateMany(
                { conversationId: conversation._id, isAdminMessage: true, read: false },
                { $set: { read: true } }
            );
        }

        res.status(200).json({ success: true, data: messages });
    } catch (error) {
        console.error('Get chat history error:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get all conversations (Admin only)
// @route   GET /api/chat/conversations
// @access  Private (Admin)
exports.getConversations = async (req, res) => {
    try {
        const isAdmin = req.computedRole === 'admin';
        if (!isAdmin) {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }

        const conversations = await Conversation.find()
            .populate('lastMessage')
            .sort({ updatedAt: -1 });

        // Manually fetch user details for each conversation participant
        const formattedConversations = [];
        
        for (const conv of conversations) {
            if (conv.participants && conv.participants.length > 0) {
                const userId = conv.participants[0];
                
                // Try fetching from User
                let user = await User.findById(userId).select('name email avatar profileType');
                
                // Try Business
                if (!user) {
                    user = await require('../models/Business').findById(userId).select('name email logo');
                    if (user) {
                        user = { _id: user._id, name: user.name, email: user.email, avatar: user.logo, profileType: 'business' };
                    }
                }
                
                // Try Partner
                if (!user) {
                    user = await require('../models/Partner').findById(userId).select('name email profilePicture');
                    if (user) {
                        user = { _id: user._id, name: user.name, email: user.email, avatar: user.profilePicture, profileType: 'partner' };
                    }
                }

                // Try Admin (for testing from admin account)
                if (!user) {
                    user = await require('../models/Admin').findById(userId).select('name email');
                    if (user) {
                        user = { _id: user._id, name: user.name, email: user.email, avatar: null, profileType: 'admin' };
                    }
                }

                if (user) {
                    const unreadCount = await Message.countDocuments({
                        conversationId: conv._id,
                        isAdminMessage: false,
                        read: false
                    });

                    formattedConversations.push({
                        _id: conv._id,
                        user: user,
                        lastMessage: conv.lastMessage,
                        updatedAt: conv.updatedAt,
                        unreadCount
                    });
                }
            }
        }

        res.status(200).json({ success: true, data: formattedConversations });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get unread message count for the current user
// @route   GET /api/chat/unread
// @access  Private
exports.getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Find user's conversation
        const conversation = await Conversation.findOne({ participants: userId });
        
        if (!conversation) {
            return res.status(200).json({ success: true, count: 0 });
        }

        // Count unread messages sent by admin (if user)
        const unreadCount = await Message.countDocuments({
            conversationId: conversation._id,
            isAdminMessage: true,
            read: false
        });

        res.status(200).json({ success: true, count: unreadCount });
    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Get total unread message count for admin
// @route   GET /api/chat/admin/unread
// @access  Private
exports.getAdminUnreadCount = async (req, res) => {
    try {
        if (req.computedRole !== 'admin') {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }

        const unreadCount = await Message.countDocuments({
            isAdminMessage: false,
            read: false
        });

        res.status(200).json({ success: true, count: unreadCount });
    } catch (error) {
        console.error('Get admin unread count error:', error);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};
