const mongoose = require('mongoose');

const EventEnquirySchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Please provide your full name']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  phone: {
    type: String,
    required: [true, 'Please provide a mobile number']
  },
  companyName: {
    type: String,
    required: [true, 'Please provide your company name']
  },
  designation: {
    type: String,
    required: [true, 'Please provide your designation']
  },
  interest: {
    type: String,
    required: [true, 'Please select what you are interested in'],
    enum: ['Delegate', 'Exhibitor', 'Sponsorship', 'Media Partner', 'Association Partner', 'Investor']
  },
  industry: {
    type: String,
    required: [true, 'Please select an industry'],
    enum: [
      'Technology', 'Finance & Banking', 'Real Estate', 'Healthcare', 'Manufacturing', 
      'Retail & E-commerce', 'Agriculture & AgriTech', 'Education & EdTech', 
      'Energy & CleanTech', 'Logistics & Supply Chain', 'Media & Entertainment', 
      'Food & Beverage', 'Travel & Hospitality', 'Automotive', 'Legal & Consulting', 'Other'
    ]
  },
  remarks: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('EventEnquiry', EventEnquirySchema);
