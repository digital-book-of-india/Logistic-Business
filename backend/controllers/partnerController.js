const crypto = require('crypto');
const Partner = require('../models/Partner');
const Business = require('../models/Business');
const SupportTicket = require('../models/SupportTicket');
const OTP = require('../models/OTP');
const PhoneOTP = require('../models/PhoneOTP');
const WithdrawalRequest = require('../models/WithdrawalRequest');
const sendEmail = require('../utils/sendEmail');
const bcrypt = require('bcryptjs');
const { getOTPTemplate } = require('../utils/emailTemplates');
const { sendPushNotification } = require('../utils/pushHelper');

// ─── Helper: Generate random password ────────────────────────────────────────
const generatePassword = () => {
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const nums = '0123456789';
    const special = '!@#$%^&*';
    const all = upper + lower + nums + special;
    let pass = '';
    pass += upper[Math.floor(Math.random() * upper.length)];
    pass += nums[Math.floor(Math.random() * nums.length)];
    pass += special[Math.floor(Math.random() * special.length)];
    for (let i = 3; i < 12; i++) {
        pass += all[Math.floor(Math.random() * all.length)];
    }
    return pass.split('').sort(() => Math.random() - 0.5).join('');
};

const handleBusinessFiles = (req, existingData = {}) => {
    const businessData = { ...existingData };
    if (req.files) {
        const singleFields = ['ownerIdentityProof', 'establishmentProof', 'coverImage', 'bannerImage', 'aadhaarCard'];
        singleFields.forEach(field => {
            if (req.files[field]) {
                businessData[field] = req.files[field][0].path.replace(/\\/g, '/');
            }
        });
        
        ['gallery', 'catalog'].forEach(field => {
            let currentItems = [];
            const existingField = field === 'gallery' ? 'existingGallery' : 'existingCatalog';
            if (req.body[existingField]) {
                try { currentItems = JSON.parse(req.body[existingField]); } catch (e) { currentItems = []; }
            }
            if (req.files[field]) {
                const newItems = req.files[field].map(file => file.path.replace(/\\/g, '/'));
                businessData[field] = [...currentItems, ...newItems];
            } else if (req.body[existingField]) {
                businessData[field] = currentItems;
            }
        });
    } else {
        ['gallery', 'catalog'].forEach(field => {
            const existingField = field === 'gallery' ? 'existingGallery' : 'existingCatalog';
            if (req.body[existingField]) {
                try { businessData[field] = JSON.parse(req.body[existingField]); } catch (e) {}
            }
        });
    }
    return businessData;
};


const getPartnerWelcomeEmail = (name, partnerId, password, role = 'partner') => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0f172a;font-family:sans-serif;color:#ffffff;">
  <div style="max-width:600px;margin:40px auto;background:#1e293b;border:1px solid #334155;border-radius:24px;overflow:hidden;color:#fff;padding:40px;box-shadow: 0 20px 40px rgba(0,0,0,0.5);">
    <div style="text-align:center;margin-bottom:30px;">
        <h1 style="color:#3b82f6;margin:0;font-size:28px;">Welcome to Pincode Partner!</h1>
        <p style="color:#94a3b8;margin-top:5px;">${role === 'employee' ? 'Employee' : 'Partner'} Program Onboarding</p>
    </div>
    <p style="font-size:16px;line-height:1.6;color:rgba(255,255,255,0.8);">Hi <strong>${name}</strong>,</p>
    <p style="font-size:16px;line-height:1.6;color:rgba(255,255,255,0.8);">Congratulations! You are now an official ${role === 'employee' ? 'employee' : 'partner'} of the Pincode Partner Community. Below are your secure login credentials:</p>
    
    <div style="background:rgba(59,130,246,0.1);border-radius:16px;padding:25px;margin:25px 0;border:1px dashed rgba(59,130,246,0.3);">
        <p style="margin:0;font-size:14px;color:#94a3b8;">${role === 'employee' ? 'Employee' : 'Partner'} ID:</p>
        <p style="margin:5px 0 15px 0;font-size:20px;font-weight:bold;color:#3b82f6;">${partnerId}</p>
        <p style="margin:0;font-size:14px;color:#94a3b8;">Secure Password:</p>
        <p style="margin:5px 0 0 0;font-size:20px;font-weight:bold;color:#3b82f6;">${password}</p>
    </div>

    <div style="text-align:center;margin:40px 0;">
        <a href="${process.env.PARTNER_PORTAL_URL}/login" style="background:#3b82f6;color:#ffffff !important;padding:18px 36px;border-radius:14px;text-decoration:none;font-weight:bold;font-size:14px;text-transform:uppercase;letter-spacing:1px;display:inline-block;box-shadow:0 10px 20px rgba(59,130,246,0.3);">Login to ${role === 'employee' ? 'Employee' : 'Partner'} Portal</a>
    </div>

    <p style="color:#94a3b8;font-size:12px;text-align:center;">Security Note: Please change your password immediately after your first login.</p>
  </div>
