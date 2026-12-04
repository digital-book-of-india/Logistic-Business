const mongoose = require('mongoose');
const Business = require('../models/Business');
const BusinessReview = require('../models/BusinessReview');

const cleanText = (v, max) => String(v || '').replace(/[<>]/g, '').trim().slice(0, max);

// Name comes from the logged in account (User, Business, Partner or Admin)
const accountName = (u) => u.name || u.businessName || u.fullName || u.username || 'Customer';

// @desc    Reviews + rating summary for a business
// @route   GET /api/business/public/:id/reviews
// @access  Public
exports.getBusinessReviews = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, error: 'Invalid business' });
        }

        const reviews = await BusinessReview.find({ business: id }).sort({ createdAt: -1 }).limit(100).lean();
        const total = reviews.length;
        const average = total ? reviews.reduce((s, r) => s + r.rating, 0) / total : 0;
        const breakdown = [5, 4, 3, 2, 1].map((star) => ({
            star,
            count: reviews.filter((r) => r.rating === star).length
        }));

        return res.status(200).json({
            success: true,
            data: { reviews, total, average: Math.round(average * 10) / 10, breakdown }
        });
    } catch (err) {
        return res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Add a review for a business
// @route   POST /api/business/public/:id/reviews
// @access  Public
exports.createBusinessReview = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, error: 'Invalid business' });
        }

        const business = await Business.findOne({ _id: id, approvalStatus: 'approved' }).select('_id');
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        // A business cannot review its own listing
        if (String(req.user._id || req.user.id) === String(business._id)) {
            return res.status(403).json({ success: false, error: 'You cannot review your own business' });
        }

        const name = cleanText(accountName(req.user), 80);
        const comment = cleanText(req.body.comment, 1000);
        const rating = Number(req.body.rating);
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, error: 'Please choose a rating from 1 to 5' });
        }

        // One review per account per business
        const existing = await BusinessReview.findOne({ business: business._id, reviewer: req.user._id });
        if (existing) {
            return res.status(409).json({ success: false, error: 'You have already reviewed this business' });
        }

        const review = await BusinessReview.create({ business: business._id, reviewer: req.user._id, name, rating, comment });
        return res.status(201).json({ success: true, data: review });
    } catch (err) {
        return res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Average rating + review count for many businesses (listing cards)
// @route   POST /api/business/public/ratings
// @access  Public
exports.getBusinessRatings = async (req, res) => {
    try {
        const ids = (Array.isArray(req.body.ids) ? req.body.ids : [])
            .filter((id) => mongoose.Types.ObjectId.isValid(id))
            .slice(0, 500)
            .map((id) => new mongoose.Types.ObjectId(id));

        if (ids.length === 0) {
            return res.status(200).json({ success: true, data: {} });
        }

        const rows = await BusinessReview.aggregate([
            { $match: { business: { $in: ids } } },
            { $group: { _id: '$business', average: { $avg: '$rating' }, total: { $sum: 1 } } }
        ]);

        const data = {};
        rows.forEach((r) => {
            data[String(r._id)] = { average: Math.round(r.average * 10) / 10, total: r.total };
        });
        return res.status(200).json({ success: true, data });
    } catch (err) {
        return res.status(400).json({ success: false, error: err.message });
    }
};
