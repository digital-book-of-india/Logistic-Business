const Claim = require('../models/Claim');

// @desc    Get all business claims
// @route   GET /api/claims
// @access  Private/Admin
exports.getClaims = async (req, res) => {
    try {
        const claims = await Claim.find().populate('businessId', 'businessName brandName').sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: claims.length,
            data: claims
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
};

// @desc    Update a claim status
// @route   PUT /api/claims/:id
// @access  Private/Admin
exports.updateClaimStatus = async (req, res) => {
    try {
        const claim = await Claim.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!claim) {
            return res.status(404).json({ success: false, error: 'Claim not found' });
        }

        res.status(200).json({
            success: true,
            data: claim
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message
        });
    }
};

// @desc    Delete a claim
// @route   DELETE /api/claims/:id
// @access  Private/Admin
exports.deleteClaim = async (req, res) => {
    try {
        const claim = await Claim.findByIdAndDelete(req.params.id);

        if (!claim) {
            return res.status(404).json({ success: false, error: 'Claim not found' });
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
// @desc    Submit a business claim
// @route   POST /api/business/claim/:id
// @access  Public
exports.submitClaim = async (req, res) => {
    try {
        const businessId = req.params.id;
        const { fullName, phoneNumber, email } = req.body;
        
        let ownerProof = '';
        if (req.files && req.files.ownerProof) {
            ownerProof = req.files.ownerProof[0].path;
        }

        const claim = await Claim.create({
            businessId,
            fullName,
            phoneNumber,
            email,
            ownerProof
        });

        // Notify Admins
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: 'New Business Claim! 🚩',
            message: `"${fullName}" has submitted a claim for a business listing.`,
            type: 'Audit',
            data: { claimId: claim._id, businessId }
        });

        res.status(201).json({
            success: true,
            data: claim
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message
        });
    }
};
