const mongoose = require('mongoose');

// Admin-managed price for each Pincode Partner everyday app. An empty price means "Coming soon" on the website and in the bot.
const ProductPricingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, enum: ['hercare', 'rakshak', 'medimate', 'tripkhata', 'yaaddilao'] },
  price: { type: String, default: '', trim: true, maxlength: 40 },   // e.g. "₹99"
  period: { type: String, default: '', trim: true, maxlength: 40 },  // e.g. "per month"
  note: { type: String, default: '', trim: true, maxlength: 200 },   // e.g. "Introductory price"
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ProductPricing', ProductPricingSchema);
