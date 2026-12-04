const express = require('express');
const {
  getTestimonials,
  getTestimonial,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial
} = require('../controllers/testimonialController');

const router = express.Router();

const { protect, authorize, optionalProtect } = require('../middleware/auth');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

router
  .route('/')
  .get(cacheMiddleware(300), getTestimonials)
  // POST requires login (any role: business, user, etc.)
  .post(protect, invalidateCache('/api/testimonials*'), createTestimonial);

router
  .route('/:id')
  .get(cacheMiddleware(300), getTestimonial)
  .put(protect, authorize('admin'), invalidateCache('/api/testimonials*'), updateTestimonial)
  .delete(protect, authorize('admin'), invalidateCache('/api/testimonials*'), deleteTestimonial);

module.exports = router;
