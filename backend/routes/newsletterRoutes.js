const express = require('express');
const router = express.Router();
const { subscribe, getAllSubscriptions, deleteSubscription } = require('../controllers/newsletterController');
const { protect, authorize } = require('../middleware/auth');

router.post('/subscribe', protect, subscribe);
router.get('/all', protect, authorize('admin'), getAllSubscriptions);
router.delete('/:id', protect, authorize('admin'), deleteSubscription);

module.exports = router;
