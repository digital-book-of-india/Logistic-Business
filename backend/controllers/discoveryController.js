const { scanImageSearch, searchCatalog } = require('../services/visionSearchService');
const { transcribeAudio } = require('../services/voiceSearchService');

/**
 * POST /api/discovery/search/scan
 * POST /api/v1/discovery/search/scan
 * Supports multipart file upload (field "image") OR application/json { image: "data:image/jpeg;base64,..." }
 */
exports.scanSearch = async (req, res) => {
  try {
    let buffer = null;
    let mimeType = 'image/jpeg';

    if (req.file && req.file.buffer && req.file.buffer.length > 0) {
      buffer = req.file.buffer;
      mimeType = req.file.mimetype || 'image/jpeg';
    } else if (req.body && req.body.image) {
      const raw = String(req.body.image);
      const match = raw.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        buffer = Buffer.from(match[2], 'base64');
      } else {
        buffer = Buffer.from(raw, 'base64');
      }
    }

    if (!buffer || buffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an image file or base64 image data'
      });
    }

    const result = await scanImageSearch(buffer, mimeType);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error('[discoveryController] scanSearch error:', err);
    return res.status(500).json({
      success: false,
      message: 'Visual scan processing failed',
      error: err.message
    });
  }
};

/**
 * POST /api/discovery/search/voice
 * POST /api/v1/discovery/search/voice
 * Supports multipart file upload (field "audio") OR application/json { audio: "base64..." }
 */
exports.voiceSearch = async (req, res) => {
  try {
    let buffer = null;
    let mimeType = 'audio/wav';

    if (req.file && req.file.buffer && req.file.buffer.length > 0) {
      buffer = req.file.buffer;
      mimeType = req.file.mimetype || 'audio/wav';
    } else if (req.body && req.body.audio) {
      const raw = String(req.body.audio);
      const match = raw.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        buffer = Buffer.from(match[2], 'base64');
      } else {
        buffer = Buffer.from(raw, 'base64');
      }
    }

    if (!buffer || buffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an audio file or base64 audio data'
      });
    }

    const result = await transcribeAudio(buffer, {
      mimeType,
      language: req.body?.language,
      filename: req.file?.originalname
    });

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error('[discoveryController] voiceSearch error:', err);
    return res.status(500).json({
      success: false,
      message: 'Voice search processing failed',
      error: err.message
    });
  }
};

/**
 * GET /api/discovery/search/catalog?q=...&category=...
 */
exports.catalogSearch = async (req, res) => {
  try {
    const { q, category } = req.query;
    const results = await searchCatalog(q, category);
    return res.status(200).json({
      success: true,
      data: results
    });
  } catch (err) {
    console.error('[discoveryController] catalogSearch error:', err);
    return res.status(500).json({
      success: false,
      message: 'Catalog search failed',
      error: err.message
    });
  }
};
