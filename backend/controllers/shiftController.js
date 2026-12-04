// Shift creation and deletion is now handled natively via businessHours updates in the business controller
const BusinessOpeningConfirmation = require('../models/BusinessOpeningConfirmation');
const Business = require('../models/Business');

// Get pending confirmations for a business
exports.getPendingConfirmations = async (req, res) => {
    try {
        const now = new Date();
        const bufferTime = new Date(now.getTime() + 15 * 60000); // Only show within 15 mins of start time

        const confirmations = await BusinessOpeningConfirmation.find({
            businessId: req.user._id,
            status: { $in: ['pending', 'rescheduled'] },
            scheduledStartTime: { $lte: bufferTime },
            scheduledEndTime: { $gte: now }
        });
        res.status(200).json({ success: true, data: confirmations });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// Confirm an opening
exports.confirmOpening = async (req, res) => {
    try {
        const confirmation = await BusinessOpeningConfirmation.findById(req.params.id);
        
        if (!confirmation) {
            return res.status(404).json({ success: false, error: 'Confirmation not found' });
        }
        
        if (confirmation.businessId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        confirmation.status = 'confirmed';
        confirmation.actualOpenTime = new Date();
        await confirmation.save();

        // Mark business as currently open
        await Business.findByIdAndUpdate(req.user._id, { isCurrentlyOpen: true });

        // Invalidate public profile cache
        try {
            const CacheService = require('../services/cache.service');
            CacheService.flushByPattern(`*public/${req.user._id}*`);
        } catch (cacheErr) {
            console.error("Failed to clear cache:", cacheErr);
        }

        res.status(200).json({ success: true, data: confirmation });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// Reschedule an opening
exports.rescheduleOpening = async (req, res) => {
    try {
        const { newStartTime } = req.body;
        if (!newStartTime) {
            return res.status(400).json({ success: false, error: 'Please provide newStartTime' });
        }

        const confirmation = await BusinessOpeningConfirmation.findById(req.params.id);
        
        if (!confirmation) {
            return res.status(404).json({ success: false, error: 'Confirmation not found' });
        }

        if (confirmation.businessId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        confirmation.status = 'rescheduled';
        confirmation.scheduledStartTime = new Date(newStartTime);
        await confirmation.save();

        res.status(200).json({ success: true, data: confirmation });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// Close opening (mark as closed/cancelled for today)
exports.closeOpening = async (req, res) => {
    try {
        const confirmation = await BusinessOpeningConfirmation.findById(req.params.id);
        
        if (!confirmation) {
            return res.status(404).json({ success: false, error: 'Confirmation not found' });
        }

        if (confirmation.businessId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        confirmation.status = 'skipped';
        await confirmation.save();

        // Mark business as closed
        await Business.findByIdAndUpdate(req.user._id, { isCurrentlyOpen: false });

        // Invalidate public profile cache
        try {
            const CacheService = require('../services/cache.service');
            CacheService.flushByPattern(`*public/${req.user._id}*`);
        } catch (cacheErr) {
            console.error("Failed to clear cache:", cacheErr);
        }

        res.status(200).json({ success: true, data: confirmation });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
