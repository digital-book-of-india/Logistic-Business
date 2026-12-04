const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { sendMessage, getChatHistory, getConversations, getUnreadCount, getAdminUnreadCount } = require('../controllers/chatController');

router.post('/send', protect, sendMessage);
router.get('/history/:userId', protect, getChatHistory);
router.get('/conversations', protect, getConversations);
router.get('/unread', protect, getUnreadCount);
router.get('/admin/unread', protect, getAdminUnreadCount);

module.exports = router;
