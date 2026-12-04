const SocialPost = require('../models/SocialPost');
const SocialUser = require('../models/SocialUser');

exports.createPost = async (req, res) => {
    try {
        const { text, isStory, location, poll } = req.body;
        let images = req.body.images || [];

        if (req.files && req.files.length > 0) {
            images = images.concat(req.files.map(f => `/uploads/${f.filename}`));
        }

        let parsedPoll = undefined;
        if (poll) {
            try {
                parsedPoll = typeof poll === 'string' ? JSON.parse(poll) : poll;
            } catch (e) {
                console.error("Failed to parse poll data:", e);
            }
        }

        const postData = {
            author: req.user.id,
            text: text || '',
            images,
            isStory: isStory === 'true' || isStory === true,
            location: location || '',
            poll: parsedPoll
        };

        if (postData.isStory) {
            postData.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        }

        console.log('Creating post:', JSON.stringify({ ...postData, images: postData.images.length + ' images' }));
        const post = await SocialPost.create(postData);
        console.log('Post created:', post._id, 'isStory:', post.isStory);
        res.status(201).json({ success: true, data: post });
    } catch (err) {
        console.error('Create post error:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getFeed = async (req, res) => {
    try {
        let posts = [];
        
        // Try to authenticate if header is present
        const authHeader = req.headers.authorization;
        let userId = null;
        
        if (authHeader && authHeader.startsWith('Bearer')) {
            const token = authHeader.split(' ')[1];
            try {
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                userId = decoded.id;
            } catch (e) {
                // Token invalid or expired, ignore
            }
        }
        
        let hiddenPosts = [];
        if (userId) {
            const currentUser = await SocialUser.findById(userId);
            if (currentUser) {
                hiddenPosts = currentUser.hiddenPosts || [];
                posts = await SocialPost.find({
                    author: { $in: [...currentUser.following, currentUser._id] },
                    _id: { $nin: hiddenPosts },
                    isStory: false
                }).sort('-createdAt').populate('author', 'name profileImage').populate('comments.user', 'name profileImage');
            }
        }

        if (posts.length === 0) {
            const query = { isStory: false };
            if (hiddenPosts.length > 0) {
                query._id = { $nin: hiddenPosts };
            }
            posts = await SocialPost.find(query).sort('-createdAt').limit(20)
                .populate('author', 'name profileImage').populate('comments.user', 'name profileImage');
        }

        res.status(200).json({ success: true, count: posts.length, data: posts });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getStories = async (req, res) => {
    try {
        const now = new Date();
        const stories = await SocialPost.find({ 
            isStory: true,
            expiresAt: { $gt: now }
        })
        .populate('author', 'name profileImage')
        .sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: stories });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.likePost = async (req, res) => {
    try {
        const post = await SocialPost.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, error: 'Post not found' });

        const isLiked = post.likes.some(id => id.toString() === req.user.id.toString());
        if (isLiked) {
            post.likes = post.likes.filter(id => id.toString() !== req.user.id.toString());
        } else {
            post.likes.push(req.user.id);
        }

        await post.save();
        res.status(200).json({ success: true, data: post });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.addComment = async (req, res) => {
    try {
        const post = await SocialPost.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        post.comments.push({
            user: req.user.id,
            text: req.body.text
        });

        await post.save();
        const updatedPost = await SocialPost.findById(req.params.id).populate('comments.user', 'name avatar profileImage');

        res.status(200).json({ success: true, data: updatedPost });
    } catch (err) {
        console.error('Comment error:', err);
        res.status(500).json({ success: false, error: 'Failed to add comment' });
    }
};

exports.votePoll = async (req, res) => {
    try {
        const { optionIndex } = req.body;
        const post = await SocialPost.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }
        
        if (!post.poll || !post.poll.options) {
            return res.status(400).json({ success: false, error: 'This post does not have a poll' });
        }

        if (optionIndex < 0 || optionIndex >= post.poll.options.length) {
            return res.status(400).json({ success: false, error: 'Invalid option index' });
        }

        // Check if user already voted, if so, remove old vote
        post.poll.options.forEach(option => {
            const voteIndex = option.votes.indexOf(req.user.id);
            if (voteIndex > -1) {
                option.votes.splice(voteIndex, 1);
            }
        });

        // Add new vote
        post.poll.options[optionIndex].votes.push(req.user.id);
        
        await post.save();
        
        const updatedPost = await SocialPost.findById(req.params.id)
            .populate('author', 'name avatar profileImage')
            .populate('comments.user', 'name avatar profileImage');
            
        res.status(200).json({ success: true, data: updatedPost });
    } catch (err) {
        console.error('Vote poll error:', err);
        res.status(500).json({ success: false, error: 'Failed to vote on poll' });
    }
};

exports.getUserPosts = async (req, res) => {
    try {
        const posts = await SocialPost.find({ 
            author: req.params.id,
            isStory: false
        })
        .sort('-createdAt')
        .populate('author', 'name profileImage')
        .populate('comments.user', 'name profileImage');

        res.status(200).json({ success: true, count: posts.length, data: posts });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getAllPosts = async (req, res) => {
    try {
        const posts = await SocialPost.find({ isStory: false })
            .sort('-createdAt')
            .populate('author', 'name profileImage')
            .populate('comments.user', 'name profileImage');

        res.status(200).json({ success: true, count: posts.length, data: posts });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.incrementViews = async (req, res) => {
    try {
        const post = await SocialPost.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { new: true }
        );
        if (!post) return res.status(404).json({ success: false, error: 'Post not found' });
        res.status(200).json({ success: true, data: post.views });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getPostById = async (req, res) => {
    try {
        const post = await SocialPost.findById(req.params.id)
            .populate('author', 'name profileImage')
            .populate('comments.user', 'name profileImage');
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }
        res.status(200).json({ success: true, data: post });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const post = await SocialPost.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, error: 'Post not found' });
        // Only the author can delete
        if (post.author.toString() !== req.user.id) {
            return res.status(403).json({ success: false, error: 'Not authorized to delete this post' });
        }
        await post.deleteOne();
        res.status(200).json({ success: true, message: 'Post deleted' });
    } catch (err) {
        console.error('Delete post error:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.savePost = async (req, res) => {
    try {
        const user = await SocialUser.findById(req.user.id);
        const postId = req.params.id;
        
        const isSaved = user.savedPosts.some(id => id.toString() === postId.toString());
        if (isSaved) {
            user.savedPosts = user.savedPosts.filter(id => id.toString() !== postId);
        } else {
            user.savedPosts.push(postId);
        }
        
        await user.save();
        res.status(200).json({ success: true, saved: !isSaved, data: user.savedPosts });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.hidePost = async (req, res) => {
    try {
        const user = await SocialUser.findById(req.user.id);
        const postId = req.params.id;
        
        if (!user.hiddenPosts.includes(postId)) {
            user.hiddenPosts.push(postId);
            await user.save();
        }
        
        res.status(200).json({ success: true, message: 'Post hidden' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.reportPost = async (req, res) => {
    try {
        const post = await SocialPost.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, error: 'Post not found' });
        
        post.reports.push({
            user: req.user.id,
            reason: req.body.reason || 'No reason provided'
        });
        
        await post.save();
        res.status(200).json({ success: true, message: 'Post reported' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getSavedPosts = async (req, res) => {
    try {
        const user = await SocialUser.findById(req.user.id).populate({
            path: 'savedPosts',
            populate: [
                { path: 'author', select: 'name profileImage avatar' },
                { path: 'comments.user', select: 'name profileImage avatar' }
            ]
        });
        
        // Reverse to show newest saves first
        const posts = user.savedPosts.reverse();
        res.status(200).json({ success: true, count: posts.length, data: posts });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
