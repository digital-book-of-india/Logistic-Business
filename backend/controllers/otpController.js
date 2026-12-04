const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const PhoneOTP = require('../models/PhoneOTP');
const PhoneVerification = require('../models/PhoneVerification');
const User = require('../models/User');
const Business = require('../models/Business');
const smsService = require('../services/smsService');

// @desc    Send OTP to phone
// @route   POST /api/otp/send-otp
// @access  Public
exports.sendOTP = async (req, res) => {
    const { phone, isRegistration = false } = req.body;

    if (!phone) {
        return res.status(400).json({ success: false, error: 'Please provide a phone number' });
    }

    try {
        // If it's a registration flow, check if phone is already registered
        if (isRegistration) {
            const existingUser = await User.findOne({ phone });
            const existingBusiness = await Business.findOne({
                $or: [{ primaryContactNumber: phone }, { secondaryContactNumber: phone }]
            });

            if (existingUser || existingBusiness) {
                return res.status(400).json({
                    success: false,
                    error: 'Phone number already registered in our database'
                });
            }
        }

        let otpRecord = await PhoneOTP.findOne({ phone });

        const now = new Date();

        if (otpRecord) {
            // Check resend cooldown (1 minute)
            const secondsSinceLastSent = (now - otpRecord.lastSent) / 1000;
            if (secondsSinceLastSent < 60) { // 1 minute
                return res.status(429).json({
                    success: false,
                    error: `Please wait ${Math.ceil(60 - secondsSinceLastSent)} seconds before resending your next OTP.`
                });
            }

            // Check hard rate limit (Max 3 OTPs per 24 hours)
            const hoursSinceLastSent = (now - otpRecord.lastSent) / (1000 * 60 * 60);
            
            // If it's a new 24h window, reset count
            if (hoursSinceLastSent >= 24) {
                otpRecord.count = 0;
            }

            if (otpRecord.count >= 3) {
                return res.status(429).json({
                    success: false,
                    error: 'Maximum OTP limit (3 per 24 hours) reached for this number. Please try again after 24 hours.'
                });
            }
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        if (otpRecord) {
            otpRecord.otp = hashedOtp;
            otpRecord.expiresAt = expiresAt;
            otpRecord.attempts = 0;
            otpRecord.count += 1;
            otpRecord.lastSent = now;
            await otpRecord.save();
        } else {
            await PhoneOTP.create({
                phone,
                otp: hashedOtp,
                expiresAt,
                count: 1,
                lastSent: now
            });
        }

        // Send SMS
        await smsService.sendOTP(phone, otp);

        res.status(200).json({
            success: true,
            message: 'OTP sent successfully'
        });

    } catch (error) {
        console.error('Send OTP Error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to send OTP'
        });
    }
};

// @desc    Verify OTP and Login/Register
// @route   POST /api/otp/verify-otp
// @access  Public
exports.verifyOTP = async (req, res) => {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
        return res.status(400).json({ success: false, error: 'Please provide phone and OTP' });
    }

    try {
        const otpRecord = await PhoneOTP.findOne({ phone });

        if (!otpRecord) {
            return res.status(400).json({ success: false, error: 'No OTP found for this number. Please resend.' });
        }

        // Check attempts (Max 3)
        if (otpRecord.attempts >= 3) {
            return res.status(400).json({ success: false, error: 'Too many incorrect attempts. Please resend OTP.' });
        }

        // Check expiry
        if (new Date() > otpRecord.expiresAt) {
            return res.status(400).json({ success: false, error: 'OTP has expired. Please resend.' });
        }

        // Verify OTP
        const isMatch = await bcrypt.compare(otp, otpRecord.otp);

        if (!isMatch) {
            otpRecord.attempts += 1;
            await otpRecord.save();
            return res.status(400).json({ success: false, error: 'Invalid OTP' });
        }

        // Save phone verification to database
        try {
            await PhoneVerification.findOneAndUpdate(
                { phone },
                {
                    phone,
                    verifiedAt: new Date(),
                    ipAddress: req.ip,
                    userAgent: req.get('user-agent'),
                    status: 'verified'
                },
                { upsert: true, new: true }
            );
        } catch (verificationError) {
            console.error('Error saving phone verification:', verificationError);
            // Don't block the OTP verification flow, just log the error
        }

        // Success - Find or create person
        let person = await User.findOne({ phone });
        let type = 'user';

        if (!person) {
            person = await Business.findOne({ 
                $or: [{ primaryContactNumber: phone }, { secondaryContactNumber: phone }] 
            });
            type = 'business';
        }

        if (person) {
            person.isPhoneVerified = true;
            await person.save();
        } else {
            // Note: In a production app, you might want to redirect to a profile completion page
            // if the user doesn't exist yet. For now, we'll create a basic record if needed,
            // but usually OTP login assumes the user exists or is in a registration flow.
            // If it's a "Login Only" flow, we might return an error if user not found.
            // Let's assume it's both for now.
            // return res.status(404).json({ success: false, error: 'User not found. Please register first.' });
            
            // Actually, many modern apps auto-register on first OTP. Let's ask user or handle as login.
            // For this implementation, I'll return the verification success and let the frontend handle redirection.
        }

        if (!person) {
            // If person doesn't exist, we might return verified: true so frontend can show registration
            await PhoneOTP.deleteOne({ phone });
            return res.status(200).json({
                success: true,
                isNewUser: true,
                message: 'Phone verified successfully. Please complete your registration.'
            });
        }

        // Generate Token
        const token = person.getSignedJwtToken();

        // Delete OTP record after success
        await PhoneOTP.deleteOne({ phone });

        res.status(200).json({
            success: true,
            token,
            user: {
                id: person._id,
                name: person.name || person.businessName,
                email: person.email || person.officialEmailAddress,
                phone: person.phone || person.primaryContactNumber,
                type
            }
        });

    } catch (error) {
        console.error('Verify OTP Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error during verification'
        });
    }
};

