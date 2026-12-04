const express = require('express');
const multer = require('multer');
const router = express.Router();
const { scanSearch, voiceSearch, catalogSearch } = require('../controllers/discoveryController');

const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

const uploadAudio = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Visual Scanner Endpoints
router.post('/search/scan', uploadImage.single('image'), scanSearch);
router.post('/scan', uploadImage.single('image'), scanSearch);

// Voice Search Endpoints
router.post('/search/voice', uploadAudio.single('audio'), voiceSearch);
router.post('/voice', uploadAudio.single('audio'), voiceSearch);

// Catalog query
router.get('/search/catalog', catalogSearch);
router.get('/catalog', catalogSearch);

module.exports = router;
