const express = require('express');
const {
    registerBusiness,
    loginBusiness,
    getMe,
    sendOTP,
    verifyOTP,
    validateRegistration,
    authorizeDigiLocker,
    handleDigiLockerCallback,
    getAllBusinesses,
    getBusinessById,
    updateBusinessStatus,
    updateBusinessDetails,
    completeKyc,
    searchBusinesses,
    generate2FA,
    verifyAndEnable2FA,
    disable2FA,
    verify2FALogin,
    getNearbyBusinesses,
    getAllTransactions,
    forgotPassword,
    resetPassword,
    getSearchSuggestions,
    logoutBusiness,
    updateBusinessByAdmin,
    checkExists,
    sendDigitalCard,
    faceMatch,
    regenerateCertificate,
    verifyCertificate,
    viewCertificate,
    whatsappVerificationSuccess
} = require('../controllers/businessController');
const {
    initiateQrSession,
    submitClientData,
    fetchClientData,
    completeQrSession
} = require('../controllers/qrRegistrationController');
const {
    submitClaim,
    getClaims,
    updateClaimStatus
} = require('../controllers/claimController');
const { createRegistrationOrder } = require('../controllers/paymentController');

const router = express.Router();

const { protect, authorize, optionalProtect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');
const rateLimiter = require('../middleware/rateLimiter.middleware');



const uploadFields = upload.fields([
    { name: 'aadhaarCard', maxCount: 1 },
    { name: 'ownerIdentityProof', maxCount: 1 },
    { name: 'establishmentProof', maxCount: 1 },
    { name: 'certifications', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
    { name: 'bannerImage', maxCount: 1 },
    { name: 'gallery', maxCount: 10 },
    { name: 'catalog', maxCount: 20 },
    { name: 'serviceImages', maxCount: 10 },
    { name: 'productImages', maxCount: 10 },
    { name: 'aadhaarBack', maxCount: 1 },
    { name: 'gstProof', maxCount: 1 },
    { name: 'panProof', maxCount: 1 },
    { name: 'ownerProof', maxCount: 1 },
    { name: 'msmeCertificate', maxCount: 1 },
    { name: 'panCard', maxCount: 1 },
    { name: 'electricityBill', maxCount: 1 },
    { name: 'ownerPhoto', maxCount: 1 },
    { name: 'ownerPhotoLeft', maxCount: 1 },
    { name: 'ownerPhotoRight', maxCount: 1 },
    { name: 'visitingCard', maxCount: 1 }
]);

router.post('/register', uploadFields, registerBusiness);
router.post('/send-digital-card', sendDigitalCard);
router.post('/face-match', faceMatch);
router.post('/validate-registration', uploadFields, validateRegistration);
router.post('/create-payment-order', createRegistrationOrder);
router.post('/login', rateLimiter(10, 60), loginBusiness);
router.post('/send-otp', rateLimiter(5, 60), sendOTP);
router.post('/verify-otp', rateLimiter(10, 60), verifyOTP);
router.get('/digilocker/authorize', rateLimiter(5, 3600), authorizeDigiLocker);
router.post('/digilocker/callback', rateLimiter(5, 3600), handleDigiLockerCallback);
router.post('/check-exists', checkExists);
router.get('/search', optionalProtect, cacheMiddleware(60), searchBusinesses);
router.get('/category-showcase', cacheMiddleware(300), require('../controllers/categoryShowcaseController').getCategoryShowcase);
router.get('/suggestions',rateLimiter(100, 60), cacheMiddleware(600), getSearchSuggestions);
router.get('/nearby', getNearbyBusinesses);
router.get('/public/:id', optionalProtect, cacheMiddleware(300), getBusinessById); // Reusing getBusinessById since we can just use the same logic
router.get('/verify-certificate/:certificateId', verifyCertificate);
router.get('/:id/certificate', rateLimiter(30, 60), viewCertificate);
router.post('/whatsapp-verification-success', whatsappVerificationSuccess);
router.post('/claim/:id', uploadFields, submitClaim);
router.get('/me', protect, getMe);

// Enquiries (public form -> business inbox)
const { createBusinessEnquiry, getMyEnquiries, markEnquiryRead } = require('../controllers/businessEnquiryController');
router.post('/public/:id/enquiry', protect, rateLimiter(5, 60), createBusinessEnquiry);

// Public reviews
const { getBusinessReviews, createBusinessReview, getBusinessRatings } = require('../controllers/businessReviewController');
router.post('/public/ratings', rateLimiter(60, 60), getBusinessRatings);
router.get('/public/:id/reviews', getBusinessReviews);
router.post('/public/:id/reviews', protect, rateLimiter(5, 60), createBusinessReview);
router.get('/me/enquiries', protect, authorize('business'), getMyEnquiries);
router.put('/me/enquiries/:enquiryId/read', protect, authorize('business'), markEnquiryRead);

// Business Routes
router.put('/update-details', protect, authorize('business'), uploadFields, updateBusinessDetails);
router.post('/complete-kyc', protect, authorize('business'), uploadFields, completeKyc);


router.get('/', protect, authorize('admin'), getAllBusinesses);
router.get('/transactions', protect, authorize('admin'), getAllTransactions);
router.get('/claims/all', protect, authorize('admin'), getClaims);
router.put('/claims/:id', protect, authorize('admin'), updateClaimStatus);

router.get('/:id', protect, authorize('admin'), getBusinessById);
router.put('/:id', protect, authorize('admin'), uploadFields, updateBusinessByAdmin);
router.put('/:id/status', protect, authorize('admin'), updateBusinessStatus);
router.post('/:id/regenerate-certificate', protect, authorize('admin'), regenerateCertificate);

// 2FA Routes
router.post('/2fa/generate', protect, authorize('business'), generate2FA);
router.post('/2fa/verify-enable', protect, authorize('business'), verifyAndEnable2FA);
router.post('/2fa/disable', protect, authorize('business'), disable2FA);
router.post('/2fa/verify-login', verify2FALogin);

// Password Reset Routes
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// QR Registration Routes
router.post('/qr/initiate', protect, authorize('partner', 'admin'), initiateQrSession);
router.post('/qr/submit/:sessionId', uploadFields, submitClientData);
router.post('/qr/fetch', protect, authorize('partner', 'admin'), fetchClientData);
router.post('/qr/complete/:sessionId', protect, authorize('partner', 'admin'), completeQrSession);

router.get('/logout', logoutBusiness);

module.exports = router;
