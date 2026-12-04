const axios = require('axios');
const Razorpay = require('razorpay');
const Business = require('../models/Business');
const { validateAllDocuments } = require('../utils/documentValidator');
const { generateInvoice } = require('../utils/generateInvoice');
const { getPlan, gstBreakdown } = require('../config/plans');
const { encryptDeterministic } = require('../utils/encryption');
const Claim = require('../models/Claim');
const OTP = require('../models/OTP');
const sendEmail = require('../utils/sendEmail');
const { getOTPTemplate, getRegistrationSuccessTemplate, getRejectionTemplate, getUserNotificationTemplate, getResetOTPTemplate } = require('../utils/emailTemplates');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const jwt = require('jsonwebtoken');
const MainCategory = require('../models/MainCategory');
const MainSubcategory = require('../models/MainSubcategory');
const Admin = require('../models/Admin');
const Partner = require('../models/Partner');
const { generateCertificateId, generateCertificate } = require('../services/certificateService');
const { rankBusinesses } = require('../utils/listingRank');
const { parseQuery, mongoConditions, matchesTokens, buildDictionary, buildPlaceWords, correctTokens, exactTokens, singular, SEARCH_FIELDS: SMART_FIELDS, KIND_FIELDS, STRONG_FIELDS, NAME_FIELDS } = require('../utils/smartSearch');
const nodeFs = require('fs');
const nodePath = require('path');
const mongooseLib = require('mongoose');

const handleBusinessFiles = (req, existingData = {}) => {
    const businessData = { ...(existingData || {}) };
    if (req.files && typeof req.files === 'object') {
        const singleFields = [
            'ownerIdentityProof', 'establishmentProof', 'coverImage', 'bannerImage',
            'aadhaarCard', 'aadhaarBack', 'gstProof', 'msmeCertificate',
            'panCard', 'electricityBill', 'ownerPhoto', 'ownerPhotoLeft', 'ownerPhotoRight'
        ];
        singleFields.forEach(field => {
            if (req.files[field]) {
                businessData[field] = req.files[field][0].path.replace(/\\/g, '/');
            }
        });
        
        // Multi-file fields (Gallery & Catalog)
        ['gallery', 'catalog'].forEach(field => {
            let currentItems = [];
            const existingField = field === 'gallery' ? 'existingGallery' : 'existingCatalog';
            
            if (req.body[existingField]) {
                try {
                    currentItems = JSON.parse(req.body[existingField]);
                } catch (e) {
                    currentItems = [];
                }
            }

            if (req.files[field]) {
                const newItems = req.files[field].map(file => file.path.replace(/\\/g, '/'));
                businessData[field] = [...currentItems, ...newItems];
            } else if (req.body[existingField]) {
                businessData[field] = currentItems;
            }
        });
    } else {
        // Only existing items sent (no new files)
        ['gallery', 'catalog'].forEach(field => {
            const existingField = field === 'gallery' ? 'existingGallery' : 'existingCatalog';
            if (req.body[existingField]) {
                try {
                    businessData[field] = JSON.parse(req.body[existingField]);
                } catch (e) {}
            }
        });
    }
    return businessData;
};

const User = require('../models/User');
const { toPublicBusiness } = require('../utils/publicBusiness');

