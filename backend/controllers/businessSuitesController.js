const BusinessSuitesApplication = require('../models/BusinessSuitesApplication');
const BusinessSuitesWaitlist = require('../models/BusinessSuitesWaitlist');
const sendEmail = require('../utils/sendEmail');
const { getBusinessSuitesWaitlistTemplate, getBusinessSuitesApplicationTemplate } = require('../utils/emailTemplates');

// @desc    Submit Business Suites Application
// @route   POST /api/business-suites/apply
// @access  Public
exports.submitApplication = async (req, res, next) => {
    try {
        const { email } = req.body;

        // Check if already applied
        const existingApp = await BusinessSuitesApplication.findOne({ email });
        if (existingApp) {
            return res.status(200).json({
                success: true,
                message: 'You have already submitted an application. Our analyst will contact you soon.'
            });
        }

        const application = await BusinessSuitesApplication.create({
            ...req.body,
            submittedBy: req.user ? req.user._id : undefined,
            userModel: req.user && req.user.constructor ? req.user.constructor.modelName : undefined
        });

        // Send confirmation email
        try {
            await sendEmail({
                email: application.email,
                subject: 'Application Received - Pincode Partner Business Suites',
                html: getBusinessSuitesApplicationTemplate(application)
            });
        } catch (emailErr) {
            console.error('Business Suites Application Email Error:', emailErr);
        }

        // Notify Admins
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: 'Enterprise Analysis Requested! 📊',
            message: `A new application for Business Suites has been received from: "${req.body.companyName || req.body.email}".`,
            type: 'Audit',
            data: { applicationId: application._id }
        });

        res.status(201).json({
            success: true,
            data: application,
            message: 'Application submitted successfully. Our analyst will contact you soon.'
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Join Business Suites Waitlist
// @route   POST /api/business-suites/waitlist
// @access  Public
exports.joinWaitlist = async (req, res, next) => {
    try {
        const { email, plan } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, error: 'Please provide an email' });
        }

        try {
            const waitlist = await BusinessSuitesWaitlist.create({ 
                email, 
                plan: plan || 'Enterprise',
                userId: req.user ? req.user._id : undefined,
                userModel: req.user && req.user.constructor ? req.user.constructor.modelName : undefined
            });

            // Send waitlist confirmation email
            try {
                await sendEmail({
                    email: waitlist.email,
                    subject: `Welcome to the Elite - Pincode Partner ${waitlist.plan} Plan`,
                    html: getBusinessSuitesWaitlistTemplate(waitlist.email)
                });
            } catch (emailErr) {
                console.error('Business Suites Waitlist Email Error:', emailErr);
            }

            // Notify Admins
            const { sendNotification } = require('../utils/notificationService');
            await sendNotification({
                role: 'admin',
                adminId: 'all',
                title: 'New Waitlist Signup! 💎',
                message: `"${email}" has just joined the waitlist for the "${waitlist.plan}" Plan.`,
                type: 'System',
                data: { waitlistId: waitlist._id, plan: waitlist.plan }
            });

            res.status(201).json({
                success: true,
                data: waitlist,
                message: `Successfully joined the ${waitlist.plan} waitlist!`
            });
        } catch (err) {
            if (err.code === 11000) {
                return res.status(200).json({
                    success: true,
                    message: 'You are already on the waitlist!'
                });
            }
            throw err;
        }
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get All Applications (For Admin)
// @route   GET /api/business-suites/applications
// @access  Private/Admin
exports.getApplications = async (req, res, next) => {
    try {
        const applications = await BusinessSuitesApplication.find().sort('-createdAt');

        res.status(200).json({
            success: true,
            count: applications.length,
            data: applications
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get Waitlist (For Admin)
// @route   GET /api/business-suites/waitlist-entries
// @access  Private/Admin
exports.getWaitlist = async (req, res, next) => {
    try {
        const waitlist = await BusinessSuitesWaitlist.find().sort('-joinedAt');

        res.status(200).json({
            success: true,
            count: waitlist.length,
            data: waitlist
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
