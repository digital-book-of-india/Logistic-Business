const express = require('express');
const router = express.Router();
const {
    createOffer,
    getOffers,
    updateOffer,
    deleteOffer
} = require('../controllers/offerController');

// Standard middleware can be added here if needed (e.g., protect/authorize for admin)
const { protect, authorize } = require('../middleware/auth');

router.get('/', getOffers);
router.post('/', protect, authorize('admin'), createOffer);
router.put('/:id', protect, authorize('admin'), updateOffer);
router.delete('/:id', protect, authorize('admin'), deleteOffer);

module.exports = router;
