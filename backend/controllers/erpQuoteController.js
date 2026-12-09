const ErpQuoteRequest = require('../models/ErpQuoteRequest');
const sendEmail = require('../utils/sendEmail');

// How long a duplicate email/phone submission is ignored for (avoids double entries + double owner emails
// when someone double-clicks submit or resubmits the form by mistake).
const DUPLICATE_WINDOW_MS = 30 * 60 * 1000; // 30 minutes

// ─── Email Template (sent to the owner/admin) ──────────────────────────────────
const getOwnerNotificationEmail = ({ fullName, companyName, email, phone, businessCategory, businessLocation, teamSize, erpRequirements, message }) => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0f172a;font-family:'Segoe UI',sans-serif;color:#ffffff;">
  <div style="max-width:600px;margin:40px auto;background:#1e293b;border:1px solid #334155;border-radius:24px;overflow:hidden;padding:40px;">

    <div style="text-align:center;margin-bottom:30px;">
      <h1 style="color:#1d4ed8;margin:0;font-size:26px;">🧾 New ERP Quote Request</h1>
      <p style="color:#94a3b8;margin-top:8px;font-size:14px;">Pincode Partner — Mapping Plans</p>
    </div>

    <div style="background:rgba(29,78,216,0.08);border:1px solid rgba(29,78,216,0.25);border-radius:16px;padding:20px;margin:0 0 20px;">
      <p style="margin:0 0 6px;font-size:12px;color:#93c5fd;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Contact Details</p>
      <p style="margin:4px 0;font-size:14px;color:#e2e8f0;"><strong>Name:</strong> ${fullName}</p>
      <p style="margin:4px 0;font-size:14px;color:#e2e8f0;"><strong>Company:</strong> ${companyName || '—'}</p>
      <p style="margin:4px 0;font-size:14px;color:#e2e8f0;"><strong>Email:</strong> ${email}</p>
      <p style="margin:4px 0;font-size:14px;color:#e2e8f0;"><strong>Mobile:</strong> ${phone}</p>
    </div>

    <div style="background:#0f172a;border-radius:16px;padding:20px;margin:0 0 20px;">
      <p style="margin:0 0 6px;font-size:12px;color:#93c5fd;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Business Details</p>
      <p style="margin:4px 0;font-size:14px;color:#94a3b8;"><strong style="color:#e2e8f0;">Category:</strong> ${businessCategory || '—'}</p>
      <p style="margin:4px 0;font-size:14px;color:#94a3b8;"><strong style="color:#e2e8f0;">Location:</strong> ${businessLocation || '—'}</p>
      <p style="margin:4px 0;font-size:14px;color:#94a3b8;"><strong style="color:#e2e8f0;">Users / Employees:</strong> ${teamSize || '—'}</p>
    </div>

    <div style="background:#0f172a;border-radius:16px;padding:20px;margin:0 0 20px;">
      <p style="margin:0 0 6px;font-size:12px;color:#93c5fd;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">ERP Requirements</p>
      <p style="margin:0;font-size:14px;color:#94a3b8;white-space:pre-wrap;">${erpRequirements || '—'}</p>
    </div>

    ${message ? `
    <div style="background:#0f172a;border-radius:16px;padding:20px;margin:0 0 20px;">
      <p style="margin:0 0 6px;font-size:12px;color:#93c5fd;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Additional Message</p>
      <p style="margin:0;font-size:14px;color:#94a3b8;white-space:pre-wrap;">${message}</p>
    </div>` : ''}

    <p style="color:#475569;font-size:12px;text-align:center;margin-top:24px;">
      This request was submitted from the Mapping Plans page on pincodepartner.com.
    </p>
  </div>