</body>
</html>
`;

const getPartnerResetEmail = (name, newPassword, role = 'partner') => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0f172a;font-family:sans-serif;color:#ffffff;">
  <div style="max-width:600px;margin:40px auto;background:#1e293b;border:1px solid #334155;border-radius:24px;overflow:hidden;color:#fff;padding:40px;box-shadow: 0 20px 40px rgba(0,0,0,0.5);">
    <h2 style="color:#3b82f6;text-align:center;margin-bottom:30px;">Password Reset Successful</h2>
    <p style="font-size:16px;line-height:1.6;color:rgba(255,255,255,0.8);">Hi <strong>${name}</strong>,</p>
    <p style="font-size:16px;line-height:1.6;color:rgba(255,255,255,0.8);">Your ${role === 'employee' ? 'employee' : 'partner'} account password has been reset successfully. Here is your new temporary password:</p>
    
    <div style="background:rgba(59,130,246,0.1);border-radius:16px;padding:25px;margin:25px 0;text-align:center;border:1px dashed rgba(59,130,246,0.3);">
        <p style="margin:0;font-size:24px;font-weight:bold;color:#3b82f6;letter-spacing:1px;">${newPassword}</p>
    </div>

    <div style="text-align:center;margin:40px 0;">
        <a href="${process.env.PARTNER_PORTAL_URL}/login" style="background:#3b82f6;color:#ffffff !important;padding:18px 36px;border-radius:14px;text-decoration:none;font-weight:bold;font-size:14px;text-transform:uppercase;letter-spacing:1px;display:inline-block;box-shadow:0 10px 20px rgba(59, 130, 246, 0.3);">Login to ${role === 'employee' ? 'Employee' : 'Partner'} Portal</a>
    </div>

    <p style="color:#94a3b8;font-size:12px;text-align:center;">If you did not request this change, please contact Pincode Partner security immediately.</p>
  </div>
</body>
</html>
`;

