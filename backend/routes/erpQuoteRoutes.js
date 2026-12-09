const express = require('express');
const {
    submitErpQuote,
    getErpQuotes,
    deleteErpQuote
} = require('../controllers/erpQuoteController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router
    .route('/')
    .post(submitErpQuote)
    .get(protect, authorize('admin'), getErpQuotes);

router
    .route('/:id')
    .delete(protect, authorize('admin'), deleteErpQuote);

module.exports = router;
