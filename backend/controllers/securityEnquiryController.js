const SecurityProductEnquiry = require('../models/SecurityProductEnquiry');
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

const PRODUCT_LABEL = {
  counterguard: 'Pincode Partner CounterGuard',
  watchguard: 'Pincode Partner WatchGuard',
  both: 'Pincode Partner CounterGuard + Pincode Partner WatchGuard',
  unsure: 'Pincode Partner CounterGuard / WatchGuard'
};

// Product pages: an enquiry about "both" or "not sure" shows up in BOTH product lists so nothing is missed.
const PRODUCT_FILTER = {
  counterguard: ['counterguard', 'both', 'unsure'],
  watchguard: ['watchguard', 'both', 'unsure']
};

const confirmationHtml = (doc) => `
<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
  <div style="background:#0066FF;color:#fff;padding:20px 24px"><h2 style="margin:0">Pincode Partner</h2></div>
  <div style="padding:24px;color:#334155;font-size:15px;line-height:1.6">
    <p>Hi ${esc(doc.name)},</p>
    <p>Thank you for your interest in <b>${esc(PRODUCT_LABEL[doc.product])}</b>. We have received your enquiry.</p>
    <p>Pricing is different for each product and shop, so our team will contact you on <b>${esc(doc.phone)}</b> with the pricing and details.</p>
    <p style="margin-top:24px">Regards,<br/>Team Pincode Partner<br/><a href="mailto:contact@digitalbookofindia.com">contact@digitalbookofindia.com</a></p>
  </div>
</div>`;

// @route POST /api/security-enquiries  (public)
exports.submitEnquiry = async (req, res) => {
  try {
    const b = req.body || {};
    // honeypot: a real visitor never fills these
    if (b.fax || b.website) return res.status(200).json({ success: true, message: 'Submitted successfully.' });

    const product = ['counterguard', 'watchguard', 'both', 'unsure'].includes(b.product) ? b.product : 'unsure';
    const doc = {
      product,
      name: str(b.name, 200),
      phone: str(b.phone, 30),
      email: str(b.email, 200),
      shop: str(b.shop, 300),
      question: str(b.question, 2000),
      source: str(b.source, 60) || 'website'
    };

    if (doc.name.length < 2) return res.status(400).json({ success: false, error: 'Please enter your name' });
    const phone = normalizePhone(doc.phone);
    if (!phone) return res.status(400).json({ success: false, error: 'Please enter a valid 10-digit mobile number' });
    doc.phone = phone;
    if (!EMAIL_RE.test(doc.email)) return res.status(400).json({ success: false, error: 'Please enter a valid email address' });

    const enquiry = await SecurityProductEnquiry.create(doc);

    try {
      await sendNotification({
        role: 'admin',
        adminId: 'all',
        title: `🔒 New ${PRODUCT_LABEL[product]} enquiry`,
        message: `"${doc.name}" (${doc.phone})${doc.shop ? ` — ${doc.shop}` : ''} asked about ${PRODUCT_LABEL[product]}.`,
        type: 'System',
        data: { enquiryId: enquiry._id, product }
      });
    } catch (e) {
      console.error('[SECURITY ENQUIRY] Notification failed:', e.message);
    }

    // Confirmation email to the customer (non-blocking)
    sendEmail({
      email: doc.email,
      subject: `We received your ${PRODUCT_LABEL[product]} enquiry - Pincode Partner`,
      html: confirmationHtml(doc)
    }).catch((e) => console.error('[SECURITY ENQUIRY] Confirmation email failed:', e.message));

    res.status(201).json({ success: true, message: 'Submitted successfully.' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @route GET /api/security-enquiries?product=counterguard|watchguard  (admin)
exports.getEnquiries = async (req, res) => {
  try {
    const q = {};
    if (PRODUCT_FILTER[req.query.product]) q.product = { $in: PRODUCT_FILTER[req.query.product] };
    const data = await SecurityProductEnquiry.find(q).sort('-createdAt').limit(1000);
    res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @route GET /api/security-enquiries/counts  (admin) — number of NEW enquiries per product, for the sidebar
exports.getCounts = async (req, res) => {
  try {
    const rows = await SecurityProductEnquiry.aggregate([
      { $match: { status: 'new' } },
      { $group: { _id: '$product', n: { $sum: 1 } } }
    ]);
    const by = Object.fromEntries(rows.map((r) => [r._id, r.n]));
    const both = (by.both || 0) + (by.unsure || 0);
    res.status(200).json({
      success: true,
      data: { counterguard: (by.counterguard || 0) + both, watchguard: (by.watchguard || 0) + both }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @route PATCH /api/security-enquiries/:id  (admin) — update status
exports.updateStatus = async (req, res) => {
  try {
    const status = req.body && req.body.status;
    if (!['new', 'contacted', 'closed'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }
    const doc = await SecurityProductEnquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!doc) return res.status(404).json({ success: false, error: 'Not found' });
    res.status(200).json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @route DELETE /api/security-enquiries/:id  (admin)
exports.deleteEnquiry = async (req, res) => {
  try {
    const doc = await SecurityProductEnquiry.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ success: false, error: 'Not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
