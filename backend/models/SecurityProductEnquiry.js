const mongoose = require('mongoose');

// Pricing / question enquiries for Pincode Partner CounterGuard and Pincode Partner WatchGuard (sent from the product pages and the Ask Pincode Partner chat).
const SecurityProductEnquirySchema = new mongoose.Schema({
  product: {
    type: String,
    enum: ['counterguard', 'watchguard', 'both', 'unsure'],
    default: 'unsure',
    index: true
  },
  name: { type: String, required: true, trim: true, maxlength: 200 },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  email: { type: String, required: true, trim: true, maxlength: 200 },
  shop: { type: String, default: '', trim: true, maxlength: 300 },
  question: { type: String, default: '', trim: true, maxlength: 2000 },
  source: { type: String, default: 'website', maxlength: 60 },
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new', index: true },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('SecurityProductEnquiry', SecurityProductEnquirySchema);
