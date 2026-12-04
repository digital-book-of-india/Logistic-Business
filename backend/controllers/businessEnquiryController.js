const mongoose = require('mongoose');
const Business = require('../models/Business');
const BusinessEnquiry = require('../models/BusinessEnquiry');

const cleanText = (v, max) => String(v || '').replace(/[<>]/g, '').trim().slice(0, max);

// Contact details come from the logged in account (User, Business, Partner or Admin)
const accountName = (u) => u.name || u.businessName || u.fullName || u.username || 'Customer';
const accountPhone = (u) => { const p = u.phone || u.primaryContactNumber || u.mobile || ''; return String(p).startsWith('mp_') ? '' : p; };
const accountEmail = (u) => u.email || u.officialEmailAddress || '';

// @desc    Send an enquiry to a business (any visitor)
// @route   POST /api/business/public/:id/enquiry
// @access  Public
exports.createBusinessEnquiry = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, error: 'Invalid business' });
        }

        const business = await Business.findOne({ _id: id, approvalStatus: 'approved' }).select('_id businessName');
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        const name = cleanText(accountName(req.user), 100);
        // Prefer the account's phone; fall back to the number typed in the form
        const phone = cleanText(accountPhone(req.user) || req.body.phone, 20);
        const email = cleanText(accountEmail(req.user) || req.body.email, 120);
        const message = cleanText(req.body.message, 1500);
        const item = cleanText(req.body.item, 150);

        if (!name || !phone || !message) {
            return res.status(400).json({ success: false, error: 'Name, phone and message are required' });
        }
        if (!/^[+\d][\d\s-]{6,18}$/.test(phone)) {
            return res.status(400).json({ success: false, error: 'Please enter a valid phone number' });
        }
        if (email && !/^\S+@\S+\.\S+$/.test(email)) {
            return res.status(400).json({ success: false, error: 'Please enter a valid email' });
        }

        await BusinessEnquiry.create({ business: business._id, sender: req.user._id, name, phone, email, message, item });

        return res.status(201).json({ success: true, message: 'Your enquiry has been sent to the business.' });
    } catch (err) {
        return res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Enquiries received by the logged in business
// @route   GET /api/business/me/enquiries
// @access  Private (business)
exports.getMyEnquiries = async (req, res) => {
    try {
        const enquiries = await BusinessEnquiry.find({ business: req.user.id })
            .sort({ createdAt: -1 })
            .limit(500)
            .lean();
        const unread = enquiries.filter((e) => !e.isRead).length;
        return res.status(200).json({ success: true, count: enquiries.length, unread, data: enquiries });
    } catch (err) {
        return res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Mark one enquiry as read
// @route   PUT /api/business/me/enquiries/:enquiryId/read
// @access  Private (business)
exports.markEnquiryRead = async (req, res) => {
    try {
        const enquiry = await BusinessEnquiry.findOneAndUpdate(
            { _id: req.params.enquiryId, business: req.user.id },
            { isRead: true },
            { new: true }
        );
        if (!enquiry) {
            return res.status(404).json({ success: false, error: 'Enquiry not found' });
        }
        return res.status(200).json({ success: true, data: enquiry });
    } catch (err) {
        return res.status(400).json({ success: false, error: err.message });
    }
};
