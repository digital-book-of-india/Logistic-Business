const express = require('express');
const { getSuggestions } = require('../controllers/suggestionController');
const { cacheMiddleware } = require('../middleware/cache.middleware');
const rateLimiter = require('../middleware/rateLimiter.middleware');

const router = express.Router();

router.get('/', rateLimiter(100, 60), cacheMiddleware(600), getSuggestions);

module.exports = router;
