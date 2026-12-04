const express = require('express');
const {
  submitEnquiry,
  getEnquiries,
  deleteEnquiry
} = require('../controllers/eventEnquiryController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router
  .route('/')
  .post(submitEnquiry)
  .get(protect, authorize('admin'), getEnquiries);

router
  .route('/:id')
  .delete(protect, authorize('admin'), deleteEnquiry);

module.exports = router;
