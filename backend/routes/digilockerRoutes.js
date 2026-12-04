const express = require('express');
const router = express.Router();
const digilockerController = require('../controllers/digilockerController');

// Step 1: Initiate Session
router.post('/initiate', digilockerController.initiate);

// Step 3: Callback Handler
router.get('/callback', digilockerController.callback);

// Step 4: Status Polling
router.get('/status/:refid', digilockerController.checkStatus);

module.exports = router;
