const express = require('express');
const router = express.Router();
const { verifyGST, verifyAadhaar, compareFaces } = require('../controllers/verificationController');
const rateLimiter = require('../middleware/rateLimiter.middleware');

router.post('/verify-gst', rateLimiter(5, 3600), verifyGST);
router.post('/verify-aadhaar', rateLimiter(10, 3600), verifyAadhaar);
router.post('/compare-faces', rateLimiter(15, 3600), compareFaces);

module.exports = router;
