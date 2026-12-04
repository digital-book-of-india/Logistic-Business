const express = require('express');
const { submitEnquiry, getEnquiries, updateStatus, deleteEnquiry } = require('../controllers/franchiseEnquiryController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/').post(submitEnquiry).get(protect, authorize('admin'), getEnquiries);
router.route('/:id').patch(protect, authorize('admin'), updateStatus).delete(protect, authorize('admin'), deleteEnquiry);

module.exports = router;
