const express = require('express');
const {
    getSolutions,
    getSolution,
    createSolution,
    updateSolution,
    deleteSolution
} = require('../controllers/solutionController');

const router = express.Router({ mergeParams: true });

const { protect } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');
const Solution = require('../models/Solution');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

// Public routes
router
    .route('/')
    .get(cacheMiddleware(300), advancedResults(Solution, { path: 'category', select: 'name description icon' }), getSolutions);

router
    .route('/:id')
    .get(cacheMiddleware(300), getSolution);

// Protected routes
router.use(protect);

router
    .route('/')
    .post(invalidateCache('/api/solutions*'), createSolution);

router
    .route('/:id')
    .put(invalidateCache('/api/solutions*'), updateSolution)
    .delete(invalidateCache('/api/solutions*'), deleteSolution);

module.exports = router;
