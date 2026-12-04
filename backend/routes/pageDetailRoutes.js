const express = require('express');
const {
    getPageDetails,
    getPageDetail,
    createPageDetail,
    updatePageDetail,
    deletePageDetail
} = require('../controllers/pageDetailController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

router
    .route('/')
    .get(cacheMiddleware(600), getPageDetails)
    .post(protect, authorize('admin'), upload.single('image'), invalidateCache('/api/page-details*'), createPageDetail);

router
    .route('/:id')
    .get(cacheMiddleware(600), getPageDetail)
    .put(protect, authorize('admin'), upload.single('image'), invalidateCache('/api/page-details*'), updatePageDetail)
    .delete(protect, authorize('admin'), invalidateCache('/api/page-details*'), deletePageDetail);

module.exports = router;
