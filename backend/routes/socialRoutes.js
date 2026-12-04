const express = require('express');
const {
    getPosts,
    getPostById,
    getStories,
    createPost,
    toggleLike,
    addComment,
    replyComment,
    incrementViews,
    deletePost,
    updatePost,
    getConversation,
    sendMessage,
    getAllConversations
} = require('../controllers/socialController');

const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

// Posts
router.route('/posts')
    .get(getPosts)
    .post(protect, upload.array('images', 10), createPost);

router.get('/posts/:id', getPostById);

router.get('/stories', getStories);
router.delete('/posts/:id', protect, deletePost);
router.put('/posts/:id', protect, upload.array('images', 10), updatePost);

router.post('/posts/:id/like', protect, toggleLike);
router.post('/posts/:id/comment', protect, addComment);
router.post('/posts/:id/comments/:commentId/reply', protect, replyComment);
router.put('/posts/:id/views', incrementViews);

// DMs
router.get('/dm', protect, getAllConversations);
router.get('/dm/:targetUserId', protect, getConversation);
router.post('/dm/:conversationId', protect, sendMessage);

// --- Social 2.0 Routes ---
const socialUserController = require('../controllers/socialUserController');
const socialPostController = require('../controllers/socialPostController');
const socialMessageController = require('../controllers/socialMessageController');
const socialAuthController = require('../controllers/socialAuthController');
const { protectSocial } = require('../middleware/socialAuth');

// Auth
router.post('/auth/register', socialAuthController.register);
router.post('/auth/verify', socialAuthController.verify);
router.post('/auth/login', socialAuthController.login);

// Sequential Auth
router.post('/auth/send-otp', socialAuthController.sendEmailOtp);
router.post('/auth/verify-otp', socialAuthController.verifyEmailOtp);
router.post('/otp/send-otp', socialAuthController.sendPhoneOtp);
router.post('/otp/verify-otp', socialAuthController.verifyPhoneOtp);
router.post('/auth/register-user', socialAuthController.registerUser);
router.get('/auth/me', protectSocial, socialAuthController.getMe);

// User Profile & Follow
router.get('/v2/users/search', socialUserController.searchUsers);
router.get('/v2/user/:id', socialUserController.getProfile);
router.put('/v2/user', protectSocial, upload.fields([{ name: 'profileImage', maxCount: 1 }, { name: 'bannerImage', maxCount: 1 }]), socialUserController.updateProfile);
router.delete('/v2/user', protectSocial, socialUserController.deleteAccount);
router.post('/v2/user/:id/follow', protectSocial, socialUserController.followUser);
router.post('/v2/user/:id/unfollow', protectSocial, socialUserController.unfollowUser);
router.get('/v2/user/:id/posts', socialPostController.getUserPosts);

// Posts (v2)
router.post('/v2/posts', protectSocial, upload.array('images', 10), socialPostController.createPost);
router.get('/v2/posts/all', socialPostController.getAllPosts);
router.get('/v2/posts/:id', socialPostController.getPostById);
router.get('/v2/feed', socialPostController.getFeed);
router.get('/v2/stories', socialPostController.getStories);
router.post('/v2/posts/:id/like', protectSocial, socialPostController.likePost);
router.post('/v2/posts/:id/save', protectSocial, socialPostController.savePost);
router.post('/v2/posts/:id/hide', protectSocial, socialPostController.hidePost);
router.post('/v2/posts/:id/report', protectSocial, socialPostController.reportPost);
router.post('/v2/posts/:id/comment', protectSocial, socialPostController.addComment);
router.post('/v2/posts/:id/poll/vote', protectSocial, socialPostController.votePoll);
router.put('/v2/posts/:id/views', socialPostController.incrementViews);
router.delete('/v2/posts/:id', protectSocial, socialPostController.deletePost);
router.get('/v2/saved-posts', protectSocial, socialPostController.getSavedPosts);

// Messages (v2)
router.get('/v2/conversations', protectSocial, socialMessageController.getConversations);
router.get('/v2/conversations/:id/messages', protectSocial, socialMessageController.getMessages);
router.post('/v2/conversations/send', protectSocial, socialMessageController.sendMessage);

module.exports = router;
