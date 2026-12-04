const mongoose = require('mongoose');

const CareerApplicationSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Please add a name']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  phoneNumber: {
    type: String,
    required: [true, 'Please add a contact number']
  },
  role: {
    type: String,
    required: [true, 'Please specify the role or area of interest']
  },
  resume: {
    type: String,
    required: [true, 'Please upload your resume']
  },
  story: {
    type: String,
    required: [true, 'Please tell us why you want to join']
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'shortlisted', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('CareerApplication', CareerApplicationSchema);
