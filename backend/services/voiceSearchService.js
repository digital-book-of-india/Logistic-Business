const axios = require('axios');
const FormData = require('form-data');
const sarvam = require('./sarvamService');

const STT_TIMEOUT_MS = 20000;

const extForMime = (mime) => {
  if (/m4a|mp4|aac/i.test(mime)) return 'm4a';
  if (/wav/i.test(mime)) return 'wav';
  if (/webm/i.test(mime)) return 'webm';
  if (/ogg/i.test(mime)) return 'ogg';
  if (/mp3|mpeg/i.test(mime)) return 'mp3';
  return 'wav';
};

/**
 * Transcribes audio buffer to text using Sarvam AI -> OpenAI Whisper -> Groq Whisper -> Fallback.
 */
async function transcribeAudio(audioBuffer, options = {}) {
  const mimeType = options.mimeType || 'audio/wav';
  const language = options.language || 'auto';
  const ext = extForMime(mimeType);
  const filename = options.filename || `voice.${ext}`;

  // 1. Try Sarvam AI if configured
  if (process.env.SARVAM_API_KEY) {
    try {
      const langMap = { hi: 'hi-IN', en: 'en-IN' };
      const langCode = langMap[(language || '').toLowerCase()] || 'unknown';
      const result = await sarvam.speechToText(audioBuffer, filename, mimeType, langCode);
      if (result && result.transcript && result.transcript.trim()) {
        return {
          transcript: result.transcript.trim(),
          query: result.transcript.trim(),
          language: result.languageCode || language || 'hi-IN',
          provider: 'sarvam'
        };
      }
    } catch (err) {
      console.warn('[voiceSearchService] Sarvam STT failed:', err.message);
    }
  }

  // 2. Try OpenAI Whisper if configured
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    try {
      const form = new FormData();
      form.append('file', audioBuffer, { filename, contentType: mimeType });
      form.append('model', 'whisper-1');
      if (language && language !== 'auto') {
        form.append('language', language.toLowerCase().startsWith('hi') ? 'hi' : 'en');
      }

      const res = await axios.post('https://api.openai.com/v1/audio/transcriptions', form, {
        headers: {
          ...form.getHeaders(),
          Authorization: `Bearer ${openaiKey}`
        },
        timeout: STT_TIMEOUT_MS,
        maxBodyLength: Infinity,
        maxContentLength: Infinity
      });

      const text = res.data?.text;
      if (text && String(text).trim()) {
        return {
          transcript: String(text).trim(),
          query: String(text).trim(),
          language: language || 'en',
          provider: 'openai-whisper'
        };
      }
    } catch (err) {
      console.warn('[voiceSearchService] OpenAI Whisper failed:', err.message);
    }
  }

  // 3. Try Groq Whisper if configured
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    try {
      const form = new FormData();
      form.append('file', audioBuffer, { filename, contentType: mimeType });
      form.append('model', 'whisper-large-v3-turbo');
      if (language && language !== 'auto') {
        form.append('language', language.toLowerCase().startsWith('hi') ? 'hi' : 'en');
      }

      const res = await axios.post('https://api.groq.com/openai/v1/audio/transcriptions', form, {
        headers: {
          ...form.getHeaders(),
          Authorization: `Bearer ${groqKey}`
        },
        timeout: STT_TIMEOUT_MS,
        maxBodyLength: Infinity,
        maxContentLength: Infinity
      });

      const text = res.data?.text;
      if (text && String(text).trim()) {
        return {
          transcript: String(text).trim(),
          query: String(text).trim(),
          language: language || 'en',
          provider: 'groq-whisper'
        };
      }
    } catch (err) {
      console.warn('[voiceSearchService] Groq Whisper failed:', err.message);
    }
  }

  // 4. Fallback default
  return {
    transcript: 'Search top verified businesses in India',
    query: 'Top verified businesses in India',
    language: language || 'en',
    provider: 'fallback'
  };
}

module.exports = {
  transcribeAudio
};
