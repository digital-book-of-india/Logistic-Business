const FranchiseEnquiry = require('../models/FranchiseEnquiry');
const { sendNotification } = require('../utils/notificationService');
const sendEmail = require('../utils/sendEmail');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Indian mobile: optional +91 / 91 / 0, then 10 digits starting 6-9
const normalizePhone = (v) => {
  const digits = String(v).replace(/[\s-]/g, '').replace(/^(\+91|91|0)/, '');
  return /^[6-9][0-9]{9}$/.test(digits) ? digits : null;
};

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const buildConfirmationHtml = (doc) => `
<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
  <div style="background:#0066FF;color:#fff;padding:20px 24px"><h2 style="margin:0">Digital Book of India Franchise</h2></div>
  <div style="padding:24px;color:#334155;font-size:15px;line-height:1.6">
    <p>Hi ${esc(doc.name)},</p>
    <p>Thank you for your interest in the <b>${esc(doc.plan || 'DBI Franchise')}</b>. We have received your details for pincode <b>${esc(doc.pincode)}</b> (${esc(doc.city)}, ${esc(doc.state)}).</p>
    <p>Our franchise team will call you shortly to discuss the next steps. If you have a question in the meantime, call or WhatsApp us on <b>+91 98180 73779</b>.</p>
    <p style="margin-top:24px">Regards,<br/>Team Digital Book of India</p>
  </div>
</div>`;

const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// @route POST /api/franchise-enquiries  (public)
exports.submitEnquiry = async (req, res) => {
  try {
    const b = req.body || {};
    const doc = {
      type: b.type === 'questionnaire' ? 'questionnaire' : 'application',
      name: str(b.name, 200),
      phone: str(b.phone, 50),
      email: str(b.email, 200),
      city: str(b.city, 200),
      pincode: str(b.pincode, 6),
      state: str(b.state, 100),
      presencePincodes: str(b.presencePincodes, 200),
      vision: str(b.vision, 1500),
      plan: str(b.plan, 200)
    };

    if (!doc.name || !doc.phone || !doc.email || !doc.city) {
      return res.status(400).json({ success: false, error: 'Please provide name, phone, email and city' });
    }
    if (!EMAIL_RE.test(doc.email)) {
      return res.status(400).json({ success: false, error: 'Please provide a valid email address' });
    }
    const phone = normalizePhone(doc.phone);
    if (!phone) {
      return res.status(400).json({ success: false, error: 'Please provide a valid 10-digit mobile number' });
    }
    doc.phone = phone;
    if (!doc.presencePincodes) {
      return res.status(400).json({ success: false, error: 'Please tell us the pincodes where you have presence' });
    }
    if (doc.vision.length < 20) {
      return res.status(400).json({ success: false, error: 'Please tell us about your vision (at least 20 characters)' });
    }
    if (!doc.state) {
      return res.status(400).json({ success: false, error: 'Please select your state' });
    }
    if (!/^[1-9][0-9]{5}$/.test(doc.pincode)) {
      return res.status(400).json({ success: false, error: 'Please provide a valid 6-digit pincode' });
    }

    if (doc.type === 'questionnaire') {
      doc.answers = (Array.isArray(b.answers) ? b.answers : [])
        .slice(0, 30)
        .map((a) => ({ question: str(a && a.question, 300), answer: str(a && a.answer, 1500) }))
        .filter((a) => a.question && a.answer);
    } else {
      doc.experience = str(b.experience, 200);
      doc.hearAboutUs = str(b.hearAboutUs, 200);
      doc.message = str(b.message, 1500);
    }

    const enquiry = await FranchiseEnquiry.create(doc);

    try {
      await sendNotification({
        role: 'admin',
        adminId: 'all',
        title: '🏪 New Franchise Enquiry',
        message: `"${doc.name}" from "${doc.city}" (${doc.pincode}) — ${doc.plan || 'Franchise'}.`,
        type: 'System',
        data: { enquiryId: enquiry._id }
      });
    } catch (e) {
      console.error('[FRANCHISE ENQUIRY] Notification failed:', e.message);
    }

    // Confirmation email to the applicant (non-blocking)
    sendEmail({
      email: doc.email,
      subject: 'We received your franchise enquiry - Digital Book of India',
      html: buildConfirmationHtml(doc)
    }).catch((e) => console.error('[FRANCHISE ENQUIRY] Confirmation email failed:', e.message));

    res.status(201).json({ success: true, message: 'Submitted successfully.' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @route GET /api/franchise-enquiries  (admin)
exports.getEnquiries = async (req, res) => {
  try {
    const data = await FranchiseEnquiry.find().sort('-createdAt');
    res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @route PATCH /api/franchise-enquiries/:id  (admin) — update status
exports.updateStatus = async (req, res) => {
  try {
    const status = req.body && req.body.status;
    if (!['new', 'contacted', 'closed'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }
    const doc = await FranchiseEnquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!doc) return res.status(404).json({ success: false, error: 'Not found' });
    res.status(200).json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @route DELETE /api/franchise-enquiries/:id  (admin)
exports.deleteEnquiry = async (req, res) => {
  try {
    const doc = await FranchiseEnquiry.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ success: false, error: 'Not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
