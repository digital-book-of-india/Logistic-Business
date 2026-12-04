const express = require('express');
const router = express.Router();
const { sendOTP, verifyOTP, getPhoneVerificationStats, checkPhoneVerification, checkPhoneExists } = require('../controllers/otpController');
const { protect, authorize } = require('../middleware/auth');

router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/check-phone-verification', checkPhoneVerification);
router.post('/check-phone-exists', checkPhoneExists);
router.get('/phone-verification-stats', protect, authorize('admin'), getPhoneVerificationStats);

module.exports = router;
