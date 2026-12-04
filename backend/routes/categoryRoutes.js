const express = require('express');
const {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory
} = require('../controllers/categoryController');

const router = express.Router();

// Include other resource routers
const subcategoryRouter = require('./subcategoryRoutes');

// Re-route into other resource routers
router.use('/:categoryId/subcategories', subcategoryRouter);

const { protect } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');
const Category = require('../models/Category');

// router.use(protect);
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

router
    .route('/')
    .get(cacheMiddleware(600), advancedResults(Category), getCategories)
    .post(protect, invalidateCache('/api/categories*'), createCategory);

router
    .route('/:id')
    .get(cacheMiddleware(600), getCategory)
    .put(protect, invalidateCache('/api/categories*'), updateCategory)
    .delete(protect, invalidateCache('/api/categories*'), deleteCategory);

module.exports = router;
