const axios = require('axios');
const FormData = require('form-data');

/**
 * Thin wrapper around Sarvam AI's Speech-to-Text (Saarika) and
 * Text-to-Speech (Bulbul) REST APIs. The subscription key stays
 * server-side and is never exposed to the browser.
 *
 * Docs: https://docs.sarvam.ai
 */
class SarvamService {
    constructor() {
        this.apiKey = process.env.SARVAM_API_KEY;
        this.baseUrl = 'https://api.sarvam.ai';
        this.sttModel = process.env.SARVAM_STT_MODEL || 'saarika:v2.5';
        this.ttsModel = process.env.SARVAM_TTS_MODEL || 'bulbul:v3';
        this.ttsSpeaker = process.env.SARVAM_TTS_SPEAKER || 'priya';
    }

    _assertKey() {
        if (!this.apiKey) {
            throw new Error('SARVAM_API_KEY missing in environment variables');
        }
    }

    /**
     * Transcribe a short audio clip (single spoken answer, < 30s).
     * @param {Buffer} buffer        raw audio bytes
     * @param {string} filename      original filename (used for the multipart part)
     * @param {string} mimetype      e.g. "audio/wav"
     * @param {string} languageCode  "hi-IN" | "en-IN" | "unknown"
     * @returns {Promise<{ transcript: string, languageCode: string }>}
     */
    async speechToText(buffer, filename = 'audio.wav', mimetype = 'audio/wav', languageCode = 'unknown') {
        this._assertKey();

        const form = new FormData();
        form.append('file', buffer, { filename, contentType: mimetype });
        form.append('model', this.sttModel);
        form.append('language_code', languageCode || 'unknown');

        const { data } = await axios.post(`${this.baseUrl}/speech-to-text`, form, {
            headers: {
                ...form.getHeaders(),
                'api-subscription-key': this.apiKey,
            },
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
            timeout: 30000,
        });

        return {
            transcript: (data && data.transcript) ? String(data.transcript).trim() : '',
            languageCode: (data && data.language_code) || languageCode || 'unknown',
        };
    }

    /**
     * Synthesize speech for a prompt / confirmation line.
     * @param {string} text            plain text (<= ~1500 chars)
     * @param {string} languageCode    "hi-IN" | "en-IN"
     * @returns {Promise<{ audioBase64: string, sampleRate: number }>}  base64 WAV
     */
    async textToSpeech(text, languageCode = 'en-IN') {
        this._assertKey();

        const clean = String(text || '').slice(0, 1500);
        const sampleRate = 22050;

        const { data } = await axios.post(
            `${this.baseUrl}/text-to-speech`,
            {
                text: clean,
                target_language_code: languageCode || 'en-IN',
                speaker: this.ttsSpeaker,
                model: this.ttsModel,
                speech_sample_rate: sampleRate,
                enable_preprocessing: true,
            },
            {
                headers: {
                    'api-subscription-key': this.apiKey,
                    'Content-Type': 'application/json',
                },
                timeout: 30000,
            }
        );

        const audioBase64 = data && Array.isArray(data.audios) ? data.audios[0] : null;
        if (!audioBase64) {
            throw new Error('Sarvam TTS returned no audio');
        }
        return { audioBase64, sampleRate };
    }
}

module.exports = new SarvamService();
