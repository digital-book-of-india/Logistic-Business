const Offer = require('../models/Offer');

// @desc    Create a new offer
// @route   POST /api/offers
// @access  Private (Admin)
exports.createOffer = async (req, res) => {
    try {
        const offer = await Offer.create(req.body);
        res.status(201).json({ success: true, data: offer });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get all offers
// @route   GET /api/offers
// @access  Public
exports.getOffers = async (req, res) => {
    try {
        const { target, all } = req.query;
        let query = {};
        
        if (all !== 'true') {
            query = { isActive: true, expiryDate: { $gte: new Date() } };
        }
        
        if (target) {
            query.targetAudience = { $in: [target, 'all'] };
        }

        const offers = await Offer.find(query).sort('-createdAt');
        res.status(200).json({ success: true, count: offers.length, data: offers });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Update offer
// @route   PUT /api/offers/:id
// @access  Private (Admin)
exports.updateOffer = async (req, res) => {
    try {
        const offer = await Offer.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!offer) return res.status(404).json({ success: false, error: 'Offer not found' });
        res.status(200).json({ success: true, data: offer });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Delete offer
// @route   DELETE /api/offers/:id
// @access  Private (Admin)
exports.deleteOffer = async (req, res) => {
    try {
        await Offer.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({ success: false, error: 'Server Error' });
    }
};
