const express = require('express');
const {
    getFeatures,
    getFeature,
    createFeature,
    updateFeature,
    deleteFeature
} = require('../controllers/featureController');

const router = express.Router({ mergeParams: true });

const { protect } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');
const Feature = require('../models/Feature');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

// Public routes
router
    .route('/')
    .get(cacheMiddleware(300), advancedResults(Feature, { path: 'category', select: 'name description icon' }), getFeatures);

router
    .route('/:id')
    .get(cacheMiddleware(300), getFeature);

// Protected routes
router.use(protect);

router
    .route('/')
    .post(invalidateCache('/api/features*'), createFeature);

router
    .route('/:id')
    .put(invalidateCache('/api/features*'), updateFeature)
    .delete(invalidateCache('/api/features*'), deleteFeature);

module.exports = router;
