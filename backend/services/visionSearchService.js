const axios = require('axios');
const Business = require('../models/Business');
const { primaryClient, secondaryClient, MODEL } = require('../config/openai');

// Production runs on Grok (xAI): the normal chat model (grok-3) cannot read images, so a separate
// vision model is used. Set VISION_MODEL in .env; otherwise these Grok vision models are tried in order.
const VISION_MODEL_CANDIDATES = [...new Set([process.env.VISION_MODEL, 'grok-4-1-fast-non-reasoning', 'grok-2-vision-1212'].filter(Boolean))];

const VISION_SYSTEM_PROMPT = `You are the Digital Book of India (DBI) Visual AI Search Assistant.
Analyze this photo taken by a user (it may be a product, storefront, brand, logo, barcode, package, bill, QR code, or service).
Identify what the item, product, brand or business is and provide a clear search query to find it on Digital Book of India.
Return ONLY valid JSON matching this exact structure without any markdown backticks:
{
  "detectedItem": "Concise name of item/brand/store",
  "query": "Short keywords for search (e.g. 'Amul Butter', 'Apollo Pharmacy', 'Running Shoes')",
  "category": "Suggested category (e.g. Groceries, Restaurants, Electronics, Fashion, Healthcare, Services)",
  "confidence": 0.95,
  "summary": "1 sentence explanation of what was scanned"
}`;

const escapeRegex = (str) => String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function searchCatalog(query, category) {
  try {
    const rawTerms = String(query || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s&'-]/g, ' ')
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 2);

    const orClauses = [];

    if (query && query.trim().length > 2) {
      const escFull = escapeRegex(query.trim());
      orClauses.push(
        { businessName: { $regex: escFull, $options: 'i' } },
        { brandName: { $regex: escFull, $options: 'i' } },
        { businessCategory: { $regex: escFull, $options: 'i' } },
        { subcategory: { $in: [new RegExp(escFull, 'i')] } },
        { keywords: { $in: [new RegExp(escFull, 'i')] } }
      );
    }

    for (const term of rawTerms.slice(0, 4)) {
      const esc = escapeRegex(term);
      orClauses.push(
        { businessName: { $regex: esc, $options: 'i' } },
        { brandName: { $regex: esc, $options: 'i' } },
        { businessCategory: { $regex: esc, $options: 'i' } },
        { subcategory: { $in: [new RegExp(esc, 'i')] } },
        { natureOfBusiness: { $in: [new RegExp(esc, 'i')] } },
        { keywords: { $in: [new RegExp(esc, 'i')] } }
      );
    }

    if (category && category.trim().length > 2 && category !== 'All Categories') {
      const escCat = escapeRegex(category.trim());
      orClauses.push({ businessCategory: { $regex: escCat, $options: 'i' } });
    }

    const filter = {
      $or: [
        { approvalStatus: 'approved' },
        { approvalStatus: { $exists: false } }
      ],
      isActive: { $ne: false }
    };

    if (orClauses.length > 0) {
      filter.$and = [{ $or: orClauses }];
    }

    const businesses = await Business.find(filter)
      .select('businessName brandName businessCategory subcategory natureOfBusiness city state registeredOfficeAddress fullAddress primaryContactNumber coverImage bannerImage logo isVerified')
      .limit(10)
      .lean();

    return businesses.map((b) => ({
      id: String(b._id),
      name: b.brandName || b.businessName,
      brandName: b.brandName || '',
      category: b.businessCategory || '',
      subcategory: Array.isArray(b.subcategory) ? b.subcategory.join(', ') : (b.subcategory || ''),
      city: b.city || '',
      state: b.state || '',
      address: b.registeredOfficeAddress || b.fullAddress || '',
      phone: b.primaryContactNumber || '',
      coverImage: b.coverImage || b.bannerImage || b.logo || '',
      verified: !!b.isVerified,
    }));
  } catch (err) {
    console.error('[visionSearchService] catalog search error:', err.message);
    return [];
  }
}

