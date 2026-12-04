const express = require('express');
const router = express.Router();
const socialAdminController = require('../controllers/socialAdminController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload'); // Admin auth

router.get('/analytics', protect, socialAdminController.getAnalytics);
router.get('/users', protect, socialAdminController.getSocialUsers);
router.delete('/users/:id', protect, socialAdminController.deleteSocialUser);
router.post('/users/:id/auto-login', protect, socialAdminController.autoLoginUser);

// Social Messages 2.0 Admin routes
router.get('/users/:id/conversations', protect, socialAdminController.getUserConversations);
router.get('/conversations/:id/messages', protect, socialAdminController.getConversationMessages);

// Social Posts 2.0 Admin routes
router.get('/posts', protect, socialAdminController.getAllSocialPosts);
router.post('/posts', protect, upload.array('images', 10), socialAdminController.createSocialPost);
router.delete('/posts/:id', protect, socialAdminController.deleteSocialPost);

module.exports = router;
