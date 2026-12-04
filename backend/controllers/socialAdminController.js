const SocialUser = require('../models/SocialUser');
const SocialPost = require('../models/SocialPost');
const SocialConversation = require('../models/SocialConversation');

exports.getAnalytics = async (req, res) => {
    try {
        const totalUsers = await SocialUser.countDocuments();
        const totalPosts = await SocialPost.countDocuments();
        
        // Sum up likes and comments using aggregation
        const postStats = await SocialPost.aggregate([
            {
                $group: {
                    _id: null,
                    totalLikes: { $sum: { $size: { $ifNull: ["$likes", []] } } },
                    totalComments: { $sum: { $size: { $ifNull: ["$comments", []] } } },
                    totalViews: { $sum: { $ifNull: ["$views", 0] } }
                }
            }
        ]);

        const activeConversations = await SocialConversation.countDocuments();

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalPosts,
                totalLikes: postStats.length > 0 ? postStats[0].totalLikes : 0,
                totalComments: postStats.length > 0 ? postStats[0].totalComments : 0,
                totalViews: postStats.length > 0 ? postStats[0].totalViews : 0,
                activeConversations
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getSocialUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 20;
        const startIndex = (page - 1) * limit;

        const total = await SocialUser.countDocuments();
        const users = await SocialUser.find()
            .select('name profileImage phone email isVerified createdAt followers following')
            .sort('-createdAt')
            .skip(startIndex)
            .limit(limit);

        // Fetch post counts for these users
        const usersWithStats = await Promise.all(users.map(async (user) => {
            const postCount = await SocialPost.countDocuments({ author: user._id, isStory: false });
            const storyCount = await SocialPost.countDocuments({ author: user._id, isStory: true });
            return {
                ...user.toObject(),
                postCount,
                storyCount,
                followerCount: user.followers ? user.followers.length : 0,
                followingCount: user.following ? user.following.length : 0
            };
        }));

        res.status(200).json({
            success: true,
            count: usersWithStats.length,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            data: usersWithStats
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.deleteSocialUser = async (req, res) => {
    try {
        const user = await SocialUser.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, error: 'Social user not found' });
        }

        // Optional: Delete their posts
        await SocialPost.deleteMany({ author: req.params.id });

        // Delete the user
        await SocialUser.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: 'User and their posts deleted successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.autoLoginUser = async (req, res) => {
    try {
        const user = await SocialUser.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        
        // Generate a token for this user
        const jwt = require('jsonwebtoken');
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRE || '30d'
        });

        res.status(200).json({ success: true, token });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getAllSocialPosts = async (req, res) => {
    try {
        const posts = await SocialPost.find().populate('author', 'name profileImage isVerified').sort('-createdAt');
        res.status(200).json({ success: true, data: posts });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

const SocialMessage = require('../models/SocialMessage');

exports.getUserConversations = async (req, res) => {
    try {
        const userId = req.params.id;
        const conversations = await SocialConversation.find({
            participants: userId
        }).populate('participants', 'name profileImage isVerified').sort('-updatedAt');
        
        res.status(200).json({ success: true, data: conversations });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getConversationMessages = async (req, res) => {
    try {
        const conversationId = req.params.id;
        const messages = await SocialMessage.find({ conversationId })
            .populate('sender', 'name profileImage')
            .sort('createdAt');
            
        res.status(200).json({ success: true, data: messages });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.createSocialPost = async (req, res) => {
    try {
        let adminUser = await SocialUser.findOne({ name: 'Digital Book of India (Admin)' });
        if (!adminUser) {
            adminUser = await SocialUser.create({
                name: 'Digital Book of India (Admin)',
                phone: '0000000000',
                isVerified: true
            });
        }

        const { text, isStory, customDate } = req.body;
        
        let images = [];
        if (req.files) {
            images = req.files.map(file => `/uploads/${file.filename}`);
        }

        const newPost = new SocialPost({
            author: adminUser._id,
            text: text || '',
            images,
            isStory: isStory === 'true',
            createdAt: customDate || Date.now()
        });

        if (newPost.isStory) {
            const exp = new Date(newPost.createdAt);
            exp.setHours(exp.getHours() + 24);
            newPost.expiresAt = exp;
        }

        await newPost.save();
        await newPost.populate('author', 'name profileImage isVerified');

        res.status(201).json({ success: true, data: newPost });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.deleteSocialPost = async (req, res) => {
    try {
        const post = await SocialPost.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }
        await post.deleteOne();
        res.status(200).json({ success: true, message: 'Post deleted' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
