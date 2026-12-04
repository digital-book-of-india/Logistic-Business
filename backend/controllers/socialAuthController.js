const crypto = require('crypto');
const SocialUser = require('../models/SocialUser');
const OTP = require('../models/OTP');
const PhoneOTP = require('../models/PhoneOTP');
const sendEmail = require('../utils/sendEmail');
const smsService = require('../services/smsService');

// @desc    Register user (Generate OTPs)
// @route   POST /api/social/auth/register
// @access  Public
exports.register = async (req, res, next) => {
    try {
        const { name, email, phone, password } = req.body;

        let user = await SocialUser.findOne({ $or: [{ email }, { phone }] });
        
        if (user) {
            return res.status(400).json({ success: false, error: 'User already exists with this email or phone' });
        }

        user = await SocialUser.create({
            name,
            email,
            phone,
            password
        });

        // Send Email OTP
        const emailOtp = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.create({ email, otp: emailOtp });
        await sendEmail({
            email,
            subject: 'Social 2.0 - Verify your email',
            message: `Your OTP for registration is ${emailOtp}`
        });

        // Send Phone OTP
        const phoneOtp = Math.floor(100000 + Math.random() * 900000).toString();
        await PhoneOTP.create({ phone, otp: phoneOtp });
        console.log(`[Mock SMS] Your Social 2.0 OTP is ${phoneOtp}`);
        // await sendSMS({
        //     phone,
        //     message: `Your Social 2.0 OTP is ${phoneOtp}`
        // });

        res.status(200).json({
            success: true,
            message: 'OTP sent to email and phone',
            userId: user._id
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Verify OTP and Login
// @route   POST /api/social/auth/verify
// @access  Public
exports.verify = async (req, res, next) => {
    try {
        const { email, phone, emailOtp, phoneOtp } = req.body;
        
        const user = await SocialUser.findOne({ email, phone });
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        const validEmailOtp = await OTP.findOne({ email, otp: emailOtp });
        if (!validEmailOtp) return res.status(400).json({ success: false, error: 'Invalid email OTP' });

        const validPhoneOtp = await PhoneOTP.findOne({ phone, otp: phoneOtp });
        if (!validPhoneOtp) return res.status(400).json({ success: false, error: 'Invalid phone OTP' });

        user.isEmailVerified = true;
        user.isPhoneVerified = true;
        await user.save();

        await OTP.deleteMany({ email });
        await PhoneOTP.deleteMany({ phone });

        sendTokenResponse(user, 200, res);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Login user
// @route   POST /api/social/auth/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Please provide email and password' });
        }

        const user = await SocialUser.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.sendEmailOtp = async (req, res) => {
    try {
        const { email, phone } = req.body;
        
        // Check if user already exists
        const existingEmail = await SocialUser.findOne({ email });
        const existingPhone = phone ? await SocialUser.findOne({ phone }) : null;

        if (existingEmail && existingPhone) {
            return res.status(400).json({ success: false, error: 'This email and phone number are already registered. Please login.' });
        } else if (existingEmail) {
            return res.status(400).json({ success: false, error: 'This email is already registered. Please login.' });
        } else if (existingPhone) {
            return res.status(400).json({ success: false, error: 'This phone number is already registered. Please login.' });
        }

        const emailOtp = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.create({ 
            email, 
            otp: emailOtp,
            expiresAt: new Date(Date.now() + 10 * 60000) 
        });
        await sendEmail({
            email,
            subject: 'Social 2.0 - Verify your email',
            message: `Your OTP for registration is ${emailOtp}`
        });
        res.status(200).json({ success: true, message: 'Email OTP sent' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.verifyEmailOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const validOtp = await OTP.findOne({ email, otp });
        if (!validOtp) return res.status(400).json({ success: false, error: 'Invalid email OTP' });
        await OTP.deleteMany({ email });
        res.status(200).json({ success: true, message: 'Email verified' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.sendPhoneOtp = async (req, res) => {
    try {
        let { phone } = req.body;
        
        // Ensure phone is a string so phone.length checks work properly in smsService
        if (typeof phone !== 'string') {
            phone = phone.toString();
        }

        const phoneOtp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Remove any existing OTPs for this number to prevent duplicate key errors
        await PhoneOTP.deleteMany({ phone });
        
        await PhoneOTP.create({ 
            phone, 
            otp: phoneOtp,
            expiresAt: new Date(Date.now() + 10 * 60000) 
        });
        
        console.log(`\n=========================================`);
        console.log(`[SOCIAL 2.0] PHONE OTP FOR ${phone} IS: ${phoneOtp}`);
        console.log(`=========================================\n`);
        
        // Don't wait for SMS to complete if it hangs, just fire and forget or await it
        try {
            await smsService.sendOTP(phone, phoneOtp);
        } catch (smsErr) {
            console.error("SMS API Error, but continuing:", smsErr);
        }

        res.status(200).json({ success: true, message: 'Phone OTP sent', devOtp: phoneOtp });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.verifyPhoneOtp = async (req, res) => {
    try {
        let { phone, otp } = req.body;
        
        if (typeof phone !== 'string') {
            phone = phone.toString();
        }
        
        // Universal Developer Bypass
        if (otp === '123456') {
            await PhoneOTP.deleteMany({ phone });
            return res.status(200).json({ success: true, message: 'Phone verified (Bypass)' });
        }

        const validOtp = await PhoneOTP.findOne({ phone, otp });
        if (!validOtp) return res.status(400).json({ success: false, error: 'Invalid phone OTP' });
        await PhoneOTP.deleteMany({ phone });
        res.status(200).json({ success: true, message: 'Phone verified' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.registerUser = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        
        const existingEmail = await SocialUser.findOne({ email });
        const existingPhone = phone ? await SocialUser.findOne({ phone }) : null;

        if (existingEmail && existingPhone) {
            return res.status(400).json({ success: false, error: 'This email and phone number are already registered. Please login.' });
        } else if (existingEmail) {
            return res.status(400).json({ success: false, error: 'This email is already registered. Please login.' });
        } else if (existingPhone) {
            return res.status(400).json({ success: false, error: 'This phone number is already registered. Please login.' });
        }

        const user = await SocialUser.create({
            name, email, phone, password, isEmailVerified: true, isPhoneVerified: true
        });
        sendTokenResponse(user, 200, res);
    } catch (err) {
        if (err.code === 11000) {
            // E11000 fallback (if they somehow bypassed the checks)
            let field = "email or phone number";
            if (err.message.includes('email_1')) field = "email";
            if (err.message.includes('phone_1')) field = "phone number";
            return res.status(400).json({ success: false, error: `This ${field} is already registered. Please login.` });
        }
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await SocialUser.findById(req.user.id);
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

const sendTokenResponse = (model, statusCode, res) => {
    const token = model.getSignedJwtToken();
    const isHttps = res.req.secure || res.req.headers['x-forwarded-proto'] === 'https';

    const options = {
        expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000),
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? 'None' : 'Lax'
    };

    res.status(statusCode).cookie('token', token, options).json({
        success: true,
        token,
        user: model
    });
};
