const Testimonial = require('../models/Testimonial');
const sendEmail = require('../utils/sendEmail');

// ─── Email Templates ──────────────────────────────────────────────────────────

const getReviewThankYouEmail = ({ name, rating, quote }) => {
    const isNegative = rating <= 2;
    const subject = isNegative
        ? `We're Sorry to Hear That, ${name} 🙏`
        : `Thank You for Your Review, ${name}! ⭐`;

    const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0f172a;font-family:'Segoe UI',sans-serif;color:#ffffff;">
  <div style="max-width:600px;margin:40px auto;background:#1e293b;border:1px solid #334155;border-radius:24px;overflow:hidden;padding:40px;">
    
    <div style="text-align:center;margin-bottom:30px;">
      <h1 style="color:${isNegative ? '#f59e0b' : '#10b981'};margin:0;font-size:28px;">
        ${isNegative ? '🙏 We Hear You' : '⭐ Thank You!'}
      </h1>
      <p style="color:#94a3b8;margin-top:8px;font-size:14px;">Digital Book of India</p>
    </div>

    <p style="font-size:16px;line-height:1.7;color:rgba(255,255,255,0.85);">Dear <strong>${name}</strong>,</p>

    ${isNegative ? `
    <p style="font-size:15px;line-height:1.7;color:rgba(255,255,255,0.7);">
      We sincerely apologize for any inconvenience or dissatisfaction you experienced. 
      Your feedback means the world to us, and we take every concern seriously.
    </p>
    <p style="font-size:15px;line-height:1.7;color:rgba(255,255,255,0.7);">
      Our team will personally review your feedback and work to resolve any issues as quickly as possible.
      We are committed to improving and making your experience better.
    </p>
    <div style="background:rgba(245,158,11,0.1);border-left:4px solid #f59e0b;border-radius:8px;padding:16px;margin:20px 0;">
      <p style="margin:0;font-size:13px;color:#fbbf24;">
        <strong>Your Feedback:</strong> "${quote}"
      </p>
    </div>
    <p style="font-size:15px;color:rgba(255,255,255,0.7);">
      Thank you for taking the time to share your honest feedback. 
      We promise to do better. 🙏
    </p>
    ` : `
    <p style="font-size:15px;line-height:1.7;color:rgba(255,255,255,0.7);">
      Thank you so much for taking the time to share your experience with us! 
      Your kind words truly mean a lot to our entire team.
    </p>
    <div style="background:rgba(16,185,129,0.1);border-left:4px solid #10b981;border-radius:8px;padding:16px;margin:20px 0;">
      <p style="margin:0;font-size:13px;color:#6ee7b7;">
        <strong>Your Review:</strong> "${quote}"
      </p>
    </div>
    <p style="font-size:15px;color:rgba(255,255,255,0.7);">
      Your review helps other businesses and users discover and trust our platform. 
      We are grateful to have you as part of the Digital Book of India community! 🌟
    </p>
    `}

    <div style="background:#0f172a;border-radius:16px;padding:20px;margin:24px 0;text-align:center;">
      <p style="margin:0;font-size:13px;color:#64748b;">Your review is currently under moderation.</p>
      <p style="margin:4px 0 0;font-size:13px;color:#64748b;">It will be published once approved by our team (within 24 hours).</p>
    </div>

    <div style="text-align:center;margin-top:32px;">
      <a href="https://digitalbookofindia.com" 
         style="background:#10b981;color:#ffffff;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:bold;font-size:14px;display:inline-block;">
        Visit Digital Book of India
      </a>
    </div>

    <p style="color:#475569;font-size:12px;text-align:center;margin-top:32px;">
      © 2025 Digital Book of India Private Limited. All rights reserved.
    </p>
  </div>
</body>
</html>`;

    return { subject, html };
};

// ─── Controllers ──────────────────────────────────────────────────────────────

// @desc    Get all testimonials
// @route   GET /api/testimonials
// @access  Public
exports.getTestimonials = async (req, res) => {
    try {
        let query = { isActive: true };
        
        if (req.query.all === 'true') {
            query = {}; // fetch all for admin
        }

        // Pagination
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const startIndex = (page - 1) * limit;
        const total = await Testimonial.countDocuments(query);

        const testimonials = await Testimonial.find(query)
            .sort({ createdAt: -1 })
            .skip(startIndex)
            .limit(limit);

        res.status(200).json({
            success: true,
            count: testimonials.length,
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit)
            },
            data: testimonials
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get single testimonial
// @route   GET /api/testimonials/:id
// @access  Public
exports.getTestimonial = async (req, res) => {
    try {
        const testimonial = await Testimonial.findById(req.params.id);

        if (!testimonial) {
            return res.status(404).json({ success: false, error: 'Testimonial not found' });
        }

        res.status(200).json({
            success: true,
            data: testimonial
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Create testimonial (Submit Review) — requires login, 1 per user
// @route   POST /api/testimonials
// @access  Private (any logged-in user: Business or User)
exports.createTestimonial = async (req, res) => {
    try {
        const { name, rating, quote, website, fax } = req.body;
        const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;

        // --- SPAM PROTECTION (HONEYPOT) ---
        if (website || fax) {
            console.warn(`[SPAM] Bot detected from IP: ${ip} (Honeypot filled in review)`);
            return res.status(201).json({ success: true, data: { name: 'Moderating...' } });
        }

        const userId = req.user._id;
        const userModel = req.user.constructor.modelName; // 'Business' or 'User'
        const userEmail = req.user.officialEmailAddress || req.user.email;

        // --- ONE REVIEW PER USER ENFORCEMENT ---
        const existing = await Testimonial.findOne({
            $or: [
                { submittedBy: userId },
                { submittedByEmail: userEmail }
            ]
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                error: 'You have already submitted a review. Only one review per account is allowed.'
            });
        }

        // Build testimonial data
        const testimonialData = {
            ...req.body,
            // Auto-fill name & email from logged-in user if not provided
            name: req.body.name || req.user.businessName || req.user.name || 'Anonymous',
            email: req.body.email || userEmail,
            submittedBy: userId,
            submittedByModel: userModel === 'Business' || userModel === 'User' ? userModel : 'User',
            submittedByEmail: userEmail,
        };

        const testimonial = await Testimonial.create(testimonialData);

        // --- SEND THANK YOU EMAIL ---
        try {
            const { subject, html } = getReviewThankYouEmail({
                name: testimonialData.name,
                rating: testimonialData.rating || 5,
                quote: testimonialData.quote
            });
            await sendEmail({ email: userEmail, subject, html });
        } catch (mailErr) {
            console.error('[TESTIMONIAL] Email send failed:', mailErr.message);
        }

        // --- NOTIFY ADMINS ---
        try {
            const { sendNotification } = require('../utils/notificationService');
            const stars = '⭐'.repeat(testimonialData.rating || 5);
            await sendNotification({
                role: 'admin',
                adminId: 'all',
                title: `New Review ${stars}`,
                message: `"${testimonialData.name}" left a ${testimonialData.rating || 5}-star review. Status: Pending moderation.`,
                type: 'Audit',
                data: { testimonialId: testimonial._id }
            });
        } catch (notifErr) {
            console.error('[TESTIMONIAL] Notification failed:', notifErr.message);
        }

        res.status(201).json({ success: true, data: testimonial });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Update testimonial
// @route   PUT /api/testimonials/:id
// @access  Private/Admin
exports.updateTestimonial = async (req, res) => {
    try {
        let testimonial = await Testimonial.findById(req.params.id);

        if (!testimonial) {
            return res.status(404).json({ success: false, error: 'Testimonial not found' });
        }

        testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: testimonial });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Delete testimonial
// @route   DELETE /api/testimonials/:id
// @access  Private/Admin
exports.deleteTestimonial = async (req, res) => {
    try {
        const testimonial = await Testimonial.findById(req.params.id);

        if (!testimonial) {
            return res.status(404).json({ success: false, error: 'Testimonial not found' });
        }

        await testimonial.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
