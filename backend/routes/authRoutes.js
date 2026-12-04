const express = require('express');
const {
    register,
    login,
    getMe,
    registerUser,
    loginUser,
    sendUserOTP,
    verifyUserOTP,
    // googleLogin,
    completeProfile,
    updateMe,
    generate2FA,
    verifyAndEnable2FA,
    disable2FA,
    verify2FALogin,
    getAllUsers,
    updateUserStatus,
    forgotPassword,
    resetPassword,
    logout,
    syncMarketplaceSession
} = require('../controllers/authController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');
const rateLimiter = require('../middleware/rateLimiter.middleware');

// Admin Routes (IP-based limit for public access)
router.post('/register', rateLimiter(10, 3600), register);
router.post('/login', rateLimiter(10, 3600), login);

// User Routes (IP-based limit for public access)
router.post('/register-user', rateLimiter(10, 3600), registerUser);
router.post('/login-user', rateLimiter(10, 3600), loginUser);
router.post('/send-otp', rateLimiter(5, 3600), sendUserOTP);
router.post('/verify-otp', rateLimiter(10, 3600), verifyUserOTP);
// router.post('/google-login', googleLogin);
router.post('/forgot-password', rateLimiter(5, 3600), forgotPassword);
router.post('/reset-password', rateLimiter(10, 3600), resetPassword);

// Marketplace Session Sync (called by a client that just got a token from
// the Marketplace backend, mirroring Marketplace's own /auth/session/sync)
router.post('/session/sync-marketplace', rateLimiter(20, 3600), syncMarketplaceSession);
router.get('/logout', protect, logout);
router.put('/complete-profile', protect, rateLimiter(100, 60, { useUserIdForAuth: true }), completeProfile);
router.put('/update-me', protect, rateLimiter(100, 60, { useUserIdForAuth: true }), authorize('user'), updateMe);

// User 2FA Routes (user-based limiting - 100 req per user per 60s)
router.post('/2fa/generate', protect, rateLimiter(100, 60, { useUserIdForAuth: true }), generate2FA);
router.post('/2fa/verify-enable', protect, rateLimiter(100, 60, { useUserIdForAuth: true }), verifyAndEnable2FA);
router.post('/2fa/disable', protect, rateLimiter(100, 60, { useUserIdForAuth: true }), disable2FA);
router.post('/2fa/verify-login', rateLimiter(10, 3600), verify2FALogin);

// Profile fetch endpoint - HIGH limit per user (1000 req per user per 60s)
router.get('/me', protect, rateLimiter(1000, 60, { useUserIdForAuth: true }), getMe);
router.get('/users', protect, rateLimiter(100, 60, { useUserIdForAuth: true }), authorize('admin'), getAllUsers);
router.put('/users/:id/status', protect, rateLimiter(100, 60, { useUserIdForAuth: true }), authorize('admin'), updateUserStatus);

module.exports = router;
