const Post = require('../models/Post');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

// @desc    Get all active posts (excluding stories, or include based on isStory flag)
// @route   GET /api/social/posts
// @access  Public (or Private depending on needs)
exports.getPosts = async (req, res) => {
    try {
        let query = { isStory: { $ne: true } };
        
        // If all=true is passed, fetch both posts and stories
        if (req.query.all === 'true') {
            query = {};
        }

        const posts = await Post.find(query)
            .populate('author', 'name avatar')
            .populate('comments.user comments.replies.user', 'name avatar')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: posts });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get a single post by ID
// @route   GET /api/social/posts/:id
// @access  Public
exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'name avatar')
            .populate('comments.user comments.replies.user', 'name avatar');
            
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        res.status(200).json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get active stories
// @route   GET /api/social/stories
// @access  Public
exports.getStories = async (req, res) => {
    try {
        const now = new Date();
        const stories = await Post.find({ 
            isStory: true,
            expiresAt: { $gt: now }
        })
        .populate('author', 'name avatar')
        .sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: stories });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Create a Post or Story (Admin primarily)
// @route   POST /api/social/posts
// @access  Private (Admin)
exports.createPost = async (req, res) => {
    try {
        const { text, tags, isStory, customDate, authorId } = req.body;
        
        let images = [];
        if (req.body.images) {
            if (typeof req.body.images === 'string') {
                images = req.body.images.split(',').map(u => u.trim()).filter(u => u);
            } else if (Array.isArray(req.body.images)) {
                images = req.body.images;
            }
        }

        if (req.files && req.files.length > 0) {
            const uploadedImages = req.files.map(file => {
                return `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;
            });
            images = [...images, ...uploadedImages];
        }

        const postData = {
            author: authorId || req.user._id, // Fallback to current user if authorId not provided
            isAdmin: req.computedRole === 'admin',
            text,
            images,
            tags: tags ? (typeof tags === 'string' ? tags.split(',') : tags) : []
        };

        if (customDate) {
            postData.createdAt = new Date(customDate);
        }

        let createdPosts = [];
        if (isStory === 'both') {
            const story = await Post.create({ ...postData, isStory: true });
            const feedPost = await Post.create({ ...postData, isStory: false });
            createdPosts = [feedPost, story];
        } else {
            const post = await Post.create({ ...postData, isStory: isStory === 'true' || isStory === true });
            createdPosts = [post];
        }

        res.status(201).json({ success: true, data: createdPosts[0] });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// @desc    Toggle like on a post
// @route   POST /api/social/posts/:id/like
// @access  Private
exports.toggleLike = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        const userId = req.user._id;
        const isLiked = post.likes.some(id => id.toString() === userId.toString());

        if (isLiked) {
            post.likes = post.likes.filter(id => id.toString() !== userId.toString());
        } else {
            post.likes.push(userId);
        }

        await post.save();

        res.status(200).json({ success: true, data: post.likes });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Add comment to a post
// @route   POST /api/social/posts/:id/comment
// @access  Private
exports.addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        const comment = {
            user: req.user._id,
            isAdmin: req.computedRole === 'admin',
            text
        };

        post.comments.push(comment);
        await post.save();

        // Populate newly added comment user
        await post.populate('comments.user', 'name avatar');

        res.status(200).json({ success: true, data: post.comments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Reply to a comment
// @route   POST /api/social/posts/:id/comments/:commentId/reply
// @access  Private
exports.replyComment = async (req, res) => {
    try {
        const { text } = req.body;
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        const comment = post.comments.id(req.params.commentId);
        if (!comment) {
            return res.status(404).json({ success: false, error: 'Comment not found' });
        }

        const reply = {
            user: req.user._id,
            isAdmin: req.computedRole === 'admin',
            text
        };

        comment.replies.push(reply);
        await post.save();

        await post.populate('comments.user comments.replies.user', 'name avatar');

        res.status(200).json({ success: true, data: post.comments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Increment view count
// @route   PUT /api/social/posts/:id/views
// @access  Public
exports.incrementViews = async (req, res) => {
    try {
        const post = await Post.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { new: true }
        );

        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        res.status(200).json({ success: true, data: post.views });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update a post
// @route   PUT /api/social/posts/:id
// @access  Private (Admin or Author)
exports.updatePost = async (req, res) => {
    try {
        const { text, tags } = req.body;
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        // Handle image upload and exact ordering
        let existingImages = [];
        if (req.body.existingImages) {
            existingImages = typeof req.body.existingImages === 'string' 
                ? req.body.existingImages.split(',') 
                : req.body.existingImages;
        } else if (req.body.existingImages === '') {
            existingImages = [];
        }

        let newImages = [];
        if (req.files && req.files.length > 0) {
            newImages = req.files.map(file => `/uploads/${file.filename}`);
        }

        let finalImages = post.images;

        if (req.body.imageOrder) {
            try {
                const order = JSON.parse(req.body.imageOrder);
                finalImages = order.map(item => {
                    if (item.startsWith('existing:')) return item.replace('existing:', '');
                    if (item.startsWith('new:')) {
                        const index = parseInt(item.replace('new:', ''));
                        return newImages[index];
                    }
                    return null;
                }).filter(Boolean);
            } catch (e) {
                finalImages = [...existingImages, ...newImages];
            }
        } else if (req.body.existingImages !== undefined || newImages.length > 0) {
            finalImages = [...existingImages, ...newImages];
        }

        post.text = text || post.text;
        post.images = finalImages;
        if (tags) {
            post.tags = typeof tags === 'string' ? tags.split(',') : tags;
        }

        if (req.body.customDate) {
            post.createdAt = new Date(req.body.customDate);
        }

        await post.save();
        res.status(200).json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Delete a post
// @route   DELETE /api/social/posts/:id
// @access  Private
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        await post.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// ======================== DM CONTROLLERS ========================

// @desc    Get all conversations for current user
// @route   GET /api/social/dm
// @access  Private
exports.getAllConversations = async (req, res) => {
    try {
        const userId = req.user._id;
        const conversations = await Conversation.find({ participants: userId })
            .populate('participants', 'name avatar')
            .populate('lastMessage')
            .sort({ updatedAt: -1 });
            
        res.status(200).json({ success: true, data: conversations });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get or create conversation between current user and target user
// @route   GET /api/social/dm/:targetUserId
// @access  Private
exports.getConversation = async (req, res) => {
    try {
        const { targetUserId } = req.params;
        const userId = req.user._id;

        let conversation = await Conversation.findOne({
            participants: { $all: [userId, targetUserId] }
        }).populate('participants', 'name avatar');

        if (!conversation) {
            conversation = await Conversation.create({
                participants: [userId, targetUserId]
            });
            await conversation.populate('participants', 'name avatar');
        }

        const messages = await Message.find({ conversationId: conversation._id })
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            data: { conversation, messages }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Send a message
// @route   POST /api/social/dm/:conversationId
// @access  Private
exports.sendMessage = async (req, res) => {
    try {
        const { text } = req.body;
        const { conversationId } = req.params;

        const message = await Message.create({
            conversationId,
            sender: req.user._id,
            text
        });

        await Conversation.findByIdAndUpdate(conversationId, {
            lastMessage: message._id,
            updatedAt: Date.now()
        });

        res.status(201).json({ success: true, data: message });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
