const ProductPricing = require('../models/ProductPricing');

const KEYS = ['hercare', 'rakshak', 'medimate', 'tripkhata', 'yaaddilao'];
const NAMES = {
  hercare: 'Pincode Partner HerCare',
  rakshak: 'Pincode Partner Rakshak',
  medimate: 'Pincode Partner MediMate',
  tripkhata: 'Pincode Partner TripKhata',
  yaaddilao: 'Pincode Partner YaadDilao'
};
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// All five products, with an empty price when the admin has not set one yet ("Coming soon").
// Cached for 30 seconds (the bot reads this on every message); an admin price change clears it at once.
let cache = null;
let cacheAt = 0;
const loadAll = async () => {
  if (cache && Date.now() - cacheAt < 30000) return cache;
  const rows = await ProductPricing.find({ key: { $in: KEYS } }).lean();
  const by = Object.fromEntries(rows.map((r) => [r.key, r]));
  cache = Object.fromEntries(
    KEYS.map((k) => [k, { price: (by[k] && by[k].price) || '', period: (by[k] && by[k].period) || '', note: (by[k] && by[k].note) || '' }])
  );
  cacheAt = Date.now();
  return cache;
};

exports.loadPrices = loadAll;

// Text for the bot's system prompt, always fresh from the database.
exports.pricingPrompt = async () => {
  let data;
  try {
    data = await loadAll();
  } catch (e) {
    data = Object.fromEntries(KEYS.map((k) => [k, { price: '', period: '', note: '' }]));
  }
  const lines = KEYS.map((k) => {
    const p = data[k];
    if (!p.price) return `- ${NAMES[k]}: pricing is COMING SOON (not announced yet).`;
    return `- ${NAMES[k]}: ${p.price}${p.period ? ' ' + p.period : ''}${p.note ? ' (' + p.note + ')' : ''}.`;
  });
  return `PRICING of the Pincode Partner everyday apps (authoritative, overrides anything else; these apps are NOT free):
${lines.join('\n')}
- Only quote a price exactly as listed above. If it says COMING SOON, say pricing is coming soon and the Pincode Partner team will announce it; never guess, estimate or call the app free.
`;
};

// @route GET /api/product-pricing  (public)
exports.getPricing = async (req, res) => {
  try {
    res.status(200).json({ success: true, data: await loadAll() });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @route PUT /api/product-pricing/:key  (admin)  body: { price, period, note }  — empty price = "Coming soon"
exports.updatePricing = async (req, res) => {
  try {
    const key = req.params.key;
    if (!KEYS.includes(key)) return res.status(404).json({ success: false, error: 'Unknown product' });
    const b = req.body || {};
    const doc = await ProductPricing.findOneAndUpdate(
      { key },
      { key, price: str(b.price, 40), period: str(b.period, 40), note: str(b.note, 200), updatedAt: new Date() },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    cache = null; // show the new price in the bot straight away
    res.status(200).json({ success: true, data: { price: doc.price, period: doc.period, note: doc.note } });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