// @desc    Register a business
// @route   POST /api/business/register
// @access  Public
exports.registerBusiness = async (req, res, next) => {
    try {
        // Honeypot check
        if (req.body.fax) {
            console.log('[SPAM DETECTED] Business registration rejected due to honeypot fields.');
            return res.status(200).json({ success: true, message: 'Registration complete' }); // Silent rejection
        }

        const { officialEmailAddress } = req.body;
        console.log('[REGISTRATION] ===== START REGISTRATION =====');
        console.log('[REGISTRATION] Email:', officialEmailAddress);
        console.log('[REGISTRATION] Business Name:', req.body.businessName);
        console.log('[REGISTRATION] Phone:', req.body.primaryContactNumber);

        // Check if email already exists in User model
        const userExists = await User.findOne({ email: officialEmailAddress });
        if (userExists) {
            console.log('[ERROR] Email already exists in User model:', officialEmailAddress);
            return res.status(400).json({ success: false, error: 'Email already registered as a regular user' });
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationSource } = req.body;
        console.log('[REGISTRATION] Payment Details:', { razorpay_order_id, razorpay_payment_id, razorpay_signature: razorpay_signature ? 'present' : 'MISSING' });

        const isPartnerQr = registrationSource === 'partner_qr' || req.body.registrationSource === 'partner_qr';
        console.log('[REGISTRATION] Partner QR?', isPartnerQr);

        if (!isPartnerQr && (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature)) {
            console.log('[ERROR] Missing payment details - OrderID:', razorpay_order_id, 'PaymentID:', razorpay_payment_id, 'Signature:', razorpay_signature);
            return res.status(400).json({ success: false, error: 'Payment details are required to register.' });
        }

        if (!isPartnerQr) {
            const crypto = require('crypto');
            let expectedSignature;
            
            // Check if it's a subscription or standard order
            if (razorpay_order_id.startsWith('sub_')) {
                // Subscription signature: payment_id + "|" + subscription_id
                const body = razorpay_payment_id + "|" + razorpay_order_id;
                expectedSignature = crypto
                    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
                    .update(body.toString())
                    .digest('hex');
            } else {
                // Standard order signature: order_id + "|" + payment_id
                const body = razorpay_order_id + "|" + razorpay_payment_id;
                expectedSignature = crypto
                    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
                    .update(body.toString())
                    .digest('hex');
            }

            if (expectedSignature !== razorpay_signature) {
                console.error('[PAYMENT] ❌ Signature Mismatch!', {
                    provided: razorpay_signature,
                    expected: expectedSignature,
                    orderId: razorpay_order_id,
                    paymentId: razorpay_payment_id,
                    isSubscription: razorpay_order_id.startsWith('sub_')
                });
                return res.status(400).json({ success: false, error: 'Invalid Payment Signature' });
            }
            console.log('[PAYMENT] ✓ Signature verified successfully');
        }

        let businessData = handleBusinessFiles(req, req.body);

        console.log('[REGISTRATION] Incoming Service Locations:', req.body.serviceLocations);
        console.log('[REGISTRATION] Incoming Files:', req.files ? Object.keys(req.files) : 'None');
        console.log('[REGISTRATION] Business Name:', businessData.businessName);
        console.log('[REGISTRATION] Email:', businessData.officialEmailAddress);
        console.log('[REGISTRATION] Payment Order ID:', razorpay_order_id);

        // If user has DigiLocker verification, skip Aadhaar re-validation
        const hasDigiLocker = businessData.aadhaarVerified || businessData.aadhaarNumber;

        // ── Document OCR Validation ─────────────────────────────────────────
        // Validation disabled - admin will verify manually
        // if (req.files) {
        //     const fieldErrors = await validateAllDocuments(req.files, hasDigiLocker);
        //     if (Object.keys(fieldErrors).length > 0) {
        //         // Clean up uploaded files before rejecting
        //         const fs = require('fs');
        //         Object.values(req.files).flat().forEach(f => {
        //             try { if (fs.existsSync(f.path)) fs.unlinkSync(f.path); } catch {}
        //         });
        //         return res.status(422).json({
        //             success: false,
        //             error: Object.values(fieldErrors)[0],
        //             fieldErrors
        //         });
        //     }
        // }

        // Handle Registration Source & Partner Gating
        if (businessData.registeredByPartner) {
            let pid = businessData.registeredByPartner;
            if (Array.isArray(pid)) pid = pid[0];
            if (typeof pid === 'string') {
                pid = pid.replace(/[\[\]"]/g, '').trim();
            }
            if (pid && pid !== 'null' && pid !== 'undefined') {
                businessData.registeredByPartner = pid;
                businessData.registrationSource = 'partner';
            } else {
                businessData.registeredByPartner = null;
                businessData.registrationSource = 'organic';
            }
        } else {
            businessData.registrationSource = 'organic';
        }

        // --- CRITICAL: Remove any _id or id from body to avoid duplicate key errors on creation ---
        delete businessData._id;
        delete businessData.id;

        // Check if business email already exists
        const businessExists = await Business.findOne({ officialEmailAddress });
        if (businessExists) {
            console.log('[ERROR] Business email already exists:', officialEmailAddress);
            return res.status(400).json({ success: false, error: 'Business already registered with this email address' });
        }

        // Check if primary contact already exists
        if (businessData.primaryContactNumber) {
            const phoneExists = await Business.findOne({ primaryContactNumber: businessData.primaryContactNumber });
            if (phoneExists) {
                console.log('[ERROR] Business phone already exists:', businessData.primaryContactNumber);
                return res.status(400).json({ success: false, error: 'Business already registered with this primary contact number' });
            }
        }

        // Remove empty strings entirely (not set to null) — the sparse unique index on
        // gstNumber/aadhaarNumber only excludes documents where the field is absent,
        // not documents where it's explicitly null, so `null` still collides.
        if (!businessData.gstNumber || !businessData.gstNumber.trim()) {
            delete businessData.gstNumber;
        }
        if (!businessData.aadhaarNumber || !businessData.aadhaarNumber.trim()) {
            delete businessData.aadhaarNumber;
        }

        // Check GST number uniqueness (each GST can only register one business)
        if (businessData.gstNumber) {
            const normalizedGst = businessData.gstNumber.trim().toUpperCase();
            businessData.gstNumber = normalizedGst;
            const gstExists = await Business.findOne({ gstNumber: normalizedGst });
            if (gstExists) {
                return res.status(400).json({
                    success: false,
                    error: 'A business is already registered with this GST number. Each GST number can only be used once.'
                });
            }
        }

        // Check Aadhaar number uniqueness (only for full 12-digit numbers — not masked/DigiLocker partials)
        if (businessData.aadhaarNumber && /^\d{12}$/.test(businessData.aadhaarNumber.trim())) {
            const encryptedAadhaar = encryptDeterministic(businessData.aadhaarNumber.trim());
            const aadhaarExists = await Business.findOne({ aadhaarNumber: encryptedAadhaar });
            if (aadhaarExists) {
                return res.status(400).json({
                    success: false,
                    error: 'A business is already registered with this Aadhaar number. Each Aadhaar can only be used once.'
                });
            }
        }

        // Parse keywords and GPS if they are strings
        if (typeof businessData.keywords === 'string') {
            businessData.keywords = businessData.keywords.split(',').map(k => k.trim());
        }
        if (typeof businessData.gpsCoordinates === 'string') {
            try {
                businessData.gpsCoordinates = JSON.parse(businessData.gpsCoordinates);
            } catch (e) {}
        }

        // Parse array fields that might come as strings from multipart/form-data
        const arrayFields = ['natureOfBusiness', 'targetMarket', 'serviceAreas', 'subcategory', 'keywords'];
        arrayFields.forEach(field => {
            if (typeof businessData[field] === 'string') {
                try {
                    businessData[field] = JSON.parse(businessData[field]);
                } catch (e) {
                    businessData[field] = businessData[field].split(',').map(s => s.trim()).filter(Boolean);
                }
            }
        });

        // Parse serviceLocations if present
        if (typeof businessData.serviceLocations === 'string') {
            try {
                businessData.serviceLocations = JSON.parse(businessData.serviceLocations);
            } catch (e) {}
        }

        // Set email as verified (since frontend verified it via OTP)
        businessData.isEmailVerified = true;
        businessData.aadhaarVerified = req.body.aadhaarVerified === 'true' || req.body.aadhaarVerified === true;
        businessData.gstVerified = req.body.gstVerified === 'true' || req.body.gstVerified === true;
        
        const selectedPlan = getPlan(req.body.planType);
        // What was actually charged: for a one-time order the base amount is stored in the order's notes when it is
        // created, so a sale that ends while the person is paying cannot change what is recorded / invoiced.
        let chargedBase = selectedPlan.base;
        if (!isPartnerQr && razorpay_order_id) {
            try {
                const rz = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
                // orders and subscriptions both carry the base amount in their notes
                const rzOrder = razorpay_order_id.startsWith('sub_')
                    ? await rz.subscriptions.fetch(razorpay_order_id)
                    : await rz.orders.fetch(razorpay_order_id);
                const noted = Number(rzOrder && rzOrder.notes && rzOrder.notes.baseAmount);
                if (noted > 0) chargedBase = noted;
            } catch (rzErr) {
                console.error('[PAYMENT] Could not read the order amount, using the current plan price:', rzErr.message);
            }
        }
        const selectedAmount = gstBreakdown(chargedBase); // { base, tax, total }

        if (!isPartnerQr) {
            // Save payment status directly as completed
            businessData.paymentStatus = 'completed';
            businessData.amountPaid = selectedAmount.total; // GST-inclusive amount actually charged
            // The frontend passed the subscription_id in razorpay_order_id
            businessData.razorpayOrderId = razorpay_order_id;
            businessData.subscriptionId = razorpay_order_id;
            businessData.razorpayPaymentId = razorpay_payment_id;
            businessData.razorpaySignature = razorpay_signature;
        } else {
            businessData.paymentStatus = 'pending_partner_settlement';
            businessData.amountPaid = 0;
            businessData.registrationSource = 'partner_qr';
        }

        businessData.subscriptionStatus = 'active';
        businessData.planType = selectedPlan.type;
        businessData.subscriptionStartDate = new Date();
        const expiry = new Date();
        expiry.setMonth(expiry.getMonth() + selectedPlan.cycleMonths);
        businessData.subscriptionExpiryDate = expiry;

        // Handle Custom Categories/Subcategories
        let { 
            businessCategory, 
            subcategory, 
            isCustomCategory, 
            customCategoryName, 
            isCustomSubcategory, 
            customSubcategory 
        } = req.body;

        // Ensure subcategory, services, products, serviceAreas, natureOfBusiness, and serviceLocations are arrays/objects
        ['subcategory', 'services', 'products', 'serviceAreas', 'natureOfBusiness', 'targetMarket', 'serviceLocations'].forEach(field => {
            if (typeof businessData[field] === 'string') {
                try {
                    businessData[field] = JSON.parse(businessData[field]);
                } catch (e) {
                    if (field === 'subcategory' || field === 'serviceAreas') {
                        businessData[field] = businessData[field].split(',').map(s => s.trim()).filter(s => s);
                    } else {
                        businessData[field] = [];
                    }
                }
            } else if (!Array.isArray(businessData[field]) && field !== 'serviceLocations') {
                businessData[field] = businessData[field] ? [businessData[field]] : [];
            }
        });

        // Parse businessHours if it is a string
        if (typeof businessData.businessHours === 'string') {
            try {
                businessData.businessHours = JSON.parse(businessData.businessHours);
            } catch (e) {
                console.error("Failed to parse businessHours in register", e);
            }
        }

        // --- NEW CUSTOM CATEGORY LOGIC ---
        // Instead of creating categories immediately, we flag them for admin review
        if (isCustomCategory === 'true' || isCustomCategory === true) {
            businessData.isCustomCategory = true;
            businessData.customCategoryName = customCategoryName || req.body.customCategory || "Pending Review";
            businessData.businessCategory = "Pending Approval"; // Placeholder
        }

        if (isCustomSubcategory === 'true' || isCustomSubcategory === true) {
            businessData.isCustomSubcategory = true;
            businessData.customSubcategory = customSubcategory || "Pending Review";
            // If it's a custom subcategory, we can still keep the list, but it's pending
        }

        // Explicitly set as pending for initial review
        businessData.approvalStatus = 'pending';
        businessData.rejectionReason = '';
        businessData.isVerified = false;

        // Two-phase registration: only the basic details (steps 1-2) + payment are collected here,
        // the owner completes KYC (steps 3-8) afterwards from the "Complete your KYC" page.
        businessData.kycStatus = (req.body.kycPending === 'true' || req.body.kycPending === true) ? 'pending' : 'completed';
        delete businessData.kycCompletedAt;

        console.log('[REGISTRATION] Creating business document...');
        const business = await Business.create(businessData);
        console.log('[REGISTRATION] ✓ Business saved to DB:', business._id);

        // --- CREDIT PARTNER COMMISSION ---
        // Commission logic moved to admin approval (updateBusinessStatus)
        if (businessData.registeredByPartner) {
            try {
                const partner = await Partner.findById(businessData.registeredByPartner);
                if (partner) {
                    partner.totalBusinessesRegistered += 1;
                    await partner.save();
                }
            } catch (pErr) {
                console.error('Error incrementing totalBusinessesRegistered:', pErr);
            }
        }
        
        // --- NOTIFICATIONS ---
        const { sendNotification } = require('../utils/notificationService');
        
        // 1. Notify Admins
        const partnerInfo = businessData.registeredByPartner 
            ? await Partner.findById(businessData.registeredByPartner)
            : null;
        
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: 'New Business Listing! 🏢',
            message: `"${business.businessName}" registered${partnerInfo ? ` by Partner: ${partnerInfo.name} (${partnerInfo.partnerId})` : ' organically'}. Commission (₹100) will reflect once approved.`,
            type: 'Audit',
            data: { businessId: business._id, partnerId: partnerInfo?._id }
        });

        // 2. Notify Partner (if registered by partner)
        if (businessData.registeredByPartner) {
            await sendNotification({
                role: 'partner',
                partnerId: businessData.registeredByPartner,
                title: 'Business Registered Successfully! 🎉',
                message: `Your registration for "${business.businessName}" is complete. Your ₹100 per lead will reflect in 24-48 hours once the business is approved by our team.`,
                type: 'Wallet',
                data: { businessId: business._id }
            });
        }

        // ── Generate GST Invoice PDF ────────────────────────────────────────
        let invoiceUrl = null;
        let invoicePath = null;
        let invoiceNo = null;
        let certificateUrl = null;
        let certificateId = null;
        try {
            console.log('[INVOICE] Generating for:', business.businessName);
            const invoiceResult = await generateInvoice({
                customerName: business.businessName,
                customerAddress: business.aadhaarAddress || business.registeredOfficeAddress || '',
                customerGSTIN: business.gstNumber || req.body.gstNumber || null,
                paymentId: razorpay_payment_id,
                subscriptionId: razorpay_order_id,
                paymentDate: new Date(),
                planType: business.planType,
                baseAmount: selectedAmount.base,
            });
            invoicePath = invoiceResult.invoicePath;
            invoiceNo = invoiceResult.invoiceNo;
            const baseUrl = process.env.API_BASE_URL || `${req.protocol}://${req.get('host')}`;
            invoiceUrl = `${baseUrl}/uploads/invoices/${invoiceResult.invoiceNo}.pdf`;
            console.log('[INVOICE] Success:', invoiceNo, 'URL:', invoiceUrl);
        } catch (invErr) {
            console.error('[INVOICE] FAILED:', invErr.message);
            console.error('[INVOICE] Stack:', invErr.stack);
        }

        // ── Certificate Generation Removed (Moved to Admin Approval) ─────────

        // ── Send registration + invoice email ───────────────────────────────
        try {
            const fs = require('fs');
            const invoiceSection = invoiceUrl
                ? `<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:16px;margin:20px 0;text-align:center;">
                        <p style="margin:0 0 8px 0;font-weight:700;color:#1e40af;">🧾 Your GST Invoice is attached to this email.</p>
                        <p style="margin:0;font-size:12px;color:#4b5563;">Invoice No: <strong>${invoiceNo}</strong></p>
                   </div>`
                : '';

            const successHtml = `
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:0;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
                    <div style="background:#1d4ed8;padding:32px 24px;text-align:center;">
                        <h1 style="color:#ffffff;margin:0;font-size:20px;text-transform:uppercase;letter-spacing:2px;">Payment Successful</h1>
                        <p style="color:rgba(255,255,255,0.6);margin:8px 0 0;font-size:13px;">Welcome to the Pincode Partner Community</p>
                    </div>
                    <div style="padding:28px 32px;">
                        <p style="font-size:15px;color:#374151;">Dear <strong>${business.businessName}</strong>,</p>
                        <p style="color:#6b7280;line-height:1.6;">Thank you for registering with the <strong>Pincode Partner</strong> community. We have successfully received your payment of <strong>Rs. ${Number(business.amountPaid).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>.</p>

                        <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:20px 0;">
                            <h3 style="margin:0 0 12px;color:#374151;font-size:14px;text-transform:uppercase;letter-spacing:1px;">Transaction Details</h3>
                            <p style="margin:4px 0;font-size:13px;color:#4b5563;"><strong>Plan:</strong> ${getPlan(business.planType).label}</p>
                            <p style="margin:4px 0;font-size:13px;color:#4b5563;"><strong>Amount:</strong> Rs. ${Number(business.amountPaid).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (incl. GST)</p>
                            <p style="margin:4px 0;font-size:13px;color:#4b5563;"><strong>Payment ID:</strong> ${razorpay_payment_id}</p>
                            <p style="margin:4px 0;font-size:13px;color:#4b5563;"><strong>Subscription ID:</strong> ${razorpay_order_id}</p>
                            <p style="margin:4px 0;font-size:13px;color:#4b5563;"><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
                        </div>

                        ${invoiceSection}

                        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:14px 16px;margin:20px 0;text-align:center;">
                            <p style="margin:0;font-size:13px;color:#1e40af;font-weight:700;">Your certificate and your digital card will be provided soon.</p>
                        </div>

                        <p style="color:#374151;font-weight:600;margin-bottom:4px;">Next Steps:</p>
                        ${business.kycStatus === 'pending'
                            ? '<p style="color:#6b7280;line-height:1.6;margin-top:0;">Your basic listing is created. Please <strong>log in and complete your KYC</strong> (business operations, identity verification, documents and photos) so our team can verify and approve your listing. Once you submit your KYC, our team verifies your details and your approval is done within <strong>3 to 4 days</strong>.</p>'
                            : '<p style="color:#6b7280;line-height:1.6;margin-top:0;">Our team will verify your uploaded documents. This typically takes <strong>3 to 4 days</strong>. Once approved, your listing will go live.</p>'}

                        <div style="text-align:center;margin:28px 0;">
                            <a href="${process.env.FRONTEND_URL || 'https://pincodepartner.com'}/login?type=business"
                               style="background:#1d4ed8;color:#fff;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:700;font-size:14px;letter-spacing:0.5px;">
                                ${business.kycStatus === 'pending' ? 'Complete Your KYC' : 'Login to Your Account'}
                            </a>
                        </div>

                        <p style="font-size:12px;color:#9ca3af;text-align:center;border-top:1px solid #f3f4f6;padding-top:16px;">
                            For support: <a href="mailto:support@digitalbookofindia.com" style="color:#1d4ed8;">support@digitalbookofindia.com</a>
                        </p>
                    </div>
                    <div style="background:#f1f5f9;padding:16px;text-align:center;">
                        <p style="color:#64748b;font-size:11px;margin:0;">
                            DIGITAL BOOK OF INDIA PRIVATE LIMITED &nbsp;•&nbsp; pincodepartner.com
                        </p>
                    </div>
                </div>
            `;

            const emailOptions = {
                email: business.officialEmailAddress,
                subject: business.kycStatus === 'pending'
                    ? `Payment received — please complete your KYC (${invoiceNo || 'Pincode Partner'})`
                    : `Welcome to Pincode Partner — Registration Successful (${invoiceNo || 'Pincode Partner'})`,
                html: successHtml,
                attachments: []
            };

            // 1. Attach invoice PDF
            if (invoicePath) {
                emailOptions.attachments.push({
                    filename: `DBI-Invoice-${invoiceNo}.pdf`,
                    path: invoicePath,
                    contentType: 'application/pdf',
                });
            }

            // 2. Certificate PDF Attachment Removed (Moved to Admin Approval)

            // 3. Attach All 3 Owner Photos (Right, Center, Left)
            const photoFields = [
                { field: 'ownerPhotoRight', name: 'owner-photo-right' },
                { field: 'ownerPhoto', name: 'owner-photo-center' },
                { field: 'ownerPhotoLeft', name: 'owner-photo-left' }
            ];
            photoFields.forEach(({ field, name }) => {
                if (business[field] && fs.existsSync(business[field])) {
                    const ext = business[field].split('.').pop()?.toLowerCase() || 'jpg';
                    emailOptions.attachments.push({
                        filename: `${name}.${ext}`,
                        path: business[field],
                        contentType: ext === 'png' ? 'image/png' : 'image/jpeg',
                    });
                }
            });

            // 4. The digital visiting card is sent together with the certificate (after approval), not with the invoice

            await sendEmail(emailOptions);
        } catch (emailErr) {
            console.error('[EMAIL] Sending failed:', emailErr.message, emailErr.stack);
        }

        // Generate JWT token for authenticated requests
        const token = jwt.sign(
            { id: business._id, email: business.officialEmailAddress },
            process.env.JWT_SECRET || 'your-secret-key-change-this',
            { expiresIn: '30d' }
        );

        console.log('[REGISTRATION] ✓ SUCCESS - All data saved and email sent');
        res.status(201).json({
            success: true,
            message: "Payment verified and registration complete",
            token: token,
            businessId: business._id,
            businessCategory: business.businessCategory,
            isCustomCategory: business.isCustomCategory,
            customCategoryName: business.customCategoryName || null,
            invoiceUrl: invoiceUrl || null,
            invoiceNo: invoiceNo || null,
            certificateUrl: certificateUrl || null,
            certificateId: certificateId || null,
            kycStatus: business.kycStatus,
        });
    } catch (err) {
        console.error('[REGISTRATION] ❌ FAILED:', err.message);
        console.error('[REGISTRATION] Stack:', err.stack);
        console.error('[REGISTRATION] Code:', err.code);
        console.error('[REGISTRATION] Name:', err.name);
        res.status(400).json({
            success: false,
            error: err.message,
            code: err.code,
            type: err.name
        });
    }
};

