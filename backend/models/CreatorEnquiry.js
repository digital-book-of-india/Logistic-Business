const mongoose = require('mongoose');

// "Collaborate with Pincode Partner" enquiries from creators, sent from the Pincode Partner Creator Studio page.
const CreatorEnquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  email: { type: String, required: true, trim: true, maxlength: 200 },
  // the channel the creator works on, and a link to it
  platform: {
    type: String,
    enum: ['youtube', 'instagram', 'facebook', 'x', 'linkedin', 'other'],
    default: 'other',
    index: true
  },
  channelLink: { type: String, default: '', trim: true, maxlength: 500 },
  message: { type: String, default: '', trim: true, maxlength: 2000 },
  source: { type: String, default: 'creator-studio', maxlength: 60 },
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new', index: true },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('CreatorEnquiry', CreatorEnquirySchema);
