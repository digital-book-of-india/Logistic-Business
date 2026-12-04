const express = require('express');
const {
    submitApplication,
    joinWaitlist,
    getApplications,
    getWaitlist
} = require('../controllers/businessSuitesController');

const router = express.Router();

const { protect, authorize, optionalProtect } = require('../middleware/auth');

router.post('/apply', optionalProtect, submitApplication);
router.post('/waitlist', optionalProtect, joinWaitlist);

// Admin only routes
router.get('/applications', protect, authorize('admin'), getApplications);
router.get('/waitlist-entries', protect, authorize('admin'), getWaitlist);

module.exports = router;
