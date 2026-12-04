const express = require('express');
const { recordVisit, getAnalyticsSummary, getAnalyticsStats, getRecentVisitors, getHourlyData } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');
const rateLimiter = require('../middleware/rateLimiter.middleware');

const router = express.Router();

// Public + unauthenticated, so it's the easiest route on the site to flood
// (pageview + 30s heartbeat per real visitor is well under this; a burst far
// above it is a bot/script, not a visitor).
router.post('/record-visit', rateLimiter(120, 60), recordVisit);
router.get('/summary', protect, authorize('admin'), getAnalyticsSummary);


router.get('/stats', protect, authorize('admin'), getAnalyticsStats);
router.get('/recent-visitors', protect, authorize('admin'), getRecentVisitors);
router.get('/hourly', protect, authorize('admin'), getHourlyData);

module.exports = router;
