const express = require('express');
const multer = require('multer');
const router = express.Router();
const { speechToText, textToSpeech } = require('../controllers/voiceController');

// Keep the clip in memory — it is small (a single spoken answer) and is
// forwarded straight to Sarvam, never written to disk.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB safety cap
});

router.post('/stt', upload.single('audio'), speechToText);
router.post('/tts', textToSpeech);

module.exports = router;
