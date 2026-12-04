const express = require('express');
const router = express.Router();
const { getLiveNews } = require('../controllers/newsController');
const { cacheMiddleware } = require('../middleware/cache.middleware');

router.get('/', cacheMiddleware(300), getLiveNews);

module.exports = router;
