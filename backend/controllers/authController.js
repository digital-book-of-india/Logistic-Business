const Admin = require('../models/Admin');
const User = require('../models/User');
const Business = require('../models/Business');
const OTP = require('../models/OTP');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const sendEmail = require('../utils/sendEmail');
const { getOTPTemplate, getUserNotificationTemplate, getResetOTPTemplate } = require('../utils/emailTemplates');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const fcmService = require('../services/fcmService');
const FcmToken = require('../models/FcmToken');
const { resolveMarketplaceSession } = require('../middleware/auth');

// Helper to check if email exists in any model
const checkEmailExists = async (email) => {
    const admin = await Admin.findOne({ email });
    const user = await User.findOne({ email });
    const business = await Business.findOne({ officialEmailAddress: email });
    return admin || user || business;
};


// @desc    Register user
// @route   POST /api/auth/register-user
// @access  Public
exports.registerUser = async (req, res, next) => {
    try {
        const { name, email, phone, password, fax, website, gender } = req.body;
        const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;

        // --- SPAM PROTECTION (HONEYPOT) ---
        if (fax || website) {
            console.warn(`[SPAM] Bot detected during registration from IP: ${ip}`);
            return res.status(201).json({ success: true, message: 'Account created. Please check your email for verification.' });
        }

        // Check if email already exists
        if (await checkEmailExists(email)) {
            return res.status(400).json({ success: false, error: 'Email already registered' });
        }

        // Check if phone already exists
        const phoneExists = await User.findOne({ phone });
        if (phoneExists) {
            return res.status(400).json({ success: false, error: 'Phone number already registered' });
        }

        // No "1 IP = 1 account" limit: many people share one network (home, office, mobile data).
        // Email and phone must still be unique (checked above); the IP is only stored for reference.

        const { location } = req.body;

        // Create user
        const user = await User.create({
            name,
            email,
            phone,
            password,
            gender: gender || undefined,
            registrationIp: ip,
            location: location || {},
            isEmailVerified: false,
            isPhoneVerified: true
        });

        // Send Welcome Email
        try {
            const welcomeMsg = `Welcome to the Pincode Partner! We're excited to have you on board. Explore verified businesses and grow your network with us.`;
            await sendEmail({
                email: user.email,
                subject: 'Welcome to Pincode Partner Community!',
                html: getUserNotificationTemplate(user.name, 'Welcome to Pincode Partner', welcomeMsg, '🎉', '#10b981')
            });
        } catch (mailErr) {
            console.error('Welcome email failed:', mailErr);
        }

        sendTokenResponse(user, 201, res);

        // Trigger Notification for New Registration (to All Admins)
        try {
            const { sendNotification } = require('../utils/notificationService');
            await sendNotification({
                role: 'admin',
                adminId: 'all',
                title: '👤 New User Joined!',
                message: `${user.name} just signed up on Pincode Partner Community.`,
                type: 'User',
                data: { userId: user._id.toString(), type: 'NEW_USER' }
            });
        } catch (nErr) {
            console.error("New User Notification Error:", nErr);
        }
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Login user
// @route   POST /api/auth/login-user
// @access  Public
exports.loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validate email & password
        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Please provide an email and password' });
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({ success: false, error: 'You are not listed in our platform. Please register then login.' });
        }

        // Check if user is suspended
        if (user.status === 'suspended') {
            return res.status(403).json({ success: false, error: 'Your account has been suspended. Please contact support.' });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        if (user.isTwoFactorEnabled) {
            const tempToken = jwt.sign({ id: user._id, pending2FA: true, role: 'user' }, process.env.JWT_SECRET, {
                expiresIn: '5m'
            });
            return res.status(200).json({ 
                success: true, 
                requires2fa: true,
                tempToken,
                message: '2FA verification required'
            });
        }

        console.log(`Login attempt for: ${email}`);
        sendTokenResponse(user, 200, res);
        console.log(`Login successful for: ${email}`);

        // Alert only when the user keeps "Login alerts" ON (default is ON)
        if (user.loginAlerts !== false) {
            // Trigger Notification for Login (Push & DB)
            try {
                const { sendNotification } = require('../utils/notificationService');
                await sendNotification({
                    role: 'user',
                    userId: user._id,
                    title: '🔐 New User Login',
                    message: `Hi ${user.name}, your User Account was logged into at ${new Date().toLocaleTimeString()}.`,
                    type: 'Security',
                    data: { type: 'LOGIN_ALERT' }
                });
            } catch (nErr) {
                console.error("User Login Notification Error:", nErr);
            }

            // Send Login Notification
            try {
                const loginMsg = `Your account was just logged into from a new session.`;
                const metadata = {
                    'Time': new Date().toLocaleString(),
                    'IP Address': req.ip || 'Unknown',
                    'Status': 'Successful'
                };
                const disclaimer = "If this wasn't you, please secure your account immediately or contact support. If it was you, you can safely ignore this email.";
                
                await sendEmail({
                    email: user.email,
                    subject: 'New Login Detected - Pincode Partner',
                    html: getUserNotificationTemplate(user.name, 'New Login', loginMsg, '🔐', '#3b82f6', metadata, disclaimer)
                });
            } catch (mailErr) {
                console.error('Login notification failed:', mailErr);
            }
        }
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Google Login/Signup
// @route   POST /api/auth/google-login
// @access  Public
exports.googleLogin = async (req, res, next) => {
    try {
        const { idToken, accessToken, type } = req.body;
        const loginType = type || 'user'; // default to user
        
        let googleId, email, name, picture;

        if (idToken) {
            const ticket = await client.verifyIdToken({
                idToken,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
            const payload = ticket.getPayload();
            googleId = payload.sub;
            email = payload.email;
            name = payload.name;
            picture = payload.picture;
        } else if (accessToken) {
            // Fetch user info using access token
            const response = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${accessToken}`);
            const payload = await response.json();
            
            if (payload.error) {
                return res.status(400).json({ success: false, error: 'Invalid Google Access Token' });
            }

            googleId = payload.sub;
            email = payload.email;
            name = payload.name;
            picture = payload.picture;
        } else {
            return res.status(400).json({ success: false, error: 'Google Token is required' });
        }

        if (loginType === 'business') {
            // Business Logic
            let business = await Business.findOne({ $or: [{ googleId }, { officialEmailAddress: email }] });

            if (business && business.status === 'suspended') {
                return res.status(403).json({ success: false, error: 'Your business account has been suspended.' });
            }

            if (!business) {
                // New business placeholder
                // We don't create it immediately because Business model has many required fields
                // Instead, return info to frontend to complete registration
                return res.status(200).json({
                    success: true,
                    isNewUser: true,
                    type: 'business',
                    email,
                    name,
                    googleId
                });
            }

            // Update googleId if not present
            if (!business.googleId) {
                business.googleId = googleId;
                await business.save();
            }

            const token = business.getSignedJwtToken();
            return res.status(200).json({
                success: true,
                token,
                type: 'business'
            });

        } else {
            // Regular User Logic
            let user = await User.findOne({ $or: [{ googleId }, { email }] });

            if (user && user.status === 'suspended') {
                return res.status(403).json({ success: false, error: 'Your account has been suspended. Please contact support.' });
            }

            if (!user) {
                // New user via Google login
                if (await checkEmailExists(email)) {
                    return res.status(400).json({ success: false, error: 'Email already registered with another account type' });
                }

                user = await User.create({
                    name,
                    email,
                    googleId,
                    isEmailVerified: true,
                    phone: 'PENDING_' + googleId
                });

                return res.status(201).json({
                    success: true,
                    token: user.getSignedJwtToken(),
                    needsProfileCompletion: true,
                    isNewUser: true,
                    user: { name: user.name, email: user.email }
                });
            }

            if (!user.googleId) {
                user.googleId = googleId;
                await user.save();
            }

            if (user.phone && user.phone.startsWith('PENDING_')) {
                return res.status(200).json({
                    success: true,
                    token: user.getSignedJwtToken(),
                    needsProfileCompletion: true,
                    user: { name: user.name, email: user.email }
                });
            }

            const token = user.getSignedJwtToken();
            res.status(200).json({
                success: true,
                token,
                type: 'user'
            });
        }
    } catch (err) {
        res.status(400).json({ success: false, error: 'Google login failed: ' + err.message });
    }
};

// @desc    Update current user profile
// @route   PUT /api/auth/update-me
// @access  Private
exports.updateMe = async (req, res, next) => {
    try {
        const fieldsToUpdate = {
            name: req.body.name,
            phone: req.body.phone,
            avatar: req.body.avatar
        };
        if (req.body.gender !== undefined) {
            fieldsToUpdate.gender = req.body.gender;
        }
        if (typeof req.body.loginAlerts === 'boolean') {
            fieldsToUpdate.loginAlerts = req.body.loginAlerts;
        }

        // Explicitly block email updates as per user request
        delete fieldsToUpdate.email;
        // Only touch the fields that were actually sent
        Object.keys(fieldsToUpdate).forEach((k) => fieldsToUpdate[k] === undefined && delete fieldsToUpdate[k]);

        const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
            returnDocument: 'after',
            runValidators: true
        });

        // Send Profile Update Notification
        try {
            const updateMsg = `Specifically, your profile details (Name/Phone) were updated successfully on ${new Date().toLocaleString()}.`;
            await sendEmail({
                email: user.email,
                subject: 'Profile Updated - Pincode Partner',
                html: getUserNotificationTemplate(user.name, 'Profile Updated', updateMsg, '📝', '#f59e0b')
            });
        } catch (mailErr) {
            console.error('Profile update notification failed:', mailErr);
        }

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        let errorMessage = err.message;
        
        // Better error handling for duplicate phone number
        if (err.code === 11000) {
            if (err.keyPattern && err.keyPattern.phone) {
                errorMessage = 'This phone number is already registered with another account.';
            } else if (err.keyPattern && err.keyPattern.email) {
                errorMessage = 'This email is already in use.';
            } else {
                errorMessage = 'Duplicate field value entered.';
            }
        }

        res.status(400).json({ success: false, error: errorMessage });
    }
};

// @desc    Complete profile (Name and Mobile)
// @route   PUT /api/auth/complete-profile
// @access  Private
exports.completeProfile = async (req, res, next) => {
    try {
        const { name, phone } = req.body;
        
        if (!name || !phone) {
            return res.status(400).json({ success: false, error: 'Please provide name and phone number' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        user.name = name;
        user.phone = phone;
        if (req.body.gender) {
            user.gender = req.body.gender;
        }
        await user.save();

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Send OTP to email for User
// @route   POST /api/auth/send-otp
// @access  Public
exports.sendUserOTP = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, error: 'Please provide an email' });
        }

        // We allow sending OTP regardless of existence for login/verify flows
        // Registration check should be handled in register controller


        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save OTP to temporary collection
        await OTP.findOneAndUpdate(
            { email },
            { otp, createdAt: Date.now() },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );

        const html = getOTPTemplate(otp);

        await sendEmail({
            email,
            subject: 'Your Verification Code - Pincode Partner Community',
            message: `Your verification code is: ${otp}`,
            html
        });

        res.status(200).json({ 
            success: true, 
            message: 'OTP sent successfully',
            otp: process.env.NODE_ENV === 'development' ? otp : undefined 
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Verify OTP for User
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyUserOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ success: false, error: 'Please provide email and OTP' });
        }

        const otpRecord = await OTP.findOne({ email, otp });

        if (!otpRecord) {
            return res.status(400).json({ success: false, error: 'Invalid or expired OTP' });
        }

        // OTP is valid, mark user as verified if they exist
        const cleanEmail = email.toLowerCase().trim();
        let person = await User.findOne({ email: cleanEmail });
        let type = 'user';

        if (!person) {
            person = await Business.findOne({ officialEmailAddress: email });
            type = 'business';
        }

        if (!person) {
            person = await Admin.findOne({ email });
            type = 'admin';
        }

        if (person) {
            if (type === 'user') {
                person.isEmailVerified = true;
            } else if (type === 'business') {
                person.isEmailVerified = true;
            }
            await person.save();
            return sendTokenResponse(person, 200, res);
        }

        await OTP.deleteOne({ _id: otpRecord._id });

        res.status(200).json({ 
            success: true, 
            message: 'Email verified successfully',
            user: person ? {
                id: person._id,
                name: person.name || person.businessName,
                email: person.email || person.officialEmailAddress,
                type
            } : null
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Generate 2FA Secret and QR Code for User
// @route   POST /api/auth/2fa/generate
// @access  Private
exports.generate2FA = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        const secret = speakeasy.generateSecret({
            name: `Pincode Partner (${user.email})`
        });

        const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);

        res.status(200).json({
            success: true,
            secret: secret.base32,
            qrCodeUrl
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Verify and Enable 2FA for User
// @route   POST /api/auth/2fa/verify-enable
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

        const user = await User.findByIdAndUpdate(req.user.id, {
            isTwoFactorEnabled: true,
            twoFactorSecret: secret
        }, { returnDocument: 'after' });

        // Send 2FA Enabled Notification
        try {
            const faMsg = `Two-Factor Authentication (2FA) has been successfully enabled for your account. Your account is now more secure.`;
            await sendEmail({
                email: user.email,
                subject: '2FA Enabled - Pincode Partner',
                html: getUserNotificationTemplate(user.name, '2FA Enabled', faMsg, '🛡️', '#10b981')
            });
        } catch (mailErr) {
            console.error('2FA enabled notification failed:', mailErr);
        }

        res.status(200).json({ success: true, message: '2FA has been enabled successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Disable 2FA for User
// @route   POST /api/auth/2fa/disable
// @access  Private
exports.disable2FA = async (req, res, next) => {
    try {
        const { token } = req.body;
        if (!token) return res.status(400).json({ success: false, error: 'Token is required' });

        const user = await User.findById(req.user.id).select('+twoFactorSecret');
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        if (!user.isTwoFactorEnabled || !user.twoFactorSecret) {
            return res.status(400).json({ success: false, error: '2FA is not enabled' });
        }

        const isValid = speakeasy.totp.verify({
            secret: user.twoFactorSecret,
            encoding: 'base32',
            token: token
        });

        if (!isValid) {
            return res.status(400).json({ success: false, error: 'Invalid 2FA token' });
        }

        user.isTwoFactorEnabled = false;
        user.twoFactorSecret = undefined;
        await user.save();

        // Send 2FA Disabled Notification
        try {
            const faMsg = `Two-Factor Authentication (2FA) has been disabled for your account. We recommend keeping it enabled for better security.`;
            await sendEmail({
                email: user.email,
                subject: '2FA Disabled - Pincode Partner',
                html: getUserNotificationTemplate(user.name, '2FA Disabled', faMsg, '⚠️', '#ef4444')
            });
        } catch (mailErr) {
            console.error('2FA disabled notification failed:', mailErr);
        }

        res.status(200).json({ success: true, message: '2FA has been disabled successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Verify 2FA login step for User
// @route   POST /api/auth/2fa/verify-login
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

        const user = await User.findById(decoded.id).select('+twoFactorSecret');
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        if (!user.isTwoFactorEnabled || !user.twoFactorSecret) {
            return res.status(400).json({ success: false, error: '2FA is not enabled for this account' });
        }

        const isValid = speakeasy.totp.verify({
            secret: user.twoFactorSecret,
            encoding: 'base32',
            token: token
        });

        if (!isValid) {
            return res.status(400).json({ success: false, error: 'Invalid 2FA token' });
        }

        // Issue actual login token
        sendTokenResponse(user, 200, res);

        // Alert only when the user keeps "Login alerts" ON (default is ON)
        if (user.loginAlerts !== false) {
            // Trigger Notification for Login (Push & DB)
            try {
                const { sendNotification } = require('../utils/notificationService');
                await sendNotification({
                    role: 'user',
                    userId: user._id,
                    title: '🔐 New User Login (2FA)',
                    message: `Hi ${user.name}, your User Account was logged into (2FA verified) at ${new Date().toLocaleTimeString()}.`,
                    type: 'Security',
                    data: { type: 'LOGIN_ALERT' }
                });
            } catch (nErr) {
                console.error("User 2FA Login Notification Error:", nErr);
            }

            // Send Login Notification (after 2FA)
            try {
                const loginMsg = `Your account was just logged into after 2FA verification.`;
                const metadata = {
                    'Time': new Date().toLocaleString(),
                    'IP Address': req.ip || 'Unknown',
                    'Method': '2FA Verified'
                };
                const disclaimer = "If this wasn't you, please secure your account immediately. If it was you, please ignore this.";

                await sendEmail({
                    email: user.email,
                    subject: 'Successful Login - Pincode Partner',
                    html: getUserNotificationTemplate(user.name, 'Successful Login', loginMsg, '🔐', '#3b82f6', metadata, disclaimer)
                });
            } catch (mailErr) {
                console.error('2FA login notification failed:', mailErr);
            }
        }
    } catch (err) {
        res.status(401).json({ success: false, error: 'Token is invalid or expired' });
    }
};

// @desc    Register admin
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Check if email already exists
        if (await checkEmailExists(email)) {
            return res.status(400).json({ success: false, error: 'Email already registered' });
        }

        // Create admin
        const admin = await Admin.create({
            email,
            password
        });

        sendTokenResponse(admin, 201, res);
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Login admin
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validate email & password
        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Please provide an email and password' });
        }

        // Check for admin
        const admin = await Admin.findOne({ email }).select('+password');

        if (!admin) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        // Check if password matches
        const isMatch = await admin.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        sendTokenResponse(admin, 200, res);
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get current logged in user/admin
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            data: req.user
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Sync a Marketplace session into a local Pincode Partner user, so a user who
//          registered on the Marketplace can be recognised here too. Mirrors
//          Marketplace's own POST /auth/session/sync (which does the same
//          thing in reverse for a Pincode Partner token).
// @route   POST /api/auth/session/sync-marketplace
// @access  Public (the bearer token itself carries the auth)
exports.syncMarketplaceSession = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.startsWith('Bearer')
            ? authHeader.split(' ')[1]
            : null;

        if (!token) {
            return res.status(401).json({ success: false, error: 'No token provided' });
        }

        const user = await resolveMarketplaceSession(token);
        sendTokenResponse(user, 200, res);
    } catch (err) {
        res.status(401).json({ success: false, error: err.message || 'Unable to sync marketplace session' });
    }
};


// @desc    Get all users (Admin only)
// @route   GET /api/auth/users
// @access  Private/Admin
exports.getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};


// @desc    Suspend/Activate User (Admin only)
// @route   PUT /api/auth/users/:id/status
// @access  Private/Admin
exports.updateUserStatus = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        const { status } = req.body;
        if (!['active', 'suspended'].includes(status)) {
            return res.status(400).json({ success: false, error: 'Invalid status' });
        }

        user.status = status;
        await user.save();

        // Send Account Status Notification
        try {
            const title = status === 'suspended' ? 'Account Suspended' : 'Account Re-activated';
            const icon = status === 'suspended' ? '🚫' : '✅';
            const color = status === 'suspended' ? '#ef4444' : '#10b981';
            const msg = status === 'suspended' 
                ? 'Your account has been suspended by the administrator. Please contact our support team for more information.' 
                : 'Your account has been re-activated by the administrator. You can now log in and access your profile.';

            await sendEmail({
                email: user.email,
                subject: `${title} - Pincode Partner`,
                html: getUserNotificationTemplate(user.name, title, msg, icon, color)
            });
        } catch (mailErr) {
            console.error('Account status notification failed:', mailErr);
        }

        res.status(200).json({
            success: true,
            message: `User account has been ${status}`,
            data: user
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};


// @desc    Log user out / clear cookie
// @route   GET /api/auth/logout
// @access  Public
exports.logout = async (req, res, next) => {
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

const sendTokenResponse = (model, statusCode, res) => {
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

    res.status(statusCode)
        .cookie('token', token, options)
        .json({
            success: true,
            token,
            data: {
                _id: model._id,
                id: model._id,
                name: model.name,
                email: model.email,
                phone: model.phone,
                gender: model.gender,
                loginAlerts: model.loginAlerts,
                avatar: model.avatar,
                role: model.profileType || 'user'
            }
        });
};
// @desc    Forgot Password - Send OTP
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, error: 'Please provide an email address' });
        }

        let person = await User.findOne({ email });
        if (!person) {
            person = await Business.findOne({ officialEmailAddress: email });
        }
        if (!person) {
            person = await Admin.findOne({ email });
        }

        if (!person) {
            return res.status(404).json({ success: false, error: 'No account found with this email' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save OTP to temporary collection
        await OTP.findOneAndUpdate(
            { email },
            { otp, createdAt: Date.now() },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );

        // Send Email using premium template
        try {
            const html = getResetOTPTemplate(person.name || person.businessName, otp);

            await sendEmail({
                email,
                subject: 'Password Reset OTP - Pincode Partner',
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
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        const password = req.body.password || req.body.newPassword;

        if (!email || !otp || !password) {
            return res.status(400).json({ success: false, error: 'Please provide all required fields' });
        }

        const cleanEmail = email.toLowerCase().trim();
        const cleanOtp = otp.toString().trim();

        // Verify OTP
        const otpRecord = await OTP.findOne({ email: cleanEmail, otp: cleanOtp });
        if (!otpRecord) {
            return res.status(400).json({ success: false, error: 'Invalid or expired OTP' });
        }

        let person = await User.findOne({ email });
        if (!person) {
            person = await Business.findOne({ officialEmailAddress: email });
        }
        if (!person) {
            person = await Admin.findOne({ email });
        }

        if (!person) {
            return res.status(404).json({ success: false, error: 'Account not found' });
        }

        // Update password (pre-save hook will hash it)
        person.password = password;
        await person.save();

        // Remove OTP
        await OTP.deleteOne({ _id: otpRecord._id });

        // Send confirmation email
        try {
            const successMsg = "Your account password has been successfully reset. You can now access your profile.";
            const html = getUserNotificationTemplate(
                person.name || person.businessName,
                'Password Reset Success',
                successMsg,
                '✅',
                '#10b981'
            );

            await sendEmail({
                email,
                subject: 'Password Reset Successful - Pincode Partner',
                html
            });
        } catch (mailErr) {
            console.error('Reset confirmation email failed:', mailErr);
        }

        // Return token for auto-login
        return sendTokenResponse(person, 200, res);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