// @desc    Check if phone number is verified in database
// @route   POST /api/otp/check-phone-verification
// @access  Public
exports.checkPhoneVerification = async (req, res) => {
    const { phone } = req.body;

    if (!phone) {
        return res.status(400).json({
            success: false,
            verified: false,
            error: 'Phone number is required'
        });
    }

    try {
        const verification = await PhoneVerification.findOne({
            phone,
            status: 'verified'
        });

        if (verification) {
            return res.status(200).json({
                success: true,
                verified: true,
                message: 'Phone number is verified',
                verifiedAt: verification.verifiedAt
            });
        } else {
            return res.status(200).json({
                success: true,
                verified: false,
                message: 'Phone number is not verified'
            });
        }
    } catch (error) {
        console.error('Check Phone Verification Error:', error);
        res.status(500).json({
            success: false,
            verified: false,
            error: 'Failed to check phone verification status'
        });
    }
};

// @desc    Get phone verification statistics for admin
// @route   GET /api/otp/phone-verification-stats
// @access  Admin
exports.getPhoneVerificationStats = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const skip = (page - 1) * limit;

        const totalVerified = await PhoneVerification.countDocuments({ status: 'verified' });
        const last24Hours = await PhoneVerification.countDocuments({
            status: 'verified',
            verifiedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        });
        const last7Days = await PhoneVerification.countDocuments({
            status: 'verified',
            verifiedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        });
        const last30Days = await PhoneVerification.countDocuments({
            status: 'verified',
            verifiedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        });

        const recentVerifications = await PhoneVerification.find({ status: 'verified' })
            .sort({ verifiedAt: -1 })
            .skip(skip)
            .limit(limit)
            .select('phone verifiedAt');

        const totalPages = Math.ceil(totalVerified / limit);

        res.status(200).json({
            success: true,
            data: {
                totalVerified,
                last24Hours,
                last7Days,
                last30Days,
                recentVerifications,
                pagination: {
                    currentPage: page,
                    totalPages,
                    limit
                }
            }
        });
    } catch (error) {
        console.error('Get Phone Verification Stats Error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch phone verification statistics'
        });
    }
};

// @desc    Check if phone number is already registered
// @route   POST /api/otp/check-phone-exists
// @access  Public
exports.checkPhoneExists = async (req, res) => {
    const { phone } = req.body;

    if (!phone) {
        return res.status(400).json({
            success: false,
            exists: false,
            error: 'Phone number is required'
        });
    }

    try {
        // Check if phone is registered in Business collection
        const Business = require('../models/Business');
        const existingBusiness = await Business.findOne({
            $or: [
                { primaryContactNumber: phone },
                { phone: phone }
            ]
        }).select('businessName');

        if (existingBusiness) {
            return res.status(200).json({
                success: true,
                exists: true,
                businessName: existingBusiness.businessName,
                message: 'This phone number is already registered'
            });
        }

        // Phone is not registered
        return res.status(200).json({
            success: true,
            exists: false,
            message: 'Phone number is available for registration'
        });
    } catch (error) {
        console.error('Check Phone Exists Error:', error);
        res.status(500).json({
            success: false,
            exists: false,
            error: 'Failed to check phone number'
        });
    }
};
