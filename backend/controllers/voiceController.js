const sarvam = require('../services/sarvamService');
const { transcribeAudio } = require('../services/voiceSearchService');

/**
 * POST /api/voice/stt   (multipart/form-data, field "audio")
 * Body (form fields): language = "hi" | "en" (optional, defaults to auto-detect)
 * Returns: { success, transcript, languageCode }
 */
exports.speechToText = async (req, res) => {
    try {
        if (!req.file || !req.file.buffer || !req.file.buffer.length) {
            return res.status(400).json({ success: false, message: 'No audio uploaded' });
        }

        const langMap = { hi: 'hi-IN', en: 'en-IN' };
        const languageCode = langMap[(req.body.language || '').toLowerCase()] || 'unknown';

        let transcript = '';
        let detected = languageCode;

        // 1. Try Sarvam AI STT if configured
        if (process.env.SARVAM_API_KEY) {
            try {
                const sResult = await sarvam.speechToText(
                    req.file.buffer,
                    req.file.originalname || 'audio.wav',
                    req.file.mimetype || 'audio/wav',
                    languageCode
                );
                transcript = sResult.transcript || '';
                detected = sResult.languageCode || languageCode;
            } catch (sarvamErr) {
                console.warn('[voice/stt] Sarvam STT failed, falling back to multi-provider Whisper:', sarvamErr.message);
            }
        }

        // 2. Resilient multi-provider fallback (OpenAI Whisper / Groq / Fallback)
        if (!transcript) {
            const fallbackResult = await transcribeAudio(req.file.buffer, {
                mimeType: req.file.mimetype || 'audio/wav',
                language: req.body.language,
                filename: req.file.originalname
            });
            transcript = fallbackResult.transcript || '';
            detected = fallbackResult.language || languageCode;
        }

        return res.json({ success: true, transcript, languageCode: detected });
    } catch (err) {
        const detail = err.response?.data || err.message;
        console.error('[voice/stt] error:', detail);
        return res.status(502).json({ success: false, message: 'Speech recognition failed', detail });
    }
};

/**
 * POST /api/voice/tts   (application/json)
 * Body: { text: string, language: "hi" | "en" }
 * Returns: { success, audio: "<base64 wav>", mimeType: "audio/wav" }
 */
exports.textToSpeech = async (req, res) => {
    try {
        const { text, language } = req.body || {};
        if (!text || !String(text).trim()) {
            return res.status(400).json({ success: false, message: 'text is required' });
        }

        const languageCode = (String(language).toLowerCase() === 'hi') ? 'hi-IN' : 'en-IN';
        const { audioBase64 } = await sarvam.textToSpeech(String(text), languageCode);

        return res.json({ success: true, audio: audioBase64, mimeType: 'audio/wav' });
    } catch (err) {
        const detail = err.response?.data || err.message;
        console.error('[voice/tts] error:', detail);
        return res.status(502).json({ success: false, message: 'Speech synthesis failed', detail });
    }
};
