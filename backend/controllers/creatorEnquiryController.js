const CreatorEnquiry = require('../models/CreatorEnquiry');
const { sendNotification } = require('../utils/notificationService');
const sendEmail = require('../utils/sendEmail');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Indian mobile: optional +91 / 91 / 0, then 10 digits starting 6-9
const normalizePhone = (v) => {
  const digits = String(v || '').replace(/[\s-]/g, '').replace(/^(\+91|91|0)/, '');
  return /^[6-9][0-9]{9}$/.test(digits) ? digits : null;
};
const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PLATFORMS = ['youtube', 'instagram', 'facebook', 'x', 'linkedin', 'other'];
const PLATFORM_LABEL = { youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook', x: 'X', linkedin: 'LinkedIn', other: 'Other' };

const confirmationHtml = (doc) => `
<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
  <div style="background:#6d28d9;color:#fff;padding:20px 24px"><h2 style="margin:0">Pincode Partner Creator Studio</h2></div>
  <div style="padding:24px;color:#334155;font-size:15px;line-height:1.6">
    <p>Hi ${esc(doc.name)},</p>
    <p>Thank you for your interest in collaborating with Pincode Partner. We have received your enquiry.</p>
    <p>Our team will get back to you on <b>${esc(doc.phone)}</b> or at this email address.</p>
    <p style="margin-top:24px">Regards,<br/>Team Pincode Partner<br/><a href="mailto:contact@digitalbookofindia.com">contact@digitalbookofindia.com</a></p>
  </div>
</div>`;

// @route POST /api/creator-enquiries  (public)
exports.submitEnquiry = async (req, res) => {
  try {
    const b = req.body || {};
    // honeypot: a real visitor never fills these
    if (b.fax || b.website) return res.status(200).json({ success: true, message: 'Submitted successfully.' });

    const doc = {
      name: str(b.name, 200),
      phone: str(b.phone, 30),
      email: str(b.email, 200),
      platform: PLATFORMS.includes(b.platform) ? b.platform : 'other',
      channelLink: str(b.channelLink, 500),
      message: str(b.message, 2000)
    };

    if (doc.name.length < 2) return res.status(400).json({ success: false, error: 'Please enter your name' });
    const phone = normalizePhone(doc.phone);
    if (!phone) return res.status(400).json({ success: false, error: 'Please enter a valid 10-digit mobile number' });
    doc.phone = phone;
    if (!EMAIL_RE.test(doc.email)) return res.status(400).json({ success: false, error: 'Please enter a valid email address' });
    if (doc.channelLink && !/^https?:\/\//i.test(doc.channelLink)) doc.channelLink = `https://${doc.channelLink}`;

    const enquiry = await CreatorEnquiry.create(doc);

    try {
      await sendNotification({
        role: 'admin',
        adminId: 'all',
        title: '🎬 New Creator Studio enquiry',
        message: `"${doc.name}" (${doc.phone}) wants to collaborate. Channel: ${PLATFORM_LABEL[doc.platform]}.`,
        type: 'System',
        data: { enquiryId: enquiry._id }
      });
    } catch (e) {
      console.error('[CREATOR ENQUIRY] Notification failed:', e.message);
    }

    // Confirmation email to the creator (non-blocking)
    sendEmail({
      email: doc.email,
      subject: 'We received your Pincode Partner Creator Studio enquiry - Pincode Partner',
      html: confirmationHtml(doc)
    }).catch((e) => console.error('[CREATOR ENQUIRY] Confirmation email failed:', e.message));

    res.status(201).json({ success: true, message: 'Submitted successfully.' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @route GET /api/creator-enquiries  (admin)
exports.getEnquiries = async (req, res) => {
  try {
    const data = await CreatorEnquiry.find({}).sort('-createdAt').limit(1000);
    res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @route PATCH /api/creator-enquiries/:id  (admin) — update status
exports.updateStatus = async (req, res) => {
  try {
    const status = req.body && req.body.status;
    if (!['new', 'contacted', 'closed'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }
    const doc = await CreatorEnquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!doc) return res.status(404).json({ success: false, error: 'Not found' });
    res.status(200).json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @route DELETE /api/creator-enquiries/:id  (admin)
exports.deleteEnquiry = async (req, res) => {
  try {
    const doc = await CreatorEnquiry.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ success: false, error: 'Not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
