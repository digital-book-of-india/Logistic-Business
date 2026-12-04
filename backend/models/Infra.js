const mongoose = require('mongoose');

const infraSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide the entity name'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please select a category']
  },
  status: {
    type: String,
    enum: ['Active / Full Service', 'Temporarily Closed', 'Emergency Only'],
    default: 'Active / Full Service'
  },
  contact: {
    type: String,
    required: [true, 'Please provide a contact number']
  },
  website: {
    type: String,
    trim: true
  },
  address: {
    type: String,
    required: [true, 'Please provide the physical address']
  },
  availabilityType: {
    type: String,
    enum: ['24/7', 'custom'],
    default: '24/7'
  },
  openTime: String,
  closeTime: String,
  businessHours: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  imageUrl: String,
  photos: [{
    type: String,
    default: null
  }],
  isApproved: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  extraFields: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  gates: [{
    name: String,
    lat: String,
    lng: String,
    photos: [{ type: String }]
  }]
});

module.exports = mongoose.model('Infra', infraSchema);