</body>
</html>`;

// ─── Controllers ──────────────────────────────────────────────────────────────

// @desc    Submit an ERP quote request (public — no login required)
// @route   POST /api/erp-quotes
// @access  Public
exports.submitErpQuote = async (req, res) => {
    try {
        const {
            fullName, companyName, email, phone,
            businessCategory, businessLocation, teamSize,
            erpRequirements, message, fax, website
        } = req.body;
        const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;

        // --- SPAM PROTECTION (HONEYPOT) ---
        if (fax || website) {
            console.warn(`[ERP QUOTE] Bot detected from IP: ${ip} (Honeypot filled)`);
            return res.status(200).json({
                success: true,
                message: 'Your request has been received. Our team will contact you shortly.'
            });
        }

        // --- VALIDATION ---
        if (!fullName || !email || !phone) {
            return res.status(400).json({
                success: false,
                error: 'Full name, email, and mobile number are required.'
            });
        }
        const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
        }
        const digitsOnly = String(phone).replace(/\D/g, '');
        if (digitsOnly.length < 10) {
            return res.status(400).json({ success: false, error: 'Please provide a valid mobile number.' });
        }

        // --- DUPLICATE SUBMISSION CHECK ---
        const duplicate = await ErpQuoteRequest.findOne({
            email: String(email).toLowerCase().trim(),
            phone,
            createdAt: { $gt: new Date(Date.now() - DUPLICATE_WINDOW_MS) }
        });
        if (duplicate) {
            return res.status(200).json({
                success: true,
                message: 'We already have your request. Our team will contact you shortly.',
                data: duplicate
            });
        }

        // --- BASIC RATE LIMITING (GLOBAL) ---
        const recentSubmissions = await ErpQuoteRequest.countDocuments({
            createdAt: { $gt: new Date(Date.now() - 10 * 60 * 1000) }
        });
        if (recentSubmissions > 20) {
            console.warn('[ERP QUOTE] Global rate limit hit');
            return res.status(429).json({ success: false, error: 'Too many requests. Please try again later.' });
        }

        const quote = await ErpQuoteRequest.create({
            fullName, companyName, email, phone,
            businessCategory, businessLocation, teamSize,
            erpRequirements, message, ip
        });

        // --- NOTIFY OWNER BY EMAIL ---
        const ownerEmail = process.env.ERP_QUOTE_EMAIL;
        if (ownerEmail) {
            try {
                await sendEmail({
                    email: ownerEmail,
                    subject: `New ERP Quote Request — ${fullName}${companyName ? ` (${companyName})` : ''}`,
                    html: getOwnerNotificationEmail({ fullName, companyName, email, phone, businessCategory, businessLocation, teamSize, erpRequirements, message })
                });
            } catch (mailErr) {
                console.error('[ERP QUOTE] Owner notification email failed:', mailErr.message);
            }
        } else {
            console.warn('[ERP QUOTE] ERP_QUOTE_EMAIL is not set — skipping owner notification email.');
        }

        // --- IN-APP ADMIN NOTIFICATION ---
        try {
            const { sendNotification } = require('../utils/notificationService');
            await sendNotification({
                role: 'admin',
                adminId: 'all',
                title: '🧾 New ERP Quote Request',
                message: `"${fullName}"${companyName ? ` from "${companyName}"` : ''} requested an ERP quote.`,
                type: 'System',
                data: { quoteId: quote._id }
            });
        } catch (notifErr) {
            console.error('[ERP QUOTE] Notification failed:', notifErr.message);
        }

        res.status(201).json({
            success: true,
            message: 'Your request has been received. Our team will contact you shortly.',
            data: quote
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message
        });
    }
};

// @desc    Get all ERP quote requests
// @route   GET /api/erp-quotes
// @access  Private (Admin)
exports.getErpQuotes = async (req, res) => {
    try {
        const quotes = await ErpQuoteRequest.find().sort('-createdAt');
        res.status(200).json({
            success: true,
            count: quotes.length,
            data: quotes
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// @desc    Delete an ERP quote request
// @route   DELETE /api/erp-quotes/:id
// @access  Private (Admin)
exports.deleteErpQuote = async (req, res) => {
    try {
        const quote = await ErpQuoteRequest.findByIdAndDelete(req.params.id);
        if (!quote) {
            return res.status(404).json({ success: false, error: 'ERP quote request not found' });
        }
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message
        });
    }
};