// @desc    Compare live photo with Aadhaar reference using Face++ API
// @route   POST /api/business/face-match
// @access  Public
exports.faceMatch = async (req, res) => {
    try {
        const { livePhotoBase64, referencePhotoBase64 } = req.body;

        if (!livePhotoBase64 || !referencePhotoBase64) {
            return res.status(400).json({ success: false, error: 'Both photos are required' });
        }

        // If Face++ not configured, bypass with manual review flag
        if (!process.env.FACEPP_API_KEY || !process.env.FACEPP_API_SECRET) {
            console.log('[FACE MATCH] Face++ not configured — bypassing with manual review');
            return res.json({ success: true, confidence: 75, matched: true, bypass: true });
        }

        const FormData = require('form-data');

        const form = new FormData();
        form.append('api_key', process.env.FACEPP_API_KEY);
        form.append('api_secret', process.env.FACEPP_API_SECRET);
        form.append('image_base64_1', livePhotoBase64);
        form.append('image_base64_2', referencePhotoBase64);

        const response = await axios.post(
            'https://api-us.faceplusplus.com/facepp/v3/compare',
            form,
            { headers: form.getHeaders(), timeout: 15000 }
        );

        const confidence = Math.round(response.data.confidence || 0);
        console.log('[FACE MATCH] Score:', confidence);
        return res.json({ success: true, confidence, matched: confidence >= 70 });

    } catch (err) {
        console.error('[FACE MATCH] Error:', err.message);
        // On API error, bypass so registration can continue
        return res.json({ success: true, confidence: 0, matched: false, error: err.message });
    }
};

