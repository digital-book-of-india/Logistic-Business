const DataReport = require('../models/DataReport');

// @desc    Submit a data error report
// @route   POST /api/data-reports
// @access  Public
exports.submitReport = async (req, res) => {
    try {
        // Honeypot check
        if (req.body.fax || req.body.website) {
            console.log('[SPAM DETECTED] Data report rejected due to honeypot fields.');
            return res.status(200).json({ success: true, message: 'Report submitted successfully' }); // Silent rejection
        }

        const report = await DataReport.create(req.body);

        // Notify Admins
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: 'Data Error Reported! ⚠️',
            message: `A new data error has been reported for: "${req.body.businessNameOrUrl}". Type: ${req.body.errorType}`,
            type: 'Audit',
            data: { reportId: report._id }
        });

        res.status(201).json({
            success: true,
            data: report
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message
        });
    }
};

// @desc    Get all data reports
// @route   GET /api/data-reports
// @access  Private/Admin
exports.getReports = async (req, res) => {
    try {
        const reports = await DataReport.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: reports.length,
            data: reports
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
};

// @desc    Update a report status
// @route   PUT /api/data-reports/:id
// @access  Private/Admin
exports.updateReportStatus = async (req, res) => {
    try {
        const report = await DataReport.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!report) {
            return res.status(404).json({ success: false, error: 'Report not found' });
        }

        res.status(200).json({
            success: true,
            data: report
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message
        });
    }
};

// @desc    Delete a report
// @route   DELETE /api/data-reports/:id
// @access  Private/Admin
exports.deleteReport = async (req, res) => {
    try {
        const report = await DataReport.findByIdAndDelete(req.params.id);

        if (!report) {
            return res.status(404).json({ success: false, error: 'Report not found' });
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
