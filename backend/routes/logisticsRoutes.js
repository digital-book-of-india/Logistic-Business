const express = require('express');
const {
    getMyLogisticsProfile,
    saveLogisticsProfile,
    getLogisticsListings,
    getLogisticsListingByBusiness
} = require('../controllers/logisticsController');
const { protect, authorize } = require('../middleware/auth');
const rateLimiter = require('../middleware/rateLimiter.middleware');

const router = express.Router();

router.get('/listings', getLogisticsListings);
router.get('/listing/:businessId', getLogisticsListingByBusiness);

router.route('/profile')
    .get(protect, authorize('business'), getMyLogisticsProfile)
    .post(protect, authorize('business'), rateLimiter(20, 60), saveLogisticsProfile);

module.exports = router;
