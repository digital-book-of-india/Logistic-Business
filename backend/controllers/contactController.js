const Contact = require('../models/Contact');
const sendEmail = require('../utils/sendEmail');

// ─── Email Template ───────────────────────────────────────────────────────────
const getContactThankYouEmail = ({ name, subject, message }) => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0f172a;font-family:'Segoe UI',sans-serif;color:#ffffff;">
  <div style="max-width:600px;margin:40px auto;background:#1e293b;border:1px solid #334155;border-radius:24px;overflow:hidden;padding:40px;">

    <div style="text-align:center;margin-bottom:30px;">
      <h1 style="color:#10b981;margin:0;font-size:28px;">📩 Message Received!</h1>
      <p style="color:#94a3b8;margin-top:8px;font-size:14px;">Pincode Partner — Support Team</p>
    </div>

    <p style="font-size:16px;line-height:1.7;color:rgba(255,255,255,0.85);">Dear <strong>${name}</strong>,</p>

    <p style="font-size:15px;line-height:1.7;color:rgba(255,255,255,0.7);">
      Thank you for reaching out to us! We have successfully received your message and our team will get back to you as soon as possible.
    </p>

    <div style="background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.2);border-radius:16px;padding:20px;margin:24px 0;">
      <p style="margin:0 0 8px;font-size:12px;color:#6ee7b7;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Your Message Summary</p>
      <p style="margin:0 0 4px;font-size:13px;color:#94a3b8;"><strong style="color:#e2e8f0;">Subject:</strong> ${subject || 'General Enquiry'}</p>
      <p style="margin:4px 0 0;font-size:13px;color:#94a3b8;"><strong style="color:#e2e8f0;">Message:</strong> ${message?.substring(0, 200)}${message?.length > 200 ? '...' : ''}</p>
    </div>

    <div style="background:#0f172a;border-radius:16px;padding:20px;margin:24px 0;">
      <p style="margin:0 0 12px;font-size:13px;font-weight:bold;color:#e2e8f0;">What happens next?</p>
      <div style="display:flex;align-items:flex-start;margin-bottom:10px;">
        <span style="color:#10b981;margin-right:10px;font-size:16px;">📋</span>
        <p style="margin:0;font-size:13px;color:#94a3b8;">Our support team reviews all messages within <strong style="color:#e2e8f0;">24–48 working hours</strong>.</p>
      </div>
      <div style="display:flex;align-items:flex-start;margin-bottom:10px;">
        <span style="color:#10b981;margin-right:10px;font-size:16px;">📞</span>
        <p style="margin:0;font-size:13px;color:#94a3b8;">For urgent matters, you can call us at <strong style="color:#10b981;">+91-XXXXXXXXXX</strong>.</p>
      </div>
      <div style="display:flex;align-items:flex-start;">
        <span style="color:#10b981;margin-right:10px;font-size:16px;">✉️</span>
        <p style="margin:0;font-size:13px;color:#94a3b8;">You can also reply to this email and we will respond directly.</p>
      </div>
    </div>

    <p style="font-size:14px;line-height:1.7;color:rgba(255,255,255,0.6);">
      We appreciate you taking the time to contact us. Your queries and feedback help us serve you better. 
      We look forward to assisting you!
    </p>

    <div style="text-align:center;margin:32px 0 16px;">
      <a href="https://pincodepartner.com" 
         style="background:#10b981;color:#ffffff;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:bold;font-size:14px;display:inline-block;">
        Visit Our Website
      </a>
    </div>

    <p style="color:#475569;font-size:12px;text-align:center;margin-top:24px;">
      Warm Regards,<br/>
      <strong style="color:#94a3b8;">The Pincode Partner Support Team</strong><br/>
      Digital Book of India Private Limited
    </p>
    <p style="color:#334155;font-size:11px;text-align:center;">
      © 2025 Pincode Partner. All rights reserved.
    </p>
  </div>
</body>
</html>`;

// ─── Controllers ──────────────────────────────────────────────────────────────

// @desc    Submit contact form (public — no login required)
// @route   POST /api/contact
// @access  Public
exports.submitContact = async (req, res, next) => {
  try {
    const { name, email, subject, message, phone, fax, website } = req.body;
    const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;

    // --- SPAM PROTECTION (HONEYPOT) ---
    if (fax || website) {
      console.warn(`[SPAM] Bot detected from IP: ${ip} (Honeypot filled)`);
      return res.status(200).json({
        success: true,
        message: 'Your message has been received. We will get back to you within 24-48 hours.'
      });
    }

    // --- SPAM PROTECTION (BASIC RATE LIMITING) ---
    // Check if same IP has submitted many times recently
    const recentSubmissions = await Contact.countDocuments({
        createdAt: { $gt: new Date(Date.now() - 10 * 60 * 1000) } // last 10 mins
    });
    if (recentSubmissions > 20) { // Global limit to prevent flood
        console.warn(`[SPAM] Global rate limit hit for contact form`);
        return res.status(429).json({ success: false, error: 'Too many requests. Please try again later.' });
    }

    // Basic validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and message are required.'
      });
    }

    const contactData = {
        name,
        email,
        subject,
        message,
        phone,
        submittedBy: req.user ? req.user._id : undefined,
        submittedByModel: req.user && req.user.constructor ? req.user.constructor.modelName : undefined
    };

    const contact = await Contact.create(contactData);
    
    // --- SEND THANK YOU EMAIL TO SENDER ---
    if (email !== 'healthprobe@digitalbookofindia.com') {
        try {
          await sendEmail({
            email,
            subject: `We've Received Your Message — Pincode Partner Support`,
            html: getContactThankYouEmail({ name, subject, message })
          });
        } catch (mailErr) {
          console.error('[CONTACT] Thank-you email failed:', mailErr.message);
        }

        // --- NOTIFY ADMINS ---
        try {
          const { sendNotification } = require('../utils/notificationService');
          await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: '📩 New Contact Message',
            message: `New message from "${name}" — Subject: ${subject || 'General Enquiry'}`,
            type: 'Support',
            data: { contactId: contact._id }
          });
        } catch (notifErr) {
          console.error('[CONTACT] Notification failed:', notifErr.message);
        }
    }

    res.status(201).json({
      success: true,
      message: 'Your message has been received. We will get back to you within 24-48 hours.',
      data: contact
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get all contact messages
// @route   GET /api/contact
// @access  Private (Admin)
exports.getContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find().sort('-createdAt');

    res.status(200).json({
      success: true,
      data: contacts
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Delete contact message
// @route   DELETE /api/contact/:id
// @access  Private (Admin)
exports.deleteContact = async (req, res, next) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact message not found'
      });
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
