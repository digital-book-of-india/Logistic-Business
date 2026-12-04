const OpenAI = require("openai");

// Any OpenAI-compatible provider works — set these in .env, no code change needed:
//   BOT_API_KEY   (falls back to GROK_API_KEY)
//   BOT_BASE_URL  (falls back to xAI Grok)
//   BOT_MODEL     (falls back to GROK_MODEL / grok-3)
// Examples of BOT_BASE_URL:
//   OpenAI      https://api.openai.com/v1
//   Gemini      https://generativelanguage.googleapis.com/v1beta/openai/
//   Claude      https://api.anthropic.com/v1/
//   Groq        https://api.groq.com/openai/v1
//   DeepSeek    https://api.deepseek.com/v1
//   OpenRouter  https://openrouter.ai/api/v1
//   Self-hosted (Ollama / vLLM)  http://<your-server>:11434/v1
const baseURL = process.env.BOT_BASE_URL || "https://api.x.ai/v1";
const apiKey = process.env.BOT_API_KEY || process.env.GROK_API_KEY || "not-needed";
const secondaryKey = process.env.BOT_API_KEY_2 || process.env.GROK_API_KEY_2;

const primaryClient = new OpenAI({ apiKey, baseURL });

// Optional second key (same provider) used as a fallback when the first call fails
const secondaryClient = secondaryKey ? new OpenAI({ apiKey: secondaryKey, baseURL }) : null;

// Strong model (BOT_MODEL) vs. cheap/fast model (BOT_MODEL_FAST). The fast one answers first; the
// strong one only takes over for complex questions or when the fast one fails / has no data.
// Set BOT_MODEL_FAST to the same value as BOT_MODEL to switch routing off.
const MODEL = process.env.BOT_MODEL || process.env.GROK_MODEL || "grok-3-mini";
const FAST_MODEL = process.env.BOT_MODEL_FAST || process.env.GROK_MODEL_FAST || "grok-3-mini";

module.exports = { primaryClient, secondaryClient, MODEL, FAST_MODEL };