// @desc    Accept a digital card PNG (base64) from the frontend and email it to the business
// @route   POST /api/business/send-digital-card
// @access  Public
exports.sendDigitalCard = async (req, res) => {
    try {
        const { email, cardBase64 } = req.body;
        if (!email || !cardBase64) {
            return res.status(400).json({ success: false, error: 'email and cardBase64 are required' });
        }

        const business = await Business.findOne({ officialEmailAddress: email });
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        const cardBuffer = Buffer.from(cardBase64, 'base64');
        const safeName = (business.businessName || 'Business').replace(/[^a-zA-Z0-9_\- ]/g, '').replace(/\s+/g, '_');

        const html = `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:0;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
                <div style="background:#1d4ed8;padding:28px 24px;text-align:center;">
                    <h1 style="color:#ffffff;margin:0;font-size:20px;text-transform:uppercase;letter-spacing:2px;">Your Digital Visiting Card</h1>
                    <p style="color:rgba(255,255,255,0.6);margin:8px 0 0;font-size:13px;">Pincode Partner — Verified Business</p>
                </div>
                <div style="padding:28px 32px;text-align:center;">
                    <p style="font-size:15px;color:#374151;">Dear <strong>${business.businessName}</strong>,</p>
                    <p style="color:#6b7280;line-height:1.6;">Your verified digital visiting card is attached to this email as a high-quality PNG image. You can share it digitally or print it.</p>
                    <img src="cid:visitingcard" alt="Digital Visiting Card" style="max-width:100%;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.15);margin:20px 0;" />
                    <p style="font-size:12px;color:#9ca3af;border-top:1px solid #f3f4f6;padding-top:16px;margin-top:24px;">
                        For support: <a href="mailto:support@digitalbookofindia.com" style="color:#3b82f6;">support@digitalbookofindia.com</a>
                    </p>
                </div>
                <div style="background:#f1f5f9;padding:16px;text-align:center;">
                    <p style="color:#64748b;font-size:11px;margin:0;">DIGITAL BOOK OF INDIA PRIVATE LIMITED &nbsp;•&nbsp; pincodepartner.com</p>
                </div>
            </div>
        `;

        await sendEmail({
            email,
            subject: `Your Digital Visiting Card — ${business.businessName}`,
            html,
            attachments: [
                {
                    filename: `${safeName}_DigitalCard.png`,
                    content: cardBuffer,
                    contentType: 'image/png',
                    cid: 'visitingcard',
                },
            ],
        });

        res.json({ success: true, message: 'Digital card emailed successfully' });
    } catch (err) {
        console.error('[CARD EMAIL] Failed:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Dry-run validation for business registration
// @route   POST /api/business/validate-registration
// @access  Public
exports.validateRegistration = async (req, res, next) => {
    try {
        const businessData = handleBusinessFiles(req, req.body);

        // If user has DigiLocker verification, skip Aadhaar re-validation
        const hasDigiLocker = businessData.aadhaarVerified || businessData.aadhaarNumber;

        // --- Document OCR Validation (Dry Run) - BEFORE PAYMENT ---
        if (req.files && typeof req.files === 'object' && !Array.isArray(req.files) && Object.keys(req.files).length > 0) {
            const fieldErrors = await validateAllDocuments(req.files, hasDigiLocker);
            if (fieldErrors && Object.keys(fieldErrors).length > 0) {
                return res.status(422).json({
                    success: false,
                    error: Object.values(fieldErrors)[0],
                    fieldErrors
                });
            }
        }

        // --- CRITICAL: Remove any _id or id from body to avoid validation side-effects ---
        delete businessData._id;
        delete businessData.id;

        // Ensure arrays are parsed for validation
        ['subcategory', 'services', 'products', 'keywords', 'targetMarket', 'serviceLocations', 'businessHours'].forEach(field => {
            if (typeof businessData[field] === 'string') {
                try {
                    businessData[field] = JSON.parse(businessData[field]);
                } catch (e) {
                    if (field === 'subcategory' || field === 'keywords') {
                        businessData[field] = businessData[field].split(',').map(s => s.trim()).filter(s => s);
                    } else {
                        businessData[field] = [];
                    }
                }
            }
        });

        if (typeof businessData.gpsCoordinates === 'string') {
            try { businessData.gpsCoordinates = JSON.parse(businessData.gpsCoordinates); } catch (e) {}
        }

        // Create a temporary instance to trigger Mongoose validation
        const tempBusiness = new Business({
            ...businessData,
            // Mock required payment fields that aren't available yet
            razorpayOrderId: 'MOCK_ID',
            razorpayPaymentId: 'MOCK_ID',
            razorpaySignature: 'MOCK_ID'
        });

        // Run validation
        await tempBusiness.validate();

        res.status(200).json({ success: true, message: 'Validation successful' });
    } catch (err) {
        console.error('[Validation Error]', err.message);
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Login business
// @route   POST /api/business/login
// @access  Public
exports.loginBusiness = async (req, res, next) => {
    try {
        const { email, password, contactNumber } = req.body;

        // Check for email/contact and password
        if ((!email && !contactNumber) || !password) {
            return res.status(400).json({ success: false, error: 'Please provide an email/contact and password' });
        }

        // Check for user
        let query = {};
        if (email) query.officialEmailAddress = email;
        else query.primaryContactNumber = contactNumber;

        const business = await Business.findOne(query).select('+password');

        if (!business) {
            return res.status(401).json({ success: false, error: 'You are not listed in our platform. Please register then login.' });
        }

        // Check if password matches
        const isMatch = await business.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        // KYC submitted but the listing has never been approved yet: no login until the team approves it
        if (business.kycCompletedAt && !business.isVerified && business.approvalStatus === 'pending') {
            return res.status(403).json({
                success: false,
                code: 'KYC_UNDER_REVIEW',
                error: 'Your KYC is completed and our team is verifying your details. You can log in once your listing is approved (within 3 to 4 days).'
            });
        }

        if (business.isTwoFactorEnabled) {
            // Setup a temporary token for 2FA validation
            const tempToken = jwt.sign({ id: business._id, pending2FA: true }, process.env.JWT_SECRET, {
                expiresIn: '5m'
            });
            return res.status(200).json({ 
                success: true, 
                requires2fa: true,
                tempToken,
                message: '2FA verification required'
            });
        }

        sendTokenResponse(business, 200, res);

        // Trigger Notification for Business Login
        try {
            const { sendNotification } = require('../utils/notificationService');
            await sendNotification({
                role: 'user', // Send to the business user themselves
                userId: business._id,
                title: '🔐 New Business Login',
                message: `Hi ${business.brandName || business.businessName}, your Business Account was logged into at ${new Date().toLocaleTimeString()}.`,
                type: 'Security',
                data: { type: 'LOGIN_ALERT', accountType: 'business' }
            });
        } catch (nErr) {
            console.error("Business Login Notification Error:", nErr);
        }
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Send OTP to email
// @route   POST /api/business/send-otp
// @access  Public
exports.sendOTP = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, error: 'Please provide an email' });
        }

        // We allow sending OTP regardless of existence for verification flows
        // Registration check will be handled in the final submission

        let otpRecord = await OTP.findOne({ email });
        const now = new Date();

        if (otpRecord) {
            // Check resend cooldown (1 minute)
            const secondsSinceLastSent = (now - otpRecord.lastSent) / 1000;
            if (secondsSinceLastSent < 60) {
                return res.status(429).json({
                    success: false,
                    error: `Please wait ${Math.ceil(60 - secondsSinceLastSent)} seconds before resending.`
                });
            }

            // Check daily limit (3 per 24h)
            const hoursSinceLastSent = (now - otpRecord.lastSent) / (1000 * 60 * 60);
            if (hoursSinceLastSent >= 24) {
                otpRecord.count = 0;
            }

            if (otpRecord.count >= 3) {
                return res.status(429).json({
                    success: false,
                    error: 'Maximum OTP limit (3 per 24 hours) reached for this email.'
                });
            }
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save OTP to temporary collection
        if (otpRecord) {
            otpRecord.otp = otp;
            otpRecord.count += 1;
            otpRecord.lastSent = now;
            await otpRecord.save();
        } else {
            await OTP.create({
                email,
                otp,
                count: 1,
                lastSent: now
            });
        }

        const message = `Your Pincode Partner Community verification code is: ${otp}. It will expire in 10 minutes.`;
        const html = getOTPTemplate(otp);

        // Send email
        await sendEmail({
            email,
            subject: 'Email Verification Code - Pincode Partner Community',
            message: message,
            html
        });

        // Respond instantly
        res.status(200).json({ 
            success: true, 
            data: 'OTP triggered', 
            otp: process.env.NODE_ENV === 'development' ? otp : undefined 
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Verify OTP
// @route   POST /api/business/verify-otp
// @access  Public
exports.verifyOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ success: false, error: 'Please provide email and OTP' });
        }


        const otpRecord = await OTP.findOne({ email, otp });

        if (!otpRecord) {
            return res.status(400).json({ success: false, error: 'Invalid or expired OTP' });
        }

        // Check if OTP is expired (10 minutes)
        const now = new Date();
        const minsSinceSent = (now - otpRecord.lastSent) / (1000 * 60);
        if (minsSinceSent > 10) {
            return res.status(400).json({ success: false, error: 'OTP has expired. Please resend.' });
        }

        // OTP is valid, remove it
        await OTP.deleteOne({ _id: otpRecord._id });

        res.status(200).json({ success: true, data: 'Email verified' });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Initiate DigiLocker OAuth
// @route   GET /api/business/digilocker/authorize
// @access  Public
exports.authorizeDigiLocker = (req, res) => {
    const client_id = process.env.DIGILOCKER_CLIENT_ID;
    const redirect_uri = process.env.DIGILOCKER_REDIRECT_URI;
    const state = Math.random().toString(36).substring(7); // Simple CSRF protection
    
    // Official DigiLocker Authorization URL
    const authUrl = `https://digitallocker.gov.in/public/oauth2/1/authorize?response_type=code&client_id=${client_id}&redirect_uri=${encodeURIComponent(redirect_uri)}&state=${state}`;
    
    res.status(200).json({ success: true, url: authUrl });
};

// @desc    Handle DigiLocker OAuth Callback
// @route   POST /api/business/digilocker/callback
// @access  Public
exports.handleDigiLockerCallback = async (req, res) => {
    try {
        const { code } = req.body;
        if (!code) {
            return res.status(400).json({ success: false, error: 'Authorization code is missing' });
        }

        const client_id = process.env.DIGILOCKER_CLIENT_ID;
        const client_secret = process.env.DIGILOCKER_CLIENT_SECRET;
        const redirect_uri = process.env.DIGILOCKER_REDIRECT_URI;

        // 1. Exchange 'code' for access token
        const tokenRes = await axios.post('https://digitallocker.gov.in/public/oauth2/1/token', 
            new URLSearchParams({
                code,
                client_id,
                client_secret,
                redirect_uri,
                grant_type: 'authorization_code'
            }), {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            }
        );

        const { access_token } = tokenRes.data;

        // 2. Fetch Aadhaar (e-KYC) data
        // Note: Real implementation would follow DigiLocker's specific e-KYC endpoint or issued documents API
        const identityRes = await axios.get('https://digitallocker.gov.in/public/oauth2/1/user', {
            headers: { 'Authorization': `Bearer ${access_token}` }
        });

        // Simulating data extraction from DigiLocker response
        const userData = identityRes.data;
        
        res.status(200).json({ 
            success: true, 
            data: {
                message: 'Aadhaar verified via DigiLocker Original',
                aadhaarNumber: userData.aadhaar_number || 'XXXXXXXX' + userData.digilockerid.slice(-4),
                name: userData.name
            }
        });
    } catch (err) {
        console.error('DigiLocker Error:', err.response?.data || err.message);
        res.status(500).json({ success: false, error: 'DigiLocker verification failed', details: err.response?.data });
    }
};

// @desc    Check if email or phone exists
// @route   POST /api/business/check-exists
// @access  Public
exports.checkExists = async (req, res) => {
    try {
        const { email, phone } = req.body;

        if (email) {
            // Check if email exists in User model (regular user account)
            const userExists = await User.findOne({ email });
            if (userExists) {
                return res.status(200).json({ exists: true, type: 'email', message: 'Email already registered as a user account. Please use a different email.' });
            }

            // Check if email exists in Business model
            const businessExists = await Business.findOne({ officialEmailAddress: email });
            if (businessExists) {
                return res.status(200).json({ exists: true, type: 'email', message: 'Email already registered for a business' });
            }
        }

        if (phone) {
            const normalizedPhone = phone.replace(/\D/g, "").slice(-10);
            const exists = await Business.findOne({ primaryContactNumber: normalizedPhone });
            if (exists) {
                return res.status(200).json({ exists: true, type: 'phone', message: 'Phone number already registered' });
            }
        }

        res.status(200).json({ exists: false });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get all businesses
// @route   GET /api/business
// @access  Private/Admin
exports.getAllBusinesses = async (req, res, next) => {
    try {
        const businesses = await Business.find().populate('registeredByPartner', 'name partnerId role').sort({ createdAt: -1 });
        
        // Fetch all claims and map them to businesses
        const allClaims = await Claim.find().lean();
        
        const businessesWithClaims = businesses.map(business => {
            const bObj = business.toObject();
            return {
                ...bObj,
                claims: allClaims.filter(claim => claim.businessId && claim.businessId.toString() === business._id.toString())
            };
        });

        res.status(200).json({ success: true, data: businessesWithClaims });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// Public search reads the same few hundred approved listings on every keystroke, and each regex
// query over 13 fields on the remote database took seconds. Keep those listings in memory for a
// minute and filter them here instead. Signed-in users (admin / business owner see extra rows)
// and very large collections still use the database query.
const SEARCH_CACHE_TTL_MS = 60 * 1000;
const SEARCH_CACHE_MAX_DOCS = 5000;
const SEARCH_LITE_FIELDS = ['businessName', 'brandName', 'businessCategory', 'subcategory', 'description',
    'registeredOfficeAddress', 'state', 'city', 'pincode', 'landmark', 'fullAddress', 'gpsCoordinates',
    'primaryContactNumber', 'secondaryContactNumber', 'officialWhatsAppNumber', 'website', 'openingTime',
    'closingTime', 'coverImage', 'gallery', 'businessHours', 'isCurrentlyOpen', 'aadhaarVerified', 'approvalStatus', 'isVerified', 'isPhantom', 'annualTurnover', 'bannerImage', 'updatedAt'];
let searchCache = { at: 0, docs: null, loading: null, tooBig: false };

// A listing with no photo isn't ready to be shown to the public (browse/search/nearby/bot): it still
// exists for its owner to finish, but visitors shouldn't be served a card with no picture. The owner
// still sees their own listing regardless (matched by _id, not this filter).
const HAS_COVER_IMAGE = { coverImage: { $nin: [null, ''] } };

const getSearchableBusinesses = async () => {
    if (searchCache.docs && Date.now() - searchCache.at < SEARCH_CACHE_TTL_MS) return searchCache.docs;
    if (searchCache.loading) return searchCache.loading;
    searchCache.loading = Business.find({ approvalStatus: 'approved', isActive: true, ...HAS_COVER_IMAGE })
        .lean()
        .then((docs) => {
            const tooBig = docs.length > SEARCH_CACHE_MAX_DOCS;
            searchCache = { at: Date.now(), docs: tooBig ? null : docs, loading: null, tooBig };
            return docs;
        })
        .catch((e) => {
            searchCache.loading = null;
            throw e;
        });
    return searchCache.loading;
};

// Same rule as the database query: every word must appear in at least one of the fields
const SEARCH_TEXT_FIELDS = ['businessName', 'brandName', 'description', 'keywords', 'subcategory', 'businessCategory',
    'natureOfBusiness', 'city', 'state', 'area', 'locality', 'landmark', 'fullAddress'];
const matchesSearchWords = (b, words) =>
    words.every((w) =>
        SEARCH_TEXT_FIELDS.some((f) => {
            const v = b[f];
            if (v == null) return false;
            return (Array.isArray(v) ? v.join(' ') : String(v)).toLowerCase().includes(w);
        })
    );

// @desc    Search businesses (Public)
// @route   GET /api/business/search
// @access  Public
exports.searchBusinesses = async (req, res, next) => {
    try {
        const { q, lat, lng, radius = 50 } = req.query; // radius in km
        // This site only ever lists logistics businesses, regardless of what a caller passes.
        const category = 'Logistics & Transportation';
        // Optional: callers that only show a short list (map search box) pass ?limit=25 and get
        // just that many rows with the lighter field set. Without it nothing changes.
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 0, 0), 100);
        
        // Base visibility: must be approved, active, and have a cover photo
        let visibilityQuery = { approvalStatus: 'approved', isActive: true, ...HAS_COVER_IMAGE };

        // If logged in, also show user's own business (even if pending, and even without a photo yet)
        if (req.user) {
            const isBusiness = req.user.constructor.modelName === 'Business';
            const isAdmin = req.user.constructor.modelName === 'Admin';

            if (isAdmin) {
                // Admins see everything? Maybe too much. Let's stick to base + user
                visibilityQuery = {}; // For now, admins see all in search if we want
            } else if (isBusiness) {
                visibilityQuery = {
                    $or: [
                        { approvalStatus: 'approved', isActive: true, ...HAS_COVER_IMAGE },
                        { _id: req.user._id }
                    ]
                };
            }
        }

        // Smart search (same idea as the Pincode Partner bot): filler words in English/Hinglish are ignored,
        // synonyms and Hindi words are understood, keywords are searched, spelling mistakes are fixed.
        const parsed = q ? parseQuery(q) : [];
        const useCache = !req.user && !searchCache.tooBig;
        let businesses;
        let fromCache = false;
        let relaxed = false;

        // one pass of the search for the given words and fields
        const runSearch = async (tokens, fields) => {
            if (useCache) {
                // public visitor: filter the in-memory copy of the approved listings
                const all = await getSearchableBusinesses();
                if (!searchCache.tooBig) {
                    fromCache = true;
                    // copies, because distanceKm is written onto each row below
                    return all
                        .filter((b) => (!tokens.length || matchesTokens(b, tokens, fields)) && (!category || b.businessCategory === category))
                        .map((b) => ({ ...b }));
                }
            }
            fromCache = false;
            const query = { ...visibilityQuery };
            // $and keeps the visibility rule above (which may use $or) intact
            if (tokens.length) query.$and = mongoConditions(tokens, fields);
            if (category) query.businessCategory = category;
            let findQuery = Business.find(query);
            if (limit) findQuery = findQuery.select(SEARCH_LITE_FIELDS.join(' '));
            return findQuery.lean();
        };

        businesses = await runSearch(parsed, SMART_FIELDS);

        if (!businesses.length && parsed.length) {
            // 2) fix spelling mistakes against words that really exist in the data
            const searchable = await getSearchableBusinesses();
            const dictionary = buildDictionary(searchable);
            const fixed = correctTokens(parsed, dictionary);
            if (fixed) businesses = await runSearch(fixed, SMART_FIELDS);

            // 3) still nothing: keep only the main word and match it on the kind of business
            const base = fixed || parsed;
            if (!businesses.length && base.length > 1) {
                // the place the user typed is dropped; only the kind of business is kept
                const places = buildPlaceWords(searchable);
                const byLength = [...base].filter((t) => t.word.length >= 3 && !places.has(t.word)).sort((a, b) => b.word.length - a.word.length);
                for (const t of byLength) {
                    businesses = await runSearch([t], KIND_FIELDS);
                    if (businesses.length) {
                        relaxed = true;
                        break;
                    }
                }
            }
        }

        // A single-word query that is literally the name of a listed category (e.g. the
        // "Restaurants" chip, or "Hotel") means the visitor wants that category, not every
        // business whose keywords happen to mention a related word (a hotel listing "fine
        // dining"/"dhaba by X" among its keywords is not a restaurant). Narrow down to that
        // category alone when it would still leave at least one result.
        if (!category && parsed.length === 1) {
            const qWord = parsed[0].word;
            const candidates = new Set([qWord, singular(qWord), `${qWord}s`]);
            const searchableForCats = useCache ? await getSearchableBusinesses() : businesses;
            const categories = new Set(searchableForCats.map((b) => String(b.businessCategory || '').trim()).filter(Boolean));
            const matchedCategory = Array.from(categories).find((c) => candidates.has(c.toLowerCase()));
            if (matchedCategory) {
                const narrowed = businesses.filter((b) => String(b.businessCategory || '').trim() === matchedCategory);
                if (narrowed.length) businesses = narrowed;
            }
        }

        // Location filtering (Simple mathematical proximity if no 2dsphere index)
        if (lat && lng) {
            const userLat = parseFloat(lat);
            const userLng = parseFloat(lng);

            const withinRadius = (b) => {
                if (!b.gpsCoordinates || !b.gpsCoordinates.lat || !b.gpsCoordinates.lng) return false;

                // Haversine formula for distance calculation
                const R = 6371; // Earth's radius in km
                const dLat = (b.gpsCoordinates.lat - userLat) * Math.PI / 180;
                const dLon = (b.gpsCoordinates.lng - userLng) * Math.PI / 180;
                const a =
                    Math.sin(dLat/2) * Math.sin(dLat/2) +
                    Math.cos(userLat * Math.PI / 180) * Math.cos(b.gpsCoordinates.lat * Math.PI / 180) *
                    Math.sin(dLon/2) * Math.sin(dLon/2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                const d = R * c;

                b.distanceKm = d; // Return raw straight-line distance for backend
                return d <= radius;
            };

            // A listing with no GPS pin can't be measured, so it never counts as "nearby" - showing it
            // anyway (regardless of which city it is actually in) is worse than showing no results for
            // a city that genuinely has no match yet.
            businesses = businesses.filter(withinRadius);

            // Sort by distance
            businesses.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
        } else {
            // Browse / search listings: open ones first, and businesses without any photo go to the bottom
            // best matches first (name / category / keywords), then open-now and photo
            // 0 = the exact word is in the name / category, 1 = in the keywords, 2 = only a synonym matches, 3 = neither
            const exact = exactTokens(parsed);
            businesses = rankBusinesses(
                businesses,
                new Date(),
                parsed.length
                    ? (b) =>
                          matchesTokens(b, exact, NAME_FIELDS)
                              ? 0
                              : matchesTokens(b, exact, STRONG_FIELDS)
                                ? 1
                                : matchesTokens(b, parsed, STRONG_FIELDS)
                                  ? 2
                                  : 3
                    : null
            );
        }

        const total = businesses.length;
        if (limit) {
            businesses = businesses.slice(0, limit);
            if (fromCache) {
                // the database path already returns only the light field set; match it here
                businesses = businesses.map((b) => {
                    const row = { _id: b._id };
                    SEARCH_LITE_FIELDS.forEach((f) => {
                        if (b[f] !== undefined) row[f] = b[f];
                    });
                    if (b.distanceKm !== undefined) row.distanceKm = b.distanceKm;
                    return row;
                });
            }
        }

        res.status(200).json({ success: true, count: businesses.length, total, relaxed, data: businesses });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get single business
// @route   GET /api/business/:id
// @access  Private/Admin
exports.getBusinessById = async (req, res, next) => {
    try {
        const business = await Business.findById(req.params.id).populate('registeredByPartner', 'name partnerId role');
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        const isOwner = !!(req.user && req.user._id.toString() === business._id.toString());
        const isAdmin = !!(req.user && req.user.constructor.modelName === 'Admin');

        // Approval check for public route access (identified by lack of auth/admin context or specific path)
        // If the request URL contains '/public/', we enforce the check unless it's the owner or an admin.
        if (req.originalUrl.includes('/public/') && business.approvalStatus !== 'approved') {
            if (!isOwner && !isAdmin) {
                return res.status(403).json({ success: false, error: 'Business profile is pending approval and currently not visible.' });
            }
        }

        // Owner previewing their own listing should see their latest saved (pending)
        // data, not the stale last-approved snapshot. Public/other viewers only ever
        // see the live approved document (handled above), so this can't leak unapproved
        // edits to anyone but the owner/admin.
        const fullRecord = (isOwner && business.hasPendingChanges && business.pendingUpdates && Object.keys(business.pendingUpdates).length > 0)
            ? { ...business.toObject(), ...business.pendingUpdates }
            : business.toObject();

        // The owner and admins get the whole record. Everyone else gets the public listing only: no Aadhaar/PAN/KYC
        // documents, OTPs, payment or partner details (see utils/publicBusiness.js).
        const data = (isOwner || isAdmin) ? fullRecord : toPublicBusiness(fullRecord);

        res.status(200).json({ success: true, data });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Approve or Reject a business
// @route   PUT /api/business/:id/status
// @access  Private/Admin
exports.updateBusinessStatus = async (req, res, next) => {
    try {
        const { status, reason } = req.body;
        
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, error: 'Invalid status' });
        }

        const business = await Business.findById(req.params.id);
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        business.approvalStatus = status;
        if (status === 'rejected') {
            business.rejectionReason = reason || 'Documents insufficient or invalid';
        } else {
            business.rejectionReason = '';
            business.isVerified = true;
            business.hasPendingChanges = false; // Clear flag once admin has reviewed & approved

            // Merge pending updates if any exist
            if (business.pendingUpdates && (business.pendingUpdates instanceof Map ? business.pendingUpdates.size > 0 : Object.keys(business.pendingUpdates).length > 0)) {
                const updates = business.pendingUpdates instanceof Map 
                    ? Object.fromEntries(business.pendingUpdates) 
                    : business.pendingUpdates;
                
                Object.entries(updates).forEach(([key, value]) => {
                    // Clean up stringified arrays in pending updates
                    let cleanedValue = value;
                    const arrayFields = ['services', 'products', 'subcategory', 'natureOfBusiness', 'serviceAreas', 'gallery', 'catalog', 'keywords'];
                    if (arrayFields.includes(key) && typeof value === 'string') {
                        try {
                            const parsed = JSON.parse(value);
                            if (Array.isArray(parsed)) cleanedValue = parsed;
                        } catch (e) {
                            if (['subcategory', 'natureOfBusiness', 'serviceAreas', 'keywords'].includes(key)) {
                                cleanedValue = value.split(',').map(s => s.trim()).filter(Boolean);
                            }
                        }
                    }
                    business.set(key, cleanedValue);
                });
                
                if (business.pendingUpdates instanceof Map) {
                    business.pendingUpdates.clear();
                } else {
                    business.pendingUpdates = {};
                }
                business.markModified('pendingUpdates');
            }

            // Pay commission to partner if not paid yet
            if (business.registrationSource === 'partner' && business.registeredByPartner && !business.commissionPaid) {
                try {
                    const GlobalSettings = require('../models/GlobalSettings');
                    const settings = await GlobalSettings.findOne() || {};
                    const Partner = require('../models/Partner');
                    const partner = await Partner.findById(business.registeredByPartner);

                    if (partner) {
                        const leadBonus = settings.partnerRegistrationBonus || 100;
                        partner.walletBalance += leadBonus;
                        partner.totalEarnings += leadBonus;
                        partner.leadEarnings = (partner.leadEarnings || 0) + leadBonus;
                        await partner.save();
                        console.log(`[COMMISSION] ₹${leadBonus} lead bonus → Partner ${partner.partnerId}`);
                        
                        // Notify Partner
                        const { sendNotification } = require('../utils/notificationService');
                        await sendNotification({
                            role: 'partner',
                            partnerId: partner._id,
                            title: 'Commission Credited! 💰',
                            message: `₹${leadBonus} lead bonus for "${business.businessName}" has been added to your wallet.`,
                            type: 'Wallet',
                            data: { businessId: business._id, amount: leadBonus, link: '/dashboard/wallet' }
                        });

                        // Referral commission
                        if (partner.referredBy) {
                            const referrer = await Partner.findById(partner.referredBy);
                            if (referrer) {
                                const listingPrice = business.amountPaid || settings.listingPrice || 3540;
                                const commissionRate = (settings.referralRegistrationCommissionPercentage || 1) / 100;
                                const referralCommission = parseFloat((listingPrice * commissionRate).toFixed(2));
                                referrer.walletBalance = parseFloat((referrer.walletBalance + referralCommission).toFixed(2));
                                referrer.totalEarnings = parseFloat((referrer.totalEarnings + referralCommission).toFixed(2));
                                referrer.referralEarnings = parseFloat(((referrer.referralEarnings || 0) + referralCommission).toFixed(2));
                                // Also track specifically as referral lead commission
                                referrer.referralLeadCommissions = parseFloat(((referrer.referralLeadCommissions || 0) + referralCommission).toFixed(2));
                                await referrer.save();
                                console.log(`[COMMISSION] ₹${referralCommission} referral commission (1%) → Referrer ${referrer.partnerId}`);
                                
                                // Notify Referrer
                                await sendNotification({
                                    role: 'partner',
                                    partnerId: referrer._id,
                                    title: 'Referral Earning! 🚀',
                                    message: `You earned ₹${referralCommission} as your referred partner ${partner.name}'s business listing was approved.`,
                                    type: 'Referral',
                                    data: { partnerId: partner._id, amount: referralCommission, link: '/dashboard/wallet' }
                                });
                            }
                        }
                    }
                    business.commissionPaid = true;

                    // Notify Admins (Audit)
                    const { sendNotification } = require('../utils/notificationService');
                    await sendNotification({
                        role: 'admin',
                        adminId: 'all',
                        title: 'Business Approved & Paid ✅',
                        message: `"${business.businessName}" has been approved. Lead bonus (₹100) credited to Partner: ${partner.name} (${partner.partnerId}).`,
                        type: 'Audit',
                        data: { businessId: business._id, partnerId: partner._id, link: '/dashboard/businesses' }
                    });
                } catch (pErr) {
                    console.error('Error crediting commission on approval:', pErr);
                }
            }

            // --- CERTIFICATE GENERATION ---
            try {
                if (!business.certificateId) {
                    business.certificateId = generateCertificateId();
                }
                
                const issuedAt = new Date();
                const expiryDate = new Date();
                expiryDate.setFullYear(expiryDate.getFullYear() + 1);

                const certResult = await generateCertificate({
                    businessName: business.businessName,
                    certificateId: business.certificateId,
                    verificationDate: issuedAt,
                    dbiBusinessId: business._id.toString(),
                    ownerName: business.aadhaarName || business.name || ''
                });

                business.certificateUrl = certResult.certificateUrl;
                business.certificateIssuedAt = issuedAt;
                business.certificateExpiryDate = expiryDate;
                business.certificateStatus = 'issued';

                // Send Email with Certificate
                const certHtml = `
                    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:0;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
                        <div style="background:#1d4ed8;padding:32px 24px;text-align:center;">
                            <h1 style="color:#ffffff;margin:0;font-size:20px;text-transform:uppercase;letter-spacing:2px;">Verification Successful</h1>
                            <p style="color:rgba(255,255,255,0.6);margin:8px 0 0;font-size:13px;">Pincode Partner — Verified Business</p>
                        </div>
                        <div style="padding:28px 32px;">
                            <p style="font-size:15px;color:#374151;">Congratulations <strong>${business.businessName}</strong>!</p>
                            <p style="color:#6b7280;line-height:1.6;">Your business has been verified and successfully listed on <strong>Pincode Partner</strong>. We are pleased to issue your <strong>Verified Digital Certificate</strong>.</p>
                            
                            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:20px 0;text-align:center;">
                                <p style="margin:0 0 8px 0;font-weight:700;color:#111827;">Your Certificate ID: ${business.certificateId}</p>
                                <p style="margin:0;font-size:12px;color:#4b5563;">Validity: ${issuedAt.toLocaleDateString('en-IN')} to ${expiryDate.toLocaleDateString('en-IN')}</p>
                            </div>

                            <p style="color:#6b7280;line-height:1.6;">You can find your certificate attached to this email. You can also verify your status by scanning the QR code on the certificate or using the link below:</p>

                            <div style="text-align:center;margin:28px 0;">
                                <a href="https://pincodepartner.com/verify/${business.certificateId}" 
                                   style="background:#1d4ed8;color:#fff;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:700;font-size:14px;letter-spacing:0.5px;">
                                    View Verification Page
                                </a>
                            </div>

                            <p style="font-size:12px;color:#9ca3af;text-align:center;border-top:1px solid #f3f4f6;padding-top:16px;">
                                For support: <a href="mailto:support@digitalbookofindia.com" style="color:#1d4ed8;">support@digitalbookofindia.com</a>
                            </p>
                        </div>
                        <div style="background:#f1f5f9;padding:16px;text-align:center;">
                            <p style="color:#64748b;font-size:11px;margin:0;">
                                DIGITAL BOOK OF INDIA PRIVATE LIMITED &nbsp;•&nbsp; pincodepartner.com
                            </p>
                        </div>
                    </div>
                `;

                const fs = require('fs');

                // Build attachments - only attach if file exists
                const attachments = [];
                if (fs.existsSync(certResult.certificatePath)) {
                    attachments.push({
                        filename: `DBI-Certificate-${business.certificateId}.pdf`,
                        path: certResult.certificatePath,
                        contentType: 'application/pdf'
                    });
                }


                try {
                    await sendEmail({
                        email: business.officialEmailAddress,
                        subject: 'Your Pincode Partner Verification Certificate',
                        html: certHtml,
                        attachments: attachments
                    });
                    console.log(`[CERTIFICATE] Generated and emailed for ${business.businessName} to ${business.officialEmailAddress}`);
                } catch (emailErr) {
                    console.error(`[CERTIFICATE] Email FAILED for ${business.officialEmailAddress}:`, emailErr.message);
                    // Don't throw - certificate is generated, just email failed
                }

            } catch (certErr) {
                console.error('[CERTIFICATE] Generation failed:', certErr.message);
            }
        }

        await business.save();

        // Send email notification
        if (status === 'rejected') {
            try {
                const rejectionHtml = getRejectionTemplate(business.businessName, business.rejectionReason);
                await sendEmail({
                    email: business.officialEmailAddress,
                    subject: 'Action Required: Your Application Status - Pincode Partner Community',
                    message: `Your application has been rejected. Reason: ${business.rejectionReason}`,
                    html: rejectionHtml
                });

                // Notify Partner (if applicable)
                if (business.registeredByPartner) {
                    const { sendNotification } = require('../utils/notificationService');
                    await sendNotification({
                        role: 'partner',
                        partnerId: business.registeredByPartner,
                        title: 'Application Rejected ❌',
                        message: `Application for "${business.businessName}" was rejected. Reason: ${business.rejectionReason}`,
                        type: 'Audit',
                        data: { businessId: business._id }
                    });
                }
            } catch (emailErr) {
                console.error('Error sending rejection email:', emailErr);
            }
        }

        res.status(200).json({ success: true, data: business });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get all transactions (Admin only)
// @route   GET /api/business/transactions
// @access  Private/Admin
exports.getAllTransactions = async (req, res, next) => {
    try {
        const transactions = await Business.find({ paymentStatus: 'completed' })
            .select('businessName officialEmailAddress primaryContactNumber amountPaid paymentStatus razorpayPaymentId razorpayOrderId razorpaySignature createdAt')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Update business details (Resubmit)
// @route   PUT /api/business/update-details
// @access  Private/Business
exports.updateBusinessDetails = async (req, res, next) => {
    try {
        let business = await Business.findById(req.user.id);
        
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        // Use helper for files
        const updateData = handleBusinessFiles(req, req.body);

        // Parse JSON strings in updateData
        if (req.body.aadhaarVerified !== undefined) updateData.aadhaarVerified = req.body.aadhaarVerified === 'true' || req.body.aadhaarVerified === true;
        if (req.body.gstVerified !== undefined) updateData.gstVerified = req.body.gstVerified === 'true' || req.body.gstVerified === true;

        const fieldsToParse = ['businessHours', 'gpsCoordinates', 'subcategory', 'keywords', 'natureOfBusiness', 'serviceAreas', 'serviceLocations'];
        fieldsToParse.forEach(field => {
            if (typeof updateData[field] === 'string') {
                try {
                    updateData[field] = JSON.parse(updateData[field]);
                } catch (e) {
                    // Fallback to splitting if JSON parse fails for array fields
                }
                
                // If after parsing (or failing) we still have a string for array fields, split it
                if (typeof updateData[field] === 'string' && (field === 'subcategory' || field === 'keywords' || field === 'natureOfBusiness' || field === 'serviceAreas')) {
                    updateData[field] = updateData[field].split(',').map(s => s.trim()).filter(s => s);
                }
            }
        });

        // Parse services and map files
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
            } catch (e) {
                console.error("Failed to parse servicesData", e);
            }
        }

        // Parse products and map files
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
            } catch (e) {
                console.error("Failed to parse productsData", e);
            }
        }

        // Extract fields that do not require admin approval (like businessHours)
        if (updateData.businessHours) {
            business.businessHours = updateData.businessHours;
            delete updateData.businessHours;
        }

        // Always set to pending for re-verification on edits if there are other fields
        if (Object.keys(updateData).length > 0) {
            business.approvalStatus = 'pending';
            business.hasPendingChanges = true;
            business.pendingUpdates = { ...business.pendingUpdates, ...updateData };
        }
        
        business = await business.save();

        // Invalidate public profile cache
        try {
            const CacheService = require('../services/cache.service');
            CacheService.flushByPattern(`*public/${business._id}*`);
        } catch (cacheErr) {
            console.error("Failed to clear cache:", cacheErr);
        }

        // Notify Admins
        const { sendNotification } = require('../utils/notificationService');
        await sendNotification({
            role: 'admin',
            adminId: 'all',
            title: 'Business Edit Request! 📝',
            message: `"${business.businessName}" has submitted changes that require your review. Status moved to Pending.`,
            type: 'Audit',
            data: { businessId: business._id }
        });

        const responseData = (business.hasPendingChanges && business.pendingUpdates && Object.keys(business.pendingUpdates).length > 0)
            ? { ...business.toObject(), ...business.pendingUpdates }
            : business.toObject();

        return res.status(200).json({ success: true, data: responseData, message: "Changes submitted for admin approval" });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Complete KYC (steps 3-8) for a business that registered with the basic details + payment only
// @route   POST /api/business/complete-kyc
// @access  Private (business)
exports.completeKyc = async (req, res, next) => {
    try {
        const business = await Business.findById(req.user.id);
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }
        if (business.kycStatus !== 'pending') {
            return res.status(400).json({ success: false, error: 'KYC is already completed for this business.' });
        }
        if (business.paymentStatus !== 'completed' && business.paymentStatus !== 'pending_partner_settlement') {
            return res.status(402).json({ success: false, error: 'Please complete the payment before KYC.' });
        }

        const data = handleBusinessFiles(req, req.body);

        // Fields the owner must never be able to set from this form
        [
            '_id', 'id', 'password', 'confirmPassword', 'officialEmailAddress', 'primaryContactNumber',
            'paymentStatus', 'amountPaid', 'razorpayOrderId', 'razorpayPaymentId', 'razorpaySignature',
            'razorpayCustomerId', 'subscriptionId', 'subscriptionStatus', 'subscriptionStartDate',
            'subscriptionExpiryDate', 'planType', 'approvalStatus', 'isVerified', 'rejectionReason',
            'role', 'registeredByPartner', 'registrationSource', 'kycStatus', 'kycPending', 'kycCompletedAt',
            'hasPendingChanges', 'pendingUpdates', 'certificateUrl', 'certificateId', 'isEmailVerified',
            'isTwoFactorEnabled', 'twoFactorSecret', 'isActive', 'razorpay_order_id', 'razorpay_payment_id',
            'razorpay_signature', 'fax'
        ].forEach((f) => delete data[f]);

        if (req.body.aadhaarVerified !== undefined) data.aadhaarVerified = req.body.aadhaarVerified === 'true' || req.body.aadhaarVerified === true;
        if (req.body.gstVerified !== undefined) data.gstVerified = req.body.gstVerified === 'true' || req.body.gstVerified === true;

        ['businessHours', 'subcategory', 'keywords', 'natureOfBusiness', 'targetMarket', 'serviceAreas', 'serviceLocations'].forEach((field) => {
            if (typeof data[field] === 'string') {
                try {
                    data[field] = JSON.parse(data[field]);
                } catch (e) {
                    if (field !== 'businessHours' && field !== 'serviceLocations') {
                        data[field] = data[field].split(',').map((s) => s.trim()).filter(Boolean);
                    } else {
                        delete data[field];
                    }
                }
            }
        });

        // Same uniqueness rules as registration
        if (!data.gstNumber || !String(data.gstNumber).trim()) {
            delete data.gstNumber;
        } else {
            data.gstNumber = String(data.gstNumber).trim().toUpperCase();
            const gstExists = await Business.findOne({ gstNumber: data.gstNumber, _id: { $ne: business._id } });
            if (gstExists) {
                return res.status(400).json({ success: false, error: 'A business is already registered with this GST number. Each GST number can only be used once.' });
            }
        }
        if (!data.aadhaarNumber || !String(data.aadhaarNumber).trim()) {
            delete data.aadhaarNumber;
        } else if (/^\d{12}$/.test(String(data.aadhaarNumber).trim())) {
            const encryptedAadhaar = encryptDeterministic(String(data.aadhaarNumber).trim());
            const aadhaarExists = await Business.findOne({ aadhaarNumber: encryptedAadhaar, _id: { $ne: business._id } });
            if (aadhaarExists) {
                return res.status(400).json({ success: false, error: 'A business is already registered with this Aadhaar number. Each Aadhaar can only be used once.' });
            }
        }

        Object.assign(business, data);
        business.kycStatus = 'completed';
        business.kycCompletedAt = new Date();
        business.approvalStatus = 'pending';
        business.rejectionReason = '';
        await business.save();

        try {
            const CacheService = require('../services/cache.service');
            CacheService.flushByPattern(`*public/${business._id}*`);
        } catch (cacheErr) {
            console.error('Failed to clear cache:', cacheErr);
        }

        try {
            await sendEmail({
                email: business.officialEmailAddress,
                subject: 'Your KYC is completed — approval within 3 to 4 days',
                html: `
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:0;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
                    <div style="background:#1d4ed8;padding:32px 24px;text-align:center;">
                        <h1 style="color:#ffffff;margin:0;font-size:20px;text-transform:uppercase;letter-spacing:2px;">KYC Completed</h1>
                        <p style="color:rgba(255,255,255,0.6);margin:8px 0 0;font-size:13px;">Pincode Partner</p>
                    </div>
                    <div style="padding:28px 32px;">
                        <p style="font-size:15px;color:#374151;">Dear <strong>${business.businessName}</strong>,</p>
                        <p style="color:#6b7280;line-height:1.6;">Your KYC is completed. Our team will now verify your details, and your approval will be done within <strong>3 to 4 days</strong>.</p>
                        <p style="color:#6b7280;line-height:1.6;">We will email you as soon as your listing is approved. You will be able to log in to your account after the approval.</p>
                        <p style="font-size:12px;color:#9ca3af;text-align:center;border-top:1px solid #f3f4f6;padding-top:16px;">
                            For support: <a href="mailto:support@digitalbookofindia.com" style="color:#1d4ed8;">support@digitalbookofindia.com</a>
                        </p>
                    </div>
                    <div style="background:#f1f5f9;padding:16px;text-align:center;">
                        <p style="color:#64748b;font-size:11px;margin:0;">DIGITAL BOOK OF INDIA PRIVATE LIMITED &nbsp;•&nbsp; pincodepartner.com</p>
                    </div>
                </div>`,
                attachments: []
            });
        } catch (mailErr) {
            console.error('[KYC] Confirmation email failed:', mailErr.message);
        }

        try {
            const { sendNotification } = require('../utils/notificationService');
            await sendNotification({
                role: 'admin',
                adminId: 'all',
                title: 'KYC Submitted 📄',
                message: `"${business.businessName}" has completed KYC and is ready for verification.`,
                type: 'Audit',
                data: { businessId: business._id }
            });
        } catch (nErr) {
            console.error('KYC admin notification failed:', nErr.message);
        }

        res.status(200).json({ success: true, message: 'KYC submitted for verification', kycStatus: business.kycStatus });
    } catch (err) {
        console.error('[KYC] Failed:', err.message);
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get current logged in business
// @route   GET /api/business/me
// @access  Private
exports.getMe = async (req, res, next) => {
    try {
        const business = req.user;
        const data = (business.hasPendingChanges && business.pendingUpdates && Object.keys(business.pendingUpdates).length > 0)
            ? { ...business.toObject(), ...business.pendingUpdates }
            : business.toObject();
        res.status(200).json({ success: true, data });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};


exports.getNearbyBusinesses = async (req, res, next) => {
    try {
        const { lat, lng, radius = 5000000, category, minRating } = req.query;
        
        if (!lat || !lng) {
            return res.status(400).json({ success: false, error: 'Please provide lat and lng' });
        }

        const userLat = parseFloat(lat);
        const userLng = parseFloat(lng);
        const radiusKm = parseFloat(radius) / 1000;

     
        const latDelta = radiusKm / 111;
        const lngDelta = radiusKm / (111 * Math.cos(userLat * Math.PI / 180));

        let query = {
            approvalStatus: 'approved',
            isActive: true,
            ...HAS_COVER_IMAGE,
            'gpsCoordinates.lat': { $gte: userLat - latDelta, $lte: userLat + latDelta },
            'gpsCoordinates.lng': { $gte: userLng - lngDelta, $lte: userLng + lngDelta }
        };

        if (category) query.businessCategory = new RegExp(category, 'i');

        let businesses = await Business.find(query)
            .select('businessName brandName businessCategory subcategory natureOfBusiness description registeredOfficeAddress state city pincode landmark fullAddress gpsCoordinates primaryContactNumber secondaryContactNumber officialWhatsAppNumber website openingTime closingTime coverImage aadhaarVerified approvalStatus')
            .limit(2000)
            .lean();

        // Calculate exact distance and filter
        const toRad = (deg) => deg * Math.PI / 180;
        const getDistanceKm = (lat1, lon1, lat2, lon2) => {
            const R = 6371;
            const dLat = toRad(lat2 - lat1);
            const dLon = toRad(lon2 - lon1);
            const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
            return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        };

        businesses = businesses
            .filter(b => b.gpsCoordinates && b.gpsCoordinates.lat && b.gpsCoordinates.lng)
            .map(b => ({
                ...b,
                distanceKm: getDistanceKm(userLat, userLng, b.gpsCoordinates.lat, b.gpsCoordinates.lng)
            }))
            .filter(b => b.distanceKm <= radiusKm)
            .sort((a, b) => a.distanceKm - b.distanceKm);

        res.status(200).json({ success: true, count: businesses.length, data: businesses });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// Get token from model, create cookie and send response
const sendTokenResponse = (model, statusCode, res) => {
    // Create token
    const token = model.getSignedJwtToken();
    const isHttps = res.req.secure || res.req.headers['x-forwarded-proto'] === 'https';

    const options = {
        expires: new Date(
            Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
        ),
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? 'None' : 'Lax'
    };

    res
        .status(statusCode)
        .cookie('token', token, options)
        .json({
            success: true,
            token,
            status: model.approvalStatus,
            rejectionReason: model.rejectionReason,
            kycStatus: model.kycStatus
        });
};

// @desc    Generate 2FA Secret and QR Code
// @route   POST /api/business/2fa/generate
// @access  Private
exports.generate2FA = async (req, res, next) => {
    try {
        const business = await Business.findById(req.user.id);
        if (!business) return res.status(404).json({ success: false, error: 'Business not found' });

        const secret = speakeasy.generateSecret({
            name: `Pincode Partner (${business.officialEmailAddress})`
        });

        const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);

        // We do temporarily send the secret back because the user needs to save it before verifying
        // We will only save it to DB once they verify it successfully in the next step
        res.status(200).json({
            success: true,
            secret: secret.base32,
            qrCodeUrl
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Verify and Enable 2FA
// @route   POST /api/business/2fa/verify-enable
// @access  Private
exports.verifyAndEnable2FA = async (req, res, next) => {
    try {
        const { token, secret } = req.body;
        if (!token || !secret) return res.status(400).json({ success: false, error: 'Token and secret are required' });

        const isValid = speakeasy.totp.verify({
            secret: secret,
            encoding: 'base32',
            token: token
        });

        if (!isValid) {
            return res.status(400).json({ success: false, error: 'Invalid 2FA token' });
        }

        await Business.findByIdAndUpdate(req.user.id, {
            isTwoFactorEnabled: true,
            twoFactorSecret: secret
        });

        res.status(200).json({ success: true, message: '2FA has been enabled successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Disable 2FA
// @route   POST /api/business/2fa/disable
// @access  Private
exports.disable2FA = async (req, res, next) => {
    try {
        const { token } = req.body;
        if (!token) return res.status(400).json({ success: false, error: 'Token is required' });

        const business = await Business.findById(req.user.id).select('+twoFactorSecret');
        if (!business) return res.status(404).json({ success: false, error: 'Business not found' });

        if (!business.isTwoFactorEnabled || !business.twoFactorSecret) {
            return res.status(400).json({ success: false, error: '2FA is not enabled' });
        }

        const isValid = speakeasy.totp.verify({
            secret: business.twoFactorSecret,
            encoding: 'base32',
            token: token
        });

        if (!isValid) {
            return res.status(400).json({ success: false, error: 'Invalid 2FA token' });
        }

        business.isTwoFactorEnabled = false;
        business.twoFactorSecret = undefined;
        await business.save();

        res.status(200).json({ success: true, message: '2FA has been disabled successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Logout business / clear cookie
// @route   GET /api/business/logout
// @access  Public
exports.logoutBusiness = async (req, res, next) => {
    res.cookie('token', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax'
    });

    res.status(200).json({
        success: true,
        data: {}
    });
};

// @desc    Verify 2FA login step
// @route   POST /api/business/2fa/verify-login
// @access  Public
exports.verify2FALogin = async (req, res, next) => {
    try {
        const { tempToken, token } = req.body;
        if (!tempToken || !token) return res.status(400).json({ success: false, error: 'Temp token and 2FA token are required' });

        // Verify temp token
        const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
        if (!decoded.pending2FA) {
            return res.status(400).json({ success: false, error: 'Invalid token type' });
        }

        const business = await Business.findById(decoded.id).select('+twoFactorSecret');
        if (!business) return res.status(404).json({ success: false, error: 'Business not found' });

        if (!business.isTwoFactorEnabled || !business.twoFactorSecret) {
            return res.status(400).json({ success: false, error: '2FA is not enabled for this account' });
        }

        const isValid = speakeasy.totp.verify({
            secret: business.twoFactorSecret,
            encoding: 'base32',
            token: token
        });

        if (!isValid) {
            return res.status(400).json({ success: false, error: 'Invalid 2FA token' });
        }

        // Issue actual login token
        sendTokenResponse(business, 200, res);

        // Trigger Notification for Business Login (2FA)
        try {
            const { sendNotification } = require('../utils/notificationService');
            await sendNotification({
                role: 'user',
                userId: business._id,
                title: '🔐 New Business Login (2FA)',
                message: `Hi ${business.brandName || business.businessName}, your Business Account was logged into (2FA verified) at ${new Date().toLocaleTimeString()}.`,
                type: 'Security',
                data: { type: 'LOGIN_ALERT', accountType: 'business' }
            });
        } catch (nErr) {
            console.error("Business 2FA Login Notification Error:", nErr);
        }
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Forgot Password - Send OTP
// @route   POST /api/business/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, error: 'Please provide an email address' });
        }

        const business = await Business.findOne({ officialEmailAddress: email });
        if (!business) {
            return res.status(404).json({ success: false, error: 'No business found with this email' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save OTP to temporary collection
        await OTP.findOneAndUpdate(
            { email },
            { otp, createdAt: Date.now() },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        // Send Email
        try {
            const html = getResetOTPTemplate(business.businessName, otp);

            await sendEmail({
                email,
                subject: 'Password Reset OTP - Pincode Partner Community',
                html
            });
        } catch (mailErr) {
            console.error('Forgot password email failed:', mailErr);
        }

        res.status(200).json({ success: true, message: 'Reset OTP sent to your email' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Reset Password
// @route   POST /api/business/reset-password
// @access  Public
exports.resetPassword = async (req, res, next) => {
    try {
        const { email, otp, password } = req.body;

        if (!email || !otp || !password) {
            return res.status(400).json({ success: false, error: 'Please provide all required fields' });
        }

        // Verify OTP
        const otpRecord = await OTP.findOne({ email, otp });
        if (!otpRecord) {
            return res.status(400).json({ success: false, error: 'Invalid or expired OTP' });
        }

        const business = await Business.findOne({ officialEmailAddress: email });
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        // Update password (pre-save hook will hash it)
        business.password = password;
        await business.save();

        // Remove OTP
        await OTP.deleteOne({ _id: otpRecord._id });

        // Send confirmation email
        try {
            const successMsg = "Your business account password has been successfully reset. You have been automatically logged in.";
            const html = getUserNotificationTemplate(
                business.businessName,
                'Password Reset Success',
                successMsg,
                '✅',
                '#1d4ed8'
            );

            await sendEmail({
                email,
                subject: 'Password Reset Successful - Pincode Partner',
                html
            });
        } catch (mailErr) {
            console.error('Reset confirmation email failed:', mailErr);
        }

        res.status(200).json({ 
            success: true, 
            message: 'Password reset successful.',
            token: business.getSignedJwtToken()
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Regenerate a certificate for a business
// @route   POST /api/business/:id/regenerate-certificate
// @access  Private/Admin
exports.regenerateCertificate = async (req, res, next) => {
    try {
        const business = await Business.findById(req.params.id);
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        if (business.approvalStatus !== 'approved') {
            return res.status(400).json({ success: false, error: 'Business must be approved to generate a certificate' });
        }

        // Generate or reuse ID
        if (!business.certificateId) {
            business.certificateId = generateCertificateId();
        }

        const issuedAt = business.certificateIssuedAt || new Date();
        const expiryDate = business.certificateExpiryDate || new Date(new Date().setFullYear(new Date().getFullYear() + 1));

        const certResult = await generateCertificate({
            businessName: business.businessName,
            certificateId: business.certificateId,
            verificationDate: issuedAt,
            dbiBusinessId: business._id.toString(),
            ownerName: business.aadhaarName || business.name || ''
        });

        business.certificateUrl = certResult.certificateUrl;
        business.certificateIssuedAt = issuedAt;
        business.certificateExpiryDate = expiryDate;
        business.certificateStatus = 'issued';
        await business.save();

        // Send Email
        const certHtml = `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:0;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
                <div style="background:#1d4ed8;padding:32px 24px;text-align:center;">
                    <h1 style="color:#ffffff;margin:0;font-size:20px;text-transform:uppercase;letter-spacing:2px;">Digital Certificate</h1>
                    <p style="color:rgba(255,255,255,0.6);margin:8px 0 0;font-size:13px;">Pincode Partner — Verified Business</p>
                </div>
                <div style="padding:28px 32px;">
                    <p style="font-size:15px;color:#374151;">Hello <strong>${business.businessName}</strong>,</p>
                    <p style="color:#6b7280;line-height:1.6;">Your <strong>Verified Digital Certificate</strong> has been regenerated. You can find it attached to this email.</p>
                    
                    <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:20px 0;text-align:center;">
                        <p style="margin:0 0 8px 0;font-weight:700;color:#111827;">Certificate ID: ${business.certificateId}</p>
                        <p style="margin:0;font-size:12px;color:#4b5563;">Validity: ${issuedAt.toLocaleDateString('en-IN')} to ${expiryDate.toLocaleDateString('en-IN')}</p>
                    </div>

                    <div style="text-align:center;margin:28px 0;">
                        <a href="https://pincodepartner.com/verify/${business.certificateId}" 
                           style="background:#1d4ed8;color:#fff;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:700;font-size:14px;letter-spacing:0.5px;">
                            View Verification Page
                        </a>
                    </div>
                </div>
                <div style="background:#f1f5f9;padding:16px;text-align:center;">
                    <p style="color:#64748b;font-size:11px;margin:0;">
                        DIGITAL BOOK OF INDIA PRIVATE LIMITED &nbsp;•&nbsp; pincodepartner.com
                    </p>
                </div>
            </div>
        `;

        await sendEmail({
            email: business.officialEmailAddress,
            subject: 'Regenerated: Your Pincode Partner Verification Certificate',
            html: certHtml,
            attachments: [
                {
                    filename: `DBI-Certificate-${business.certificateId}.pdf`,
                    path: certResult.certificatePath,
                    contentType: 'application/pdf'
                }
            ]
        });

        res.status(200).json({
            success: true,
            message: 'Certificate regenerated and emailed successfully',
            certificateUrl: business.certificateUrl
        });

    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Open the business's issued certificate directly (PDF in the browser).
//          Generates it on the spot if it was never issued or the file is missing.
// @route   GET /api/business/:id/certificate
// @access  Public (approved businesses only)
exports.viewCertificate = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongooseLib.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ success: false, error: 'Certificate not found' });
        }

        const business = await Business.findById(id);
        if (!business || business.approvalStatus !== 'approved') {
            return res.status(404).json({ success: false, error: 'Certificate not found' });
        }

        const certificateId = business.certificateId || generateCertificateId();
        const filePath = nodePath.join(__dirname, '../uploads/certificates', `${certificateId}.pdf`);

        if (!business.certificateId || !nodeFs.existsSync(filePath)) {
            const issuedAt = business.certificateIssuedAt || new Date();
            const expiry = business.certificateExpiryDate || new Date(new Date().setFullYear(issuedAt.getFullYear() + 1));

            const result = await generateCertificate({
                businessName: business.businessName,
                certificateId,
                verificationDate: issuedAt,
                dbiBusinessId: business._id.toString(),
                ownerName: business.aadhaarName || business.name || ''
            });

            await Business.updateOne({ _id: business._id }, {
                $set: {
                    certificateId,
                    certificateUrl: result.certificateUrl,
                    certificateIssuedAt: issuedAt,
                    certificateExpiryDate: expiry,
                    certificateStatus: 'issued'
                }
            });
        }

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="DBI-Certificate-${certificateId}.pdf"`);
        res.setHeader('Cache-Control', 'public, max-age=300');
        nodeFs.createReadStream(filePath).pipe(res);
    } catch (err) {
        console.error('[CERTIFICATE] view failed:', err.message);
        res.status(500).json({ success: false, error: 'Could not open the certificate' });
    }
};

// @desc    Verify certificate and get business details
// @route   GET /api/business/verify-certificate/:certificateId
// @access  Public
exports.verifyCertificate = async (req, res, next) => {
    try {
        const business = await Business.findOne({ 
            certificateId: req.params.certificateId,
            approvalStatus: 'approved'
        }).select('businessName brandName businessCategory ownerPhoto ownerName primaryContactNumber officialEmailAddress certificateId certificateIssuedAt certificateExpiryDate certificateStatus isVerified category logo');

        if (!business) {
            return res.status(404).json({ success: false, error: 'Invalid Certificate ID or Business not verified' });
        }

        res.status(200).json({
            success: true,
            data: business
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Send WhatsApp notification for successful verification (pre-payment)
// @route   POST /api/business/whatsapp-verification-success
// @access  Public
exports.whatsappVerificationSuccess = async (req, res, next) => {
    try {
        const { phone, businessName } = req.body;
        
        // WhatsApp Automation Logic (Placeholder for real API)
        console.log(`[WhatsApp Automation] Sending success message to ${phone} for ${businessName}`);
        
        // If they have a WhatsApp API integrated, call it here.
        // For now, we simulate success to allow the frontend to proceed.
        
        res.status(200).json({
            success: true,
            message: 'WhatsApp notification triggered'
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get Search Suggestions
// @route   GET /api/business/suggestions
// @access  Public
const categoryKeywords = {
    "Shopping": ["Wholesale", "Retail", "Garments", "Footwear", "Accessories", "Electronics", "Gifts", "Boutique", "Showroom", "Textiles"],
    "Food & Beverage": ["Fine Dining", "Fast Food", "Cafe", "Bakery", "Pure Veg", "Non-Veg", "Catering", "Continental", "Street Food", "Sweets"],
    "Real Estate": ["Residential", "Commercial", "Plots", "Luxury Homes", "Property Management", "Leasing", "Investment", "Consultant", "Apartments", "Villas"],
    "Automobile": ["Car Repair", "Bike Service", "Auto Parts", "Showroom", "Accessories", "Tires", "Battery", "Insurance", "Customization", "Lubricants"],
    "IT & Software": ["Software Development", "Web Designing", "Mobile Apps", "Cloud Services", "Cyber Security", "Digital Marketing", "IT Consultant", "Hardware", "Networking", "ERP Solutions"],
    "Beauty & Wellness": ["Unisex Salon", "Bridal Makeup", "Skin Treatment", "Hair Styling", "Spa", "Yoga Center", "Fitness Gym", "Ayurveda", "Wellness Clinic", "Organic Care"],
    "Education": ["Coaching Center", "Tuition", "Skill Training", "School", "College", "Language Classes", "Digital Marketing", "Computer Lab", "Library", "Career Guide"],
    "Healthcare": ["Clinic", "Pharmacy", "Diagnostics", "Hospitals", "Dental Care", "Opticians", "Nursing Home", "Physiotherapy", "Specialists", "General Physician"],
    "Religious Organizations": ["Temple", "Church", "Mosque", "Gurudwara", "Spiritual", "Community", "Worship", "Charity", "Peace Center", "Ashram"],
    "Professional Services": ["Legal Services", "Taxation", "Audit", "Architecture", "Design Agency", "Security Services", "Courier", "Interior Designer", "Event Planner", "Marketing"],
    "Travel & Tourism": ["Tour Packages", "Hotel Booking", "Taxi Service", "Rentals", "Flight Booking", "Visa", "Honeymoon", "Pilgrimage", "Adventures", "Staycation"],
    "Spiritual Centers": ["Yoga", "Meditation", "Healing", "Enlightenment", "Soul", "Inner Peace", "Guru", "Mindfulness", "Retreat", "Wellness"],
    "Computer Service": ["Repair", "Accessories", "Data Recovery", "Software", "Printers", "Networking", "CCTV", "Hardware", "Maintenance", "Consulting"],
    "Home Services": ["Electrician", "Plumber", "AC Service", "Cleaning", "Pest Control", "Carpenter", "Painter", "Interior", "Appliances", "Gardening"]
};

// Places REMOVED entirely from logic
const indianCities = []; 

exports.getSearchSuggestions = async (req, res, next) => {
    try {
        const { q, category, subcategory, lat, lng, city, state, page = 1, limit = 20 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const maxLimit = parseInt(limit);
        
        const lookupKeys = [];
        if (category) lookupKeys.push(category);
        if (subcategory) {
            if (typeof subcategory === 'string') {
                subcategory.split(',').forEach(s => lookupKeys.push(s.trim()));
            } else if (Array.isArray(subcategory)) {
                subcategory.forEach(s => lookupKeys.push(s));
            }
        }

        let allPotentialSuggestions = [];

        // 1. Contextual Keywords (Highest Priority)
        let recommendedKeywords = new Set();
        lookupKeys.forEach(key => {
            // Check exact match and also partial matches in categoryKeywords keys
            if (categoryKeywords[key]) {
                categoryKeywords[key].forEach(k => recommendedKeywords.add(k));
            }
            // Fallback: check if the key is a partial match for any category (e.g., "IT" matches "IT & Software")
            Object.keys(categoryKeywords).forEach(catKey => {
                if (catKey.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(catKey.toLowerCase())) {
                    categoryKeywords[catKey].forEach(k => recommendedKeywords.add(k));
                }
            });
        });

        // Static generic keywords REMOVED PER USER REQUEST to prevent "Home Delivery" noise in all categories
        
        // --- ADVANCED KEYWORD DISCOVERY FOR CATEGORIES --- ADVANCED KEYWORD DISCOVERY FOR CATEGORIES ---
        // If we have a category but few subcategories, fetch intelligent industry terms
        if (allPotentialSuggestions.length < 15 && category) {
            try {
                // 1. Specialized Industry Dictionary (High Quality Hand-Picked Tags)
                const industryPacks = {
                    "Chinese Restaurant": ["Dim Sum", "Noodles", "Wok", "Szechuan", "Cantonese", "Spring Rolls", "Fried Rice", "Manchurian", "Dumplings", "Chopsticks"],
                    "Italian Restaurant": ["Pasta", "Pizza", "Lasagna", "Risotto", "Gelato", "Wine", "Tiramisu", "Bruschetta", "Spaghetti"],
                    "Software Company": ["Cloud Computing", "SaaS", "Mobile App Development", "Custom Software", "ERP Solutions", "UI/UX Design", "Web Development", "Cybersecurity", "AI Solutions"],
                    "Real Estate Agency": ["Residential", "Commercial", "Plots", "Luxury Homes", "Rental Property", "Property Management", "Investment", "Real Estate Consultant"],
                    "Beauty Salon": ["Hair Styling", "Facial", "Makeup", "Manicure", "Pedicure", "Bridal Makeup", "Skin Treatment", "Waxing", "Spa"],
                    "Car Repair": ["Oil Change", "Engine Tuning", "Brake Repair", "Alignment", "Car Wash", "Tire Service", "Dent Painting", "AC Repair"],
                    "Clinic": ["Consultation", "Diagnostics", "Health Checkup", "Pharmacy", "Specialist", "Lab Tests", "Vaccination"],
                    "Kirana Store": ["Grocery", "FMCG", "Daily Needs", "Dairy Products", "Stationery", "Home Delivery"],
                    "Electronics": ["Mobile Phones", "Laptops", "Accessories", "Home Appliances", "CCTV", "Repair Service"]
                };

                // Find matching pack
                const packKey = Object.keys(industryPacks).find(k => category.toLowerCase().includes(k.toLowerCase()));
                if (packKey) {
                    industryPacks[packKey].forEach(term => {
                        if (allPotentialSuggestions.length < 25 && !allPotentialSuggestions.some(s => s.text.toLowerCase() === term.toLowerCase())) {
                            allPotentialSuggestions.push({ text: term, type: "CATEGORY" });
                        }
                    });
                }

                // 2. Intelligent Discovery via Wikipedia (Fallback/Expansion) - LOCALIZED TO INDIA/CITY
                // Use a larger limit to ensure we get 100+ high-quality results after filtering
                const locationContext = city ? `${city}, India` : "India";
                const searchQuery = `${category} in ${locationContext}`;
                
                const wikiUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&format=json&search=${encodeURIComponent(searchQuery)}&limit=100`;
                const wikiRes = await fetch(wikiUrl);
                const wikiData = await wikiRes.json();

                if (wikiData[1] && wikiData[1].length > 0) {
                    const blacklist = ["academic", "cannabis", "marijuana", "head shop", "horse equipment", "livestock", "farming equipment", "teacher supplies", "jails & prisons", "props", "duty free", "department", "university", "school", "history of", "list of", "outline of", "index of", "category:", "portal:", "file:", "talk:"];
                    
                    // Specific location blacklist to remove non-Indian cities if they still appear
                    const globalCities = ["moscow", "atlanta", "london", "paris", "new york", "dubai", "singapore", "tokyo", "beijing", "sydney", "toronto", "istanbul"];

                    wikiData[1].forEach(term => {
                        const lowerTerm = term.toLowerCase();
                        const isBlacklisted = blacklist.some(b => lowerTerm.includes(b));
                        const isGlobalCity = globalCities.some(c => lowerTerm.includes(c));
                        const isDuplicate = allPotentialSuggestions.some(s => s.text.toLowerCase() === lowerTerm);
                        const isIrrelevant = lowerTerm === category.toLowerCase() || lowerTerm.length < 3 || lowerTerm.length > 50;

                        if (!isBlacklisted && !isGlobalCity && !isDuplicate && !isIrrelevant && allPotentialSuggestions.length < 100) {
                            allPotentialSuggestions.push({ text: term, type: "GOOGLE" });
                        }
                    });
                }

                // 3. Extra Local Discovery (Search for the category in the same city/state)
                if (allPotentialSuggestions.length < 100) {
                    const extraQuery = `${category} businesses in ${state || "India"}`;
                    const extraRes = await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&format=json&search=${encodeURIComponent(extraQuery)}&limit=50`);
                    const extraData = await extraRes.json();
                    if (extraData[1]) {
                        extraData[1].forEach(term => {
                            const lowerTerm = term.toLowerCase();
                            if (!allPotentialSuggestions.some(s => s.text.toLowerCase() === lowerTerm) && allPotentialSuggestions.length < 100) {
                                allPotentialSuggestions.push({ text: term, type: "GOOGLE" });
                            }
                        });
                    }
                }

            } catch (wikiErr) {
                console.error("Discovery error:", wikiErr);
            }
        }
        
        // Final fallback if still short
        if (allPotentialSuggestions.length < 40 && category) {
            const genericExtensions = ["Services", "Solutions", "Experts", "Center", "Store", "Near Me", "Online", "Consultant", "Professional", "Best", "Top Rated", "Authorized", "Wholesale", "Retail", "Dealer"];
            genericExtensions.forEach(ext => {
                const term = `${category} ${ext}`;
                if (allPotentialSuggestions.length < 100 && !allPotentialSuggestions.some(s => s.text.toLowerCase() === term.toLowerCase())) {
                    allPotentialSuggestions.push({ text: term, type: "CATEGORY" });
                }
            });
        }
        
        const keywordBlacklist = [
            "cannabis", "dispensary", "marijuana", "head shop", "horse equipment", "livestock", 
            "farming equipment", "teacher supplies", "jails & prisons", "props", "duty free", "academic", "university", "department of"
        ];

        // 2. Filter and Combine
        if (!q || q.length < 1) {
            // If no query, show discovered keywords + main subcategories of this category
            let subCatsOfSelected = [];
            if (category) {
                const mainCat = await MainCategory.findOne({ name: category });
                if (mainCat) {
                    // Increased limit to show all subcategories (up to 100)
                    const subDocs = await MainSubcategory.find({ mainCategory: mainCat._id }).limit(100).select('name');
                    subCatsOfSelected = subDocs.map(s => ({ text: s.name, type: 'subcategory' }));
                }
            }

            // Combine category-specific subcategories with our discovered keywords
            // We NO LONGER inject the generic "Home Delivery" keywords here unless it's a generic business
            const combinedResults = [
                ...subCatsOfSelected,
                ...allPotentialSuggestions
            ];

            // If we still have very few results, ONLY then add a few generic but useful ones
            if (combinedResults.length < 10) {
                Array.from(recommendedKeywords)
                    .filter(k => !keywordBlacklist.some(b => k.toLowerCase().includes(b)))
                    .forEach(k => {
                        if (combinedResults.length < 25) {
                            combinedResults.push({ text: k, type: 'recommended' });
                        }
                    });
            }

            allPotentialSuggestions = combinedResults;
        } else {
            const query = q.toLowerCase();
            
            const filteredKeywords = Array.from(recommendedKeywords)
                .filter(k => k.toLowerCase().includes(query))
                .filter(k => !keywordBlacklist.some(b => k.toLowerCase().includes(b)))
                .map(k => ({ text: k, type: 'keyword' }));

            // DB matches
            const regex = new RegExp(q, 'i');
            const [businesses, mainCats, subCats] = await Promise.all([
                Business.find({ businessName: regex, approvalStatus: 'approved' }).limit(10).select('businessName'),
                MainCategory.find({ name: regex }).limit(10).select('name'),
                MainSubcategory.find({ name: regex }).limit(50).select('name')
            ]);

            // Indian specific categories fallback
            const indianCats = [
                "IT Sector", "Software Development", "Web Designing", "Digital Marketing Agency", 
                "BPO / Call Center", "Cyber Cafe", "Mobile App Development", "Computer Training Institute",
                "Kirana Store", "Pan Shop", "Tiffin Service", "Dhaba", "Chakki (Flour Mill)", 
                "Tailor (Darzi)", "Tent House", "Cycle Repair Shop", "E-Rickshaw Charging", "Bangle Shop"
            ].filter(c => c.toLowerCase().includes(query)).map(c => ({ text: c, type: 'category' }));

            // Wikipedia Refined Fetch
            let wikiSuggestions = [];
            if (q.length > 2) {
                try {
                    const axios = require('axios');
                    const wikiRes = await axios.get(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=20&namespace=0&format=json&origin=*`);
                    if (wikiRes.data && wikiRes.data[1]) {
                        wikiSuggestions = wikiRes.data[1]
                            .filter(term => !keywordBlacklist.some(b => term.toLowerCase().includes(b)))
                            .filter(term => term.toLowerCase() !== q.toLowerCase())
                            .slice(0, 15)
                            .map(term => ({ text: term, type: 'keyword' }));
                    }
                } catch (e) {}
            }

            allPotentialSuggestions = [
                ...filteredKeywords,
                ...mainCats.map(c => ({ text: c.name, type: 'category' })),
                ...indianCats,
                ...subCats.map(s => ({ text: s.name, type: 'subcategory' })),
                ...businesses.map(b => ({ text: b.businessName, type: 'business' })),
                ...wikiSuggestions
            ];
        }

        // Remove duplicates
        const seen = new Set();
        const uniqueSuggestions = allPotentialSuggestions.filter(s => {
            const key = s.text.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });

        const paginatedData = uniqueSuggestions.slice(skip, skip + maxLimit);
        let hasMore = uniqueSuggestions.length > (skip + maxLimit);

        res.status(200).json({ 
            success: true, 
            data: paginatedData,
            hasMore,
            total: allPotentialSuggestions.length
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
// @desc    Update business (Admin only - Direct)
// @route   PUT /api/business/:id
// @access  Private/Admin
exports.updateBusinessByAdmin = async (req, res, next) => {
    try {
        let business = await Business.findById(req.params.id);
        if (!business) {
            return res.status(404).json({ success: false, error: 'Business not found' });
        }

        let updateData = handleBusinessFiles(req, req.body);
        
        // Parse complex objects if sent as strings (important for FormData)
        if (typeof updateData.businessHours === 'string') {
            try { updateData.businessHours = JSON.parse(updateData.businessHours); } catch (e) {}
        }
        if (typeof updateData.gpsCoordinates === 'string') {
            try { updateData.gpsCoordinates = JSON.parse(updateData.gpsCoordinates); } catch (e) {}
        }
        if (typeof updateData.serviceLocations === 'string') {
            try { updateData.serviceLocations = JSON.parse(updateData.serviceLocations); } catch (e) {}
        }
        
        // Parse array fields if sent as strings
        const arrayFields = ['services', 'products', 'subcategory', 'natureOfBusiness', 'serviceAreas', 'gallery', 'catalog', 'keywords'];
        arrayFields.forEach(field => {
            if (typeof updateData[field] === 'string') {
                try {
                    const parsed = JSON.parse(updateData[field]);
                    if (Array.isArray(parsed)) updateData[field] = parsed;
                } catch (e) {
                    if (['subcategory', 'natureOfBusiness', 'serviceAreas', 'keywords'].includes(field)) {
                        updateData[field] = updateData[field].split(',').map(s => s.trim()).filter(Boolean);
                    }
                }
            }
        });

        // Apply updates
        Object.keys(updateData).forEach(key => {
            if (key !== '_id' && key !== 'id') {
                business.set(key, updateData[key]);
            }
        });

        await business.save();

        res.status(200).json({ success: true, data: business });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
