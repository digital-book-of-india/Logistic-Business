const mongoose = require('mongoose');

const FranchiseEnquirySchema = new mongoose.Schema({
  type: { type: String, enum: ['application', 'questionnaire'], default: 'application' },
  name: { type: String, required: true, trim: true, maxlength: 200 },
  phone: { type: String, required: true, trim: true, maxlength: 50 },
  email: { type: String, required: true, trim: true, maxlength: 200 },
  city: { type: String, required: true, trim: true, maxlength: 200 },
  state: { type: String, default: '', maxlength: 100, index: true },
  vision: { type: String, required: true, minlength: 20, maxlength: 1500 },
  presencePincodes: { type: String, default: '', maxlength: 200 },
  pincode: { type: String, required: true, match: /^[1-9][0-9]{5}$/, index: true },
  plan: { type: String, default: '', maxlength: 200 },
  experience: { type: String, default: '' },
  hearAboutUs: { type: String, default: '' },
  message: { type: String, default: '', maxlength: 1500 },
  answers: [{ question: String, answer: String, _id: false }],
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FranchiseEnquiry', FranchiseEnquirySchema);
