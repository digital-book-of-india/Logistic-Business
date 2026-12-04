const express = require('express');
const {
    getPendingConfirmations,
    confirmOpening,
    rescheduleOpening,
    closeOpening
} = require('../controllers/shiftController');

const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All shift routes require authentication

// Shift CRUD routes removed, using businessHours instead

router.route('/confirmations/pending')
    .get(getPendingConfirmations);

router.route('/confirmations/:id/confirm')
    .post(confirmOpening);

router.route('/confirmations/:id/reschedule')
    .post(rescheduleOpening);

router.route('/confirmations/:id/close')
    .post(closeOpening);

module.exports = router;
