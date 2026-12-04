const express = require('express');
const { getPricing, updatePricing } = require('../controllers/productPricingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getPricing);
router.put('/:key', protect, authorize('admin'), updatePricing);

module.exports = router;
