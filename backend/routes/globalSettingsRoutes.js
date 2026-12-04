const express = require('express');
const {
    getGlobalSettings,
    updateGlobalSettings,
    getLiveListingCount
} = require('../controllers/globalSettingsController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

router
    .route('/')
    .get(cacheMiddleware(600), getGlobalSettings)
    .put(protect, authorize('admin'), invalidateCache('/api/global-settings*'), updateGlobalSettings);

router
    .route('/live-listing')
    .get(cacheMiddleware(60), getLiveListingCount);

module.exports = router;
