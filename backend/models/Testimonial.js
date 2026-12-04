const mongoose = require('mongoose');

const TestimonialSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name']
  },
  role: {
    type: String,
    required: [true, 'Please add a role']
  },
  email: {
    type: String,
    required: [true, 'Please add an email']
  },
  phone: {
    type: String,
    required: [true, 'Please add a phone number']
  },
  quote: {
    type: String,
    required: [true, 'Please add a testimonial quote'],
    maxlength: [1000, 'Testimonial cannot be more than 1000 characters']
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5
  },
  image: {
    type: String,
    default: 'no-photo.jpg'
  },
  isActive: {
    type: Boolean,
    default: false // Admin must approve reviews
  },
  // Track who submitted — to enforce one review per user
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'submittedByModel',
    default: null
  },
  submittedByModel: {
    type: String,
    enum: ['Business', 'User', null],
    default: null
  },
  // Track by email for logged-out prevention too
  submittedByEmail: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Testimonial', TestimonialSchema);
