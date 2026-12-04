const express = require('express');
const {
    getUpcomingCategories,
    getUpcomingCategory,
    createUpcomingCategory,
    updateUpcomingCategory,
    deleteUpcomingCategory
} = require('../controllers/upcomingCategoryController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

router
    .route('/')
    .get(cacheMiddleware(300), getUpcomingCategories)
    .post(protect, authorize('admin'), upload.single('image'), invalidateCache('/api/upcoming-categories*'), createUpcomingCategory);

router
    .route('/:id')
    .get(cacheMiddleware(300), getUpcomingCategory)
    .put(protect, authorize('admin'), upload.single('image'), invalidateCache('/api/upcoming-categories*'), updateUpcomingCategory)
    .delete(protect, authorize('admin'), invalidateCache('/api/upcoming-categories*'), deleteUpcomingCategory);

module.exports = router;
