
const CareerApplication = require('../models/CareerApplication');

// @desc    Submit career application
// @route   POST /api/careers
// @access  Public
exports.submitApplication = async (req, res) => {
  try {
    // Honeypot check
    if (req.body.fax || req.body.website) {
      console.log('[SPAM DETECTED] Career application rejected due to honeypot fields.');
      return res.status(200).json({ success: true, message: 'Application submitted successfully' }); // Silent rejection
    }

    const applicationData = { ...req.body };
    
    // Handle file upload path
    if (req.file) {
      applicationData.resume = req.file.path;
    }

    const application = await CareerApplication.create(applicationData);

    // Notify Admins
    const { sendNotification } = require('../utils/notificationService');
    await sendNotification({
        role: 'admin',
        adminId: 'all',
        title: 'New Career Application! 💼',
        message: `New application from "${req.body.name}" for position: ${req.body.position || 'Not specified'}`,
        type: 'Audit',
        data: { applicationId: application._id }
    });
    res.status(201).json({
      success: true,
      data: application
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get all applications
// @route   GET /api/careers
// @access  Private (Admin Role)
exports.getApplications = async (req, res) => {
  try {
    const applications = await CareerApplication.find().sort('-createdAt');
    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Update application status
// @route   PUT /api/careers/:id
// @access  Private (Admin Role)
exports.updateApplicationStatus = async (req, res) => {
  try {
    let application = await CareerApplication.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found'
      });
    }

    application = await CareerApplication.findByIdAndUpdate(req.params.id, { status: req.body.status }, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Delete application
// @route   DELETE /api/careers/:id
// @access  Private (Admin Role)
exports.deleteApplication = async (req, res) => {
  try {
    const application = await CareerApplication.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found'
      });
    }

    await application.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};
