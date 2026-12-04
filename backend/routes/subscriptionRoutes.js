const express = require('express');
const { createSubscription, verifySubscription } = require('../controllers/subscriptionController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/create', protect, authorize('business'), createSubscription);
router.post('/verify', protect, authorize('business'), verifySubscription);

module.exports = router;
