const express = require('express');
const {
    getMainCategories,
    getMainCategory,
    createMainCategory,
    updateMainCategory,
    deleteMainCategory
} = require('../controllers/mainCategoryController');

const router = express.Router();

const { protect } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');
const MainCategory = require('../models/MainCategory');
const upload = require('../middleware/upload');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

router
    .route('/')
    .get(cacheMiddleware(600), advancedResults(MainCategory), getMainCategories)
    .post(protect, upload.single('image'), invalidateCache('/api/main-categories*'), createMainCategory);

router
    .route('/:id')
    .get(cacheMiddleware(600), getMainCategory)
    .put(protect, upload.single('image'), invalidateCache('/api/main-categories*'), updateMainCategory)
    .delete(protect, invalidateCache('/api/main-categories*'), deleteMainCategory);

module.exports = router;
