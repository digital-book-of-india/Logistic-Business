const express = require('express');
const {
  getExistingCustomers,
  getExistingCustomer,
  createExistingCustomer,
  updateExistingCustomer,
  deleteExistingCustomer
} = require('../controllers/existingCustomers');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

router
  .route('/')
  .get(cacheMiddleware(600), getExistingCustomers)
  .post(protect, authorize('admin'), upload.single('logo'), invalidateCache('/api/existing-customers*'), createExistingCustomer);

router
  .route('/:id')
  .get(cacheMiddleware(600), getExistingCustomer)
  .put(protect, authorize('admin'), upload.single('logo'), invalidateCache('/api/existing-customers*'), updateExistingCustomer)
  .delete(protect, authorize('admin'), invalidateCache('/api/existing-customers*'), deleteExistingCustomer);

module.exports = router;
