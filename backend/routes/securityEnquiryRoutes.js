const express = require('express');
const { submitEnquiry, getEnquiries, getCounts, updateStatus, deleteEnquiry } = require('../controllers/securityEnquiryController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/').post(submitEnquiry).get(protect, authorize('admin'), getEnquiries);
// must come before '/:id'
router.get('/counts', protect, authorize('admin'), getCounts);
router.route('/:id').patch(protect, authorize('admin'), updateStatus).delete(protect, authorize('admin'), deleteEnquiry);

module.exports = router;