async function scanImageSearch(imageBuffer, mimeType = 'image/jpeg') {
  const cleanMime = String(mimeType || 'image/jpeg').split(';')[0].trim();
  const base64Data = imageBuffer.toString('base64');
  const dataUrl = `data:${cleanMime};base64,${base64Data}`;

  let detectedItem = 'Scanned Item';
  let query = 'Verified Business Products & Services';
  let category = 'All Categories';
  let confidence = 0.85;
  let summary = 'Visual scan processed successfully.';

  let aiSuccess = false;

  // 1. Grok / OpenAI-compatible bot provider (BOT_API_KEY / GROK_API_KEY), trying each vision model
  const visionClients = [primaryClient, secondaryClient].filter((c) => c && c.apiKey && c.apiKey !== 'not-needed');
  outer: for (const client of visionClients) {
    for (const visionModel of VISION_MODEL_CANDIDATES) {
      try {
        const response = await client.chat.completions.create({
          model: visionModel,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: VISION_SYSTEM_PROMPT },
                { type: 'image_url', image_url: { url: dataUrl } }
              ]
            }
          ],
          temperature: 0.2,
          max_tokens: 300
        });

        const content = response.choices?.[0]?.message?.content || '';
        const cleanJson = (content.match(/{[sS]*}/) || [content])[0];
        const parsed = JSON.parse(cleanJson);

        if (parsed.detectedItem) detectedItem = String(parsed.detectedItem).trim();
        if (parsed.query) query = String(parsed.query).trim();
        if (parsed.category) category = String(parsed.category).trim();
        if (typeof parsed.confidence === 'number') confidence = parsed.confidence;
        if (parsed.summary) summary = String(parsed.summary).trim();
        aiSuccess = true;
        break outer;
      } catch (err) {
        console.warn(`[visionSearchService] vision model "${visionModel}" failed:`, err.message);
      }
    }
  }

  // 2. Try Gemini Vision fallback
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!aiSuccess && geminiKey) {
    try {
      const geminiBaseUrl = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai';
      const res = await axios.post(
        `${geminiBaseUrl}/chat/completions`,
        {
          model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: VISION_SYSTEM_PROMPT },
                { type: 'image_url', image_url: { url: dataUrl } }
              ]
            }
          ],
          temperature: 0.2,
          max_tokens: 300
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${geminiKey}`
          },
          timeout: 20000
        }
      );

      const content = res.data?.choices?.[0]?.message?.content || '';
      const cleanJson = content.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);

      if (parsed.detectedItem) detectedItem = String(parsed.detectedItem).trim();
      if (parsed.query) query = String(parsed.query).trim();
      if (parsed.category) category = String(parsed.category).trim();
      if (typeof parsed.confidence === 'number') confidence = parsed.confidence;
      if (parsed.summary) summary = String(parsed.summary).trim();
      aiSuccess = true;
    } catch (err) {
      console.warn('[visionSearchService] Gemini vision fallback failed:', err.message);
    }
  }

  // 3. Try OpenAI Direct Vision fallback
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!aiSuccess && openaiKey) {
    try {
      const res = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: VISION_SYSTEM_PROMPT },
                { type: 'image_url', image_url: { url: dataUrl } }
              ]
            }
          ],
          temperature: 0.2,
          max_tokens: 300
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`
          },
          timeout: 20000
        }
      );

      const content = res.data?.choices?.[0]?.message?.content || '';
      const cleanJson = content.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);

      if (parsed.detectedItem) detectedItem = String(parsed.detectedItem).trim();
      if (parsed.query) query = String(parsed.query).trim();
      if (parsed.category) category = String(parsed.category).trim();
      if (typeof parsed.confidence === 'number') confidence = parsed.confidence;
      if (parsed.summary) summary = String(parsed.summary).trim();
      aiSuccess = true;
    } catch (err) {
      console.warn('[visionSearchService] OpenAI vision fallback failed:', err.message);
    }
  }

  if (!aiSuccess) {
    const e = new Error('Image scan is not available right now. Please try again later.');
    e.code = 'VISION_UNAVAILABLE';
    throw e;
  }

  // 4. Query live Business listings matching detected item/query
  const matchedBusinesses = await searchCatalog(query, category);

  return {
    detectedItem,
    query,
    category,
    confidence,
    summary,
    matchedBusinesses,
    matchedProducts: matchedBusinesses
  };
}

module.exports = {
  scanImageSearch,
  searchCatalog
};
