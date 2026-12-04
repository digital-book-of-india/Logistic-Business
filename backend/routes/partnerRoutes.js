const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Partner = require('../models/Partner');
const {
    sendPhoneOTP,
    verifyPhoneOTP,
    sendEmailOTP,
    registerPartner,
    loginPartner,
    forgotPassword,
    resetPassword,
    getMe,
    getAllPartners,
    getPartnerBusinesses,
    togglePartnerStatus,
    updateUpiId,
    requestWithdrawal,
    getWithdrawalHistory,
    createTicket,
    getMyTickets,
    adminGetAllWithdrawals,
    adminUpdateWithdrawalStatus,
    adminGetAllTickets,
    adminReplyTicket,
    adminGetPartnerDetails,
    adminUpdatePartnerWallet,
    adminReferralAnalytics,
    updateClientBusiness,
    getClientBusiness
} = require('../controllers/partnerController');


const { registerToken } = require('../controllers/notificationController');

const { protect, authorize } = require('../middleware/auth');

// ─── Protect middleware for Partner ──────────────────────────────────────────
const protectPartner = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return res.status(401).json({ success: false, error: 'Not authorized' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== 'partner' && decoded.role !== 'employee') return res.status(401).json({ success: false, error: 'Not a partner or employee token' });

        const partner = await Partner.findById(decoded.id);
        if (!partner) return res.status(401).json({ success: false, error: 'Partner not found' });
        if (!partner.isActive) return res.status(403).json({ success: false, error: 'Partner account deactivated' });

        req.user = partner;
        next();
    } catch (err) {
        return res.status(401).json({ success: false, error: 'Token invalid or expired' });
    }
};

// ─── Public Routes ────────────────────────────────────────────────────────────
router.post('/send-phone-otp', sendPhoneOTP);
router.post('/verify-phone-otp', verifyPhoneOTP);
router.post('/send-email-otp', sendEmailOTP);
router.post('/register', registerPartner);
router.post('/login', loginPartner);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// ─── Protected Partner Routes ─────────────────────────────────────────────────
router.get('/me', protectPartner, getMe);
router.put('/upi', protectPartner, updateUpiId);
router.post('/withdraw', protectPartner, requestWithdrawal);
router.get('/withdrawals', protectPartner, getWithdrawalHistory);
router.post('/tickets', protectPartner, createTicket);
router.get('/tickets', protectPartner, getMyTickets);
router.post('/notifications/register-token', protectPartner, registerToken);

const upload = require('../middleware/upload');
const uploadFields = upload.fields([
    { name: 'aadhaarCard', maxCount: 1 },
    { name: 'aadhaarBack', maxCount: 1 },
    { name: 'ownerIdentityProof', maxCount: 1 },
    { name: 'establishmentProof', maxCount: 1 },
    { name: 'certifications', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
    { name: 'bannerImage', maxCount: 1 },
    { name: 'gallery', maxCount: 10 },
    { name: 'catalog', maxCount: 20 },
    { name: 'serviceImages', maxCount: 10 },
    { name: 'productImages', maxCount: 10 },
    { name: 'gstProof', maxCount: 1 },
    { name: 'panProof', maxCount: 1 },
    { name: 'ownerProof', maxCount: 1 }
]);
router.get('/businesses/:id', protectPartner, getClientBusiness);
router.put('/businesses/:id', protectPartner, uploadFields, updateClientBusiness);


// ─── Admin Routes ─────────────────────────────────────────────────────────────
router.get('/admin/all', protect, authorize('admin'), getAllPartners);
router.get('/admin/referral-analytics', protect, authorize('admin'), adminReferralAnalytics);
router.get('/admin/:partnerId/businesses', protect, authorize('admin'), getPartnerBusinesses);
router.put('/admin/:partnerId/status', protect, authorize('admin'), togglePartnerStatus);

// ─── Admin Dashboard Stats ──────────────────────────────────────────────────
const { getDashboardStats } = require('../controllers/adminController');
router.get('/admin/dashboard-stats', protect, authorize('admin'), getDashboardStats);

// ─── Admin Support & Wallet Routes ───────────────────────────────────────────
router.get('/admin/withdrawals', protect, authorize('admin'), adminGetAllWithdrawals);
router.put('/admin/withdrawals/:id', protect, authorize('admin'), adminUpdateWithdrawalStatus);
router.get('/admin/tickets', protect, authorize('admin'), adminGetAllTickets);
router.put('/admin/tickets/:id/reply', protect, authorize('admin'), adminReplyTicket);
router.get('/admin/:partnerId', protect, authorize('admin'), adminGetPartnerDetails);
router.put('/admin/:partnerId/wallet', protect, authorize('admin'), adminUpdatePartnerWallet);

module.exports = router;
