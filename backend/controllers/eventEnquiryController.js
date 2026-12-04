const EventEnquiry = require('../models/EventEnquiry');
const { sendNotification } = require('../utils/notificationService');

// @desc    Submit an event enquiry
// @route   POST /api/event-enquiries
// @access  Public
exports.submitEnquiry = async (req, res) => {
  try {
    const { fullName, email, phone, companyName, designation, interest, industry, remarks } = req.body;

    if (!fullName || !email || !phone || !companyName || !designation || !interest || !industry) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }

    const enquiry = await EventEnquiry.create(req.body);

    // Skip notification if health probe
    if (email !== 'healthprobe@digitalbookofindia.com') {
      try {
        await sendNotification({
          role: 'admin',
          adminId: 'all',
          title: '🎟️ New Event Enquiry',
          message: `"${fullName}" from "${companyName}" is interested as a ${interest}.`,
          type: 'System',
          data: { enquiryId: enquiry._id }
        });
      } catch (notifErr) {
        console.error('[EVENT ENQUIRY] Notification failed:', notifErr.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully. Our team will contact you shortly.',
      data: enquiry
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get all event enquiries
// @route   GET /api/event-enquiries
// @access  Private (Admin)
exports.getEnquiries = async (req, res) => {
  try {
    const enquiries = await EventEnquiry.find().sort('-createdAt');
    res.status(200).json({
      success: true,
      count: enquiries.length,
      data: enquiries
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Delete an event enquiry
// @route   DELETE /api/event-enquiries/:id
// @access  Private (Admin)
exports.deleteEnquiry = async (req, res) => {
  try {
    const enquiry = await EventEnquiry.findByIdAndDelete(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        error: 'Enquiry not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};