// @desc    Step 1: Send OTP to phone
exports.sendPhoneOTP = async (req, res, next) => {
    try {
        const { phone } = req.body;
        
        const existingPartner = await Partner.findOne({ phone });
        if (existingPartner) {
            return res.status(400).json({ success: false, error: 'Phone number already registered' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);
        await PhoneOTP.findOneAndUpdate(
            { phone },
            { otp: hashedOtp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
            { upsert: true }
        );
        const smsService = require('../services/smsService');
        await smsService.sendOTP(phone, otp);
        res.status(200).json({ success: true, message: 'OTP sent' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Step 2: Verify phone OTP
exports.verifyPhoneOTP = async (req, res, next) => {
    try {
        const { phone, otp } = req.body;
        const otpRecord = await PhoneOTP.findOne({ phone });
        if (!otpRecord) return res.status(400).json({ success: false, error: 'OTP not found' });
        const isMatch = await bcrypt.compare(otp, otpRecord.otp);
        if (!isMatch) return res.status(400).json({ success: false, error: 'Invalid OTP' });
        res.status(200).json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Step 3: Send OTP to email
exports.sendEmailOTP = async (req, res, next) => {
    try {
        const { email, role = 'partner' } = req.body;
        
        const existingPartner = await Partner.findOne({ email: email.toLowerCase() });
        if (existingPartner) {
            return res.status(400).json({ success: false, error: 'Email already registered' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.findOneAndUpdate({ email }, { otp, createdAt: Date.now() }, { upsert: true });
        await sendEmail({
            email,
            subject: role === 'employee' ? 'Employee Verification Code' : 'Partner Verification Code',
            html: getOTPTemplate(otp)
        });
        res.status(200).json({ success: true, message: 'OTP sent to email' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Step 4: Register Partner
exports.registerPartner = async (req, res, next) => {
    console.log('Register Partner Request:', req.body);
    try {
        const { name, phone, email, emailOtp, referralCode, role = 'partner' } = req.body;
        const otpRecord = await OTP.findOne({ email, otp: emailOtp });
        if (!otpRecord) return res.status(400).json({ success: false, error: 'Invalid email OTP' });

        let referredBy = null;
        if (referralCode) {
            const referrer = await Partner.findOne({ referralCode: referralCode.toUpperCase() });
            if (referrer) {
                referredBy = referrer._id;
                // Increment referrer's count
                referrer.referredPartnersCount += 1;
                await referrer.save();

            }
        }

        const rawPassword = generatePassword();
        const partner = await Partner.create({
            name, phone, email, password: rawPassword,
            isPhoneVerified: true, isEmailVerified: true,
            referredBy, role
        });

        if (referredBy) {
            // Notify Referrer
            const { sendNotification } = require('../utils/notificationService');
            await sendNotification({
                role: 'partner',
                partnerId: referredBy,
                title: 'New Referral Registered! 🎉',
                message: `${name} has just registered using your referral code.`,
                type: 'Referral',
                data: { newPartnerId: partner._id }
            });
        }

        await OTP.deleteOne({ _id: otpRecord._id });

        try {
            await sendEmail({
                email,
                subject: role === 'employee' ? 'Welcome to Pincode Partner Employee Portal' : 'Welcome to Pincode Partner Partner Program',
                html: getPartnerWelcomeEmail(name, partner.partnerId, rawPassword, role)
            });
        } catch (mErr) { console.error('Mail error:', mErr); }

        // Notify Admins
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: role === 'employee' ? 'New Employee Joined! 👔' : 'New Partner Joined! 🤝',
            message: `A new ${role} "${name}" (${partner.partnerId}) has registered${referredBy ? ` (Referral from ${referralCode.toUpperCase()})` : ''} on the platform.`,
            type: 'User',
            data: { partnerId: partner._id, referredBy }
        });

        res.status(201).json({ success: true, partnerId: partner.partnerId });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Login partner
exports.loginPartner = async (req, res, next) => {
    try {
        const { identifier, password } = req.body; // identifier can be partnerId or email

        if (!identifier || !password) {
            return res.status(400).json({ success: false, error: 'Please provide Partner ID/Email and password' });
        }

        const cleanIdentifier = identifier.trim();

        // Find partner by email or partnerId
        const partner = await Partner.findOne({
            $or: [
                { email: cleanIdentifier.toLowerCase() },
                { partnerId: cleanIdentifier.toUpperCase() }
            ]
        }).select('+password');

        if (!partner) {
            return res.status(401).json({ success: false, error: 'You are not listed in our platform. Please register then login.' });
        }

        if (!(await partner.matchPassword(password))) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }
        
        if (!partner.isActive) {
            return res.status(403).json({ success: false, error: 'Account deactivated' });
        }

        const token = partner.getSignedJwtToken();
        
        // Send Security Alert (Push Notification & DB)
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'partner',
            partnerId: partner._id,
            title: 'New Login Detected 🛡️',
            message: `A new login to your ${partner.role === 'employee' ? 'employee' : 'partner'} account was detected on ${new Date().toLocaleString()}.`,
            type: 'Security',
            data: { loginTime: new Date() }
        });

        // 🛡️ Notify Admins about Partner Login
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: `${partner.role === 'employee' ? 'Employee' : 'Partner'} Logged In 🔑`,
            message: `${partner.role === 'employee' ? 'Employee' : 'Partner'} "${partner.name}" (${partner.partnerId}) logged in at ${new Date().toLocaleTimeString()}.`,
            type: 'Security',
            data: { partnerId: partner._id, loginTime: new Date() }
        });

        res.status(200).json({
            success: true, token,
            partner: { id: partner._id, name: partner.name, partnerId: partner.partnerId, role: partner.role }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getMe = async (req, res, next) => {
    try {
        const GlobalSettings = require('../models/GlobalSettings');
        let partner = await Partner.findById(req.user._id);
        const businesses = await Business.find({ registeredByPartner: req.user._id });
        const referredPartners = await Partner.find({ referredBy: req.user._id }).select('name partnerId createdAt totalBusinessesRegistered');
        const settings = await GlobalSettings.findOne();

        // Ensure referral code exists for existing partners
        if (partner && !partner.referralCode) {
            const namePart = partner.name.substring(0, 3).toUpperCase();
            const randomPart = Math.random().toString(36).substring(2, 5).toUpperCase();
            const count = await Partner.countDocuments();
            partner.referralCode = `${namePart}${randomPart}${count + 1}`;
            await partner.save();
        }

        const registrationUrl = `${process.env.PARTNER_PORTAL_URL || 'http://localhost:3006'}/register?ref=${partner.referralCode}`;

        const pendingBusinesses = businesses.filter(b => b.approvalStatus === 'pending' && !b.commissionPaid);
        const pendingCommission = pendingBusinesses.length * (settings?.partnerRegistrationBonus || 100);

        res.status(200).json({ 
            success: true, 
            partner, 
            businesses,
            referredPartners,
            registrationUrl,
            pendingCommission,
            settings: settings || { partnerRegistrationBonus: 100, referrerRegistrationBonus: 100, leadPrice: 10, referralLeadCommissionPercentage: 5 }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        const partner = await Partner.findOne({ email });
        if (!partner) return res.status(404).json({ success: false, error: 'Not found' });
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.findOneAndUpdate({ email }, { otp, createdAt: Date.now() }, { upsert: true });
        await sendEmail({ email, subject: 'Password Reset', html: getOTPTemplate(otp) });
        res.status(200).json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.resetPassword = async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        const otpRecord = await OTP.findOne({ email, otp });
        if (!otpRecord) return res.status(400).json({ success: false, error: 'Invalid OTP' });
        const partner = await Partner.findOne({ email });
        const newPass = generatePassword();
        partner.password = newPass;
        await partner.save();
        await OTP.deleteOne({ _id: otpRecord._id });
        await sendEmail({ email, subject: 'New Password', html: getPartnerResetEmail(partner.name, newPass, partner.role) });
        res.status(200).json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getAllPartners = async (req, res, next) => {
    try {
        const partners = await Partner.find()
            .populate('referredBy', 'name partnerId')
            .select('-password')
            .sort({ createdAt: -1 });

        // Add listingsCount manually or using another approach since we changed from aggregate
        const partnersWithCount = await Promise.all(partners.map(async (p) => {
            const count = await Business.countDocuments({ registeredByPartner: p._id });
            return {
                ...p._doc,
                listingsCount: count
            };
        }));

        res.status(200).json({ success: true, data: partnersWithCount });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getPartnerBusinesses = async (req, res, next) => {
    try {
        const businesses = await Business.find({ registeredByPartner: req.params.partnerId });
        res.status(200).json({ success: true, data: businesses });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get single business for partner
// @route   GET /api/partner/businesses/:id
// @access  Private/Partner
exports.getClientBusiness = async (req, res, next) => {
    try {
        const business = await Business.findById(req.params.id);
        if (!business) return res.status(404).json({ success: false, error: 'Business not found' });

        // Verify the partner owns this business
        if (!business.registeredByPartner || business.registeredByPartner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, error: 'Not authorized to view this business' });
        }

        res.status(200).json({ success: true, data: business });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.updateClientBusiness = async (req, res, next) => {
    try {
        const businessId = req.params.id;
        let business = await Business.findById(businessId);
        
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        // Verify the partner owns this business
        if (!business.registeredByPartner || business.registeredByPartner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, error: 'Not authorized to edit this business' });
        }

        const updateData = handleBusinessFiles(req, req.body);
        
        if (updateData.password === "") {
            delete updateData.password;
        }
        if (updateData.confirmPassword) {
            delete updateData.confirmPassword;
        }

        const fieldsToParse = ['businessHours', 'gpsCoordinates', 'subcategory', 'keywords'];
        fieldsToParse.forEach(field => {
            if (typeof updateData[field] === 'string') {
                try { updateData[field] = JSON.parse(updateData[field]); } catch (e) {}
                if (typeof updateData[field] === 'string' && (field === 'subcategory' || field === 'keywords')) {
                    updateData[field] = updateData[field].split(',').map(s => s.trim()).filter(s => s);
                }
            }
        });

        if (updateData.servicesData) {
            try {
                const services = JSON.parse(updateData.servicesData);
                if (req.files && req.files.serviceImages) {
                    let fileIndex = 0;
                    services.forEach((service) => {
                        if (service.image === `new_file_${fileIndex}` && fileIndex < req.files.serviceImages.length) {
                            service.image = req.files.serviceImages[fileIndex].path.replace(/\\/g, '/');
                            fileIndex++;
                        }
                    });
                }
                updateData.services = services.slice(0, 10);
            } catch (e) {}
        }

        if (updateData.productsData) {
            try {
                const products = JSON.parse(updateData.productsData);
                if (req.files && req.files.productImages) {
                    let fileIndex = 0;
                    products.forEach((product) => {
                        if (product.image === `new_file_${fileIndex}` && fileIndex < req.files.productImages.length) {
                            product.image = req.files.productImages[fileIndex].path.replace(/\\/g, '/');
                            fileIndex++;
                        }
                    });
                }
                updateData.products = products.slice(0, 10);
            } catch (e) {}
        }

        // Always move to pending for re-verification when partner edits a business
        business.approvalStatus = 'pending';
        business.pendingUpdates = { ...business.pendingUpdates, ...updateData };
        business.hasPendingChanges = true;
        business.rejectionReason = ''; // Clear previous rejection reason if any
        
        await business.save();

        // Notify Admins
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: `Business Updated by ${req.user.role === 'employee' ? 'Employee' : 'Partner'}! 🛠️`,
            message: `${req.user.role === 'employee' ? 'Employee' : 'Partner'} "${req.user.name}" updated details for "${business.businessName}". Move to Pending for review.`,
            type: 'Audit',
            data: { businessId: business._id, partnerId: req.user._id }
        });

        return res.status(200).json({ success: true, data: business, message: "Changes submitted for admin approval" });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.togglePartnerStatus = async (req, res, next) => {
    try {
        const partner = await Partner.findById(req.params.partnerId);
        partner.isActive = !partner.isActive;
        await partner.save();
        res.status(200).json({ success: true, data: partner });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Update UPI ID
// @route   PUT /api/partner/upi
// @access  Private/Partner
exports.updateUpiId = async (req, res, next) => {
    try {
        const { upiId } = req.body;
        const partner = await Partner.findByIdAndUpdate(req.user._id, { upiId }, { new: true });
        res.status(200).json({ success: true, upiId: partner.upiId });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Request Withdrawal
// @route   POST /api/partner/withdraw
// @access  Private/Partner
exports.requestWithdrawal = async (req, res, next) => {
    try {
        const { amount } = req.body;
        const partner = await Partner.findById(req.user._id);

        if (partner.walletBalance < amount) {
            return res.status(400).json({ success: false, error: 'Insufficient wallet balance' });
        }

        if (!partner.upiId) {
            return res.status(400).json({ success: false, error: 'Please update your UPI ID first' });
        }

        const withdrawal = await WithdrawalRequest.create({
            partner: partner._id,
            amount,
            upiId: partner.upiId,
            status: 'pending'
        });

        // Notify Admins
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: 'New Withdrawal Request 💰',
            message: `${partner.role === 'employee' ? 'Employee' : 'Partner'} "${partner.name}" (${partner.partnerId}) requested a withdrawal of ₹${amount}.`,
            type: 'Wallet',
            data: { withdrawalId: withdrawal._id, partnerId: partner._id, amount, link: '/dashboard/transactions' }
        });

        // Deduct from wallet balance (mark as pending deduction)
        partner.walletBalance -= amount;
        await partner.save();

        res.status(201).json({ success: true, data: withdrawal });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get Withdrawal History
// @route   GET /api/partner/withdrawals
// @access  Private/Partner
exports.getWithdrawalHistory = async (req, res, next) => {
    try {
        const withdrawals = await WithdrawalRequest.find({ partner: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: withdrawals });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Create Support Ticket
// @route   POST /api/partner/tickets
// @access  Private/Partner
exports.createTicket = async (req, res, next) => {
    try {
        const { subject, message, priority } = req.body;
        const ticket = await SupportTicket.create({
            partner: req.user._id,
            subject,
            message,
            priority: priority || 'medium'
        });

        // Notify Admins
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: 'New Support Ticket 🎫',
            message: `${req.user.role === 'employee' ? 'Employee' : 'Partner'} "${req.user.name}" created a ${priority || 'medium'} priority ticket: ${subject}`,
            type: 'Support',
            data: { ticketId: ticket._id }
        });

        res.status(201).json({ success: true, data: ticket });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get My Tickets
// @route   GET /api/partner/tickets
// @access  Private/Partner
exports.getMyTickets = async (req, res, next) => {
    try {
        const tickets = await SupportTicket.find({ partner: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: tickets });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// ─── ADMIN CONTROLLERS ────────────────────────────────────────────────────────

// @desc    Get All Withdrawal Requests
// @route   GET /api/partner/admin/withdrawals
// @access  Private/Admin
exports.adminGetAllWithdrawals = async (req, res, next) => {
    try {
        const withdrawals = await WithdrawalRequest.find().populate('partner', 'name partnerId email phone upiId').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: withdrawals });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Update Withdrawal Status
// @route   PUT /api/partner/admin/withdrawals/:id
// @access  Private/Admin
exports.adminUpdateWithdrawalStatus = async (req, res, next) => {
    try {
        const { status, transactionId, rejectionReason } = req.body;
        const withdrawal = await WithdrawalRequest.findById(req.params.id);
        if (!withdrawal) return res.status(404).json({ success: false, error: 'Not found' });

        withdrawal.status = status;
        if (transactionId) withdrawal.transactionId = transactionId;
        if (rejectionReason) withdrawal.rejectionReason = rejectionReason;
        if (status === 'completed' || status === 'rejected') withdrawal.processedAt = Date.now();

        // If rejected, refund the wallet balance
        if (status === 'rejected') {
            const partner = await Partner.findById(withdrawal.partner);
            partner.walletBalance += withdrawal.amount;
            await partner.save();
        }

        await withdrawal.save();

        // Notify Partner (Database + Push)
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'partner',
            partnerId: withdrawal.partner,
            title: `Withdrawal ${status === 'completed' ? 'Approved ✅' : 'Rejected ❌'}`,
            message: status === 'completed' 
                ? `₹${withdrawal.amount} credited successfully! ${transactionId ? `UTR/Transaction ID: ${transactionId}` : ''}`
                : `Your withdrawal request for ₹${withdrawal.amount} was rejected. ${rejectionReason ? `Reason: ${rejectionReason}` : ''}`,
            type: 'Wallet',
            data: { withdrawalId: withdrawal._id, amount: withdrawal.amount, transactionId, link: '/dashboard/wallet' }
        });

        res.status(200).json({ success: true, data: withdrawal });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get All Support Tickets
// @route   GET /api/partner/admin/tickets
// @access  Private/Admin
exports.adminGetAllTickets = async (req, res, next) => {
    try {
        const tickets = await SupportTicket.find().populate('partner', 'name partnerId email').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: tickets });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Reply to Support Ticket
// @route   PUT /api/partner/admin/tickets/:id/reply
// @access  Private/Admin
exports.adminReplyTicket = async (req, res, next) => {
    try {
        const { adminReply, status } = req.body;
        const ticket = await SupportTicket.findById(req.params.id);
        if (!ticket) return res.status(404).json({ success: false, error: 'Not found' });

        ticket.adminReply = adminReply;
        ticket.status = status || 'resolved';
        ticket.repliedAt = Date.now();
        ticket.repliedBy = req.user._id;

        await ticket.save();

        // Notify Partner
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'partner',
            partnerId: ticket.partner,
            title: 'Support Ticket Updated 📩',
            message: `Admin replied to your ticket: ${ticket.subject}. Status: ${status || 'resolved'}`,
            type: 'Support',
            data: { ticketId: ticket._id }
        });

        res.status(200).json({ success: true, data: ticket });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get Partner Details (Admin)
// @route   GET /api/partner/admin/:partnerId
// @access  Private/Admin
exports.adminGetPartnerDetails = async (req, res, next) => {
    try {
        const partner = await Partner.findById(req.params.partnerId);
        if (!partner) return res.status(404).json({ success: false, error: 'Partner not found' });

        const [businesses, referredPartners] = await Promise.all([
            Business.find({ registeredByPartner: partner._id }).sort({ createdAt: -1 }),
            Partner.find({ referredBy: partner._id }).select('name partnerId email createdAt totalBusinessesRegistered')
        ]);
        
        res.status(200).json({ 
            success: true, 
            data: {
                partner,
                businesses,
                referredPartners
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Update Partner Wallet (Admin)
// @route   PUT /api/partner/admin/:partnerId/wallet
// @access  Private/Admin
exports.adminUpdatePartnerWallet = async (req, res, next) => {
    try {
        const { amount, action, reason } = req.body; // action: 'add' or 'deduct'
        const partner = await Partner.findById(req.params.partnerId);
        if (!partner) return res.status(404).json({ success: false, error: 'Partner not found' });

        if (action === 'add') {
            partner.walletBalance += parseFloat(amount);
            partner.totalEarnings += parseFloat(amount);
        } else if (action === 'deduct') {
            partner.walletBalance -= parseFloat(amount);
        }

        await partner.save();

        // Notify Partner
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'partner',
            partnerId: partner._id,
            title: `Wallet ${action === 'add' ? 'Credited' : 'Debited'} 💳`,
            message: `₹${amount} has been ${action === 'add' ? 'added to' : 'deducted from'} your wallet. Reason: ${reason || 'System adjustment'}`,
            type: 'Wallet',
            data: { amount, action }
        });

        res.status(200).json({ success: true, data: partner, message: `Wallet ${action}ed successfully` });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Admin: Full Referral Network Analytics
// @route   GET /api/partner/admin/referral-analytics
// @access  Private/Admin
exports.adminReferralAnalytics = async (req, res, next) => {
    try {
        // Get all partners who have referred at least 1 other partner
        const referrers = await Partner.find({ referredPartnersCount: { $gt: 0 } })
            .select('name partnerId email referredPartnersCount referralEarnings leadEarnings totalEarnings walletBalance createdAt')
            .sort({ referralEarnings: -1 });

        // For each referrer, fetch who they referred
        const analytics = await Promise.all(referrers.map(async (referrer) => {
            const referredPartners = await Partner.find({ referredBy: referrer._id })
                .select('name partnerId email totalBusinessesRegistered createdAt walletBalance');
            
            return {
                referrer: {
                    _id: referrer._id,
                    name: referrer.name,
                    partnerId: referrer.partnerId,
                    email: referrer.email,
                    referredPartnersCount: referrer.referredPartnersCount,
                    referralEarnings: referrer.referralEarnings || 0,
                    leadEarnings: referrer.leadEarnings || 0,
                    totalEarnings: referrer.totalEarnings || 0,
                    walletBalance: referrer.walletBalance || 0,
                    joinedAt: referrer.createdAt
                },
                referredPartners: referredPartners.map(p => ({
                    _id: p._id,
                    name: p.name,
                    partnerId: p.partnerId,
                    email: p.email,
                    listingsCount: p.totalBusinessesRegistered || 0,
                    commissionGenerated: parseFloat(((p.totalBusinessesRegistered || 0) * 3540 * 0.01).toFixed(2)),
                    joinedAt: p.createdAt
                }))
            };
        }));

        // Summary stats
        const totalReferralEarnings = referrers.reduce((sum, r) => sum + (r.referralEarnings || 0), 0);
        const totalReferrals = referrers.reduce((sum, r) => sum + (r.referredPartnersCount || 0), 0);

        res.status(200).json({
            success: true,
            summary: {
                totalActiveReferrers: referrers.length,
                totalReferrals,
                totalReferralCommissionsPaid: parseFloat(totalReferralEarnings.toFixed(2))
            },
            data: analytics
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
