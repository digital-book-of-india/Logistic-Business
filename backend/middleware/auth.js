const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Business = require('../models/Business');
const Partner = require('../models/Partner');
const marketplaceApiService = require('../services/marketplaceApiService');
const { redisClient } = require('../config/redis');

/**
 * Resolves a Marketplace-signed customer session into a local Pincode Partner User,
 * mirroring how the marketplace backend accepts our tokens via its own
 * resolveDbiSession/dbiApiService. Verified via a live call to Marketplace's
 * GET /auth/me (cached 5 min in Redis, best-effort), then found-or-created
 * locally keyed by email so the rest of the app can treat it like any other
 * User.
 */
const resolveMarketplaceSession = async (token) => {
    const cacheKey = `mp_session:${token}`;
    let mpUser;
    try {
        const cached = await redisClient.get(cacheKey);
        if (cached) mpUser = JSON.parse(cached);
    } catch (err) {
        // Redis unavailable -- fall through to a live verification call
    }

    if (!mpUser) {
        mpUser = await marketplaceApiService.verifySession(token);
        try {
            await redisClient.setEx(cacheKey, 300, JSON.stringify(mpUser));
        } catch (err) {
            // Caching is best-effort only
        }
    }

    if (!mpUser || !mpUser.email) {
        throw new Error('Invalid marketplace session');
    }

    const email = mpUser.email.toLowerCase();
    let user = await User.findOne({ email });

    if (!user) {
        user = await User.create({
            name: mpUser.name || 'Marketplace User',
            email,
            // Pincode Partner's phone field is required+unique; a federated account
            // doesn't necessarily have one, so a deterministic placeholder
            // keyed to the marketplace account satisfies the constraint
            // without a schema/index change.
            phone: mpUser.phone || `mp_${mpUser.userId || mpUser.id}`,
            authProvider: 'Marketplace',
            isEmailVerified: !!mpUser.emailVerified,
            isPhoneVerified: !!mpUser.phoneVerified
        });
    }

    return user;
};
exports.resolveMarketplaceSession = resolveMarketplaceSession;

exports.protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        // Set token from Bearer token in header
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
        // Set token from cookie
        token = req.cookies.token;
    }

    // Make sure token exists
    if (!token) {
        return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        // Not signed with our own secret -- see if it's a valid Marketplace
        // customer session instead (see resolveMarketplaceSession above).
        try {
            const mpUser = await resolveMarketplaceSession(token);
            if (mpUser.status === 'suspended') {
                return res.status(403).json({ success: false, error: 'Your account has been suspended. Please contact support.' });
            }
            req.user = mpUser;
            req.computedRole = mpUser.profileType || 'user';
            return next();
        } catch (mpErr) {
            return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
        }
    }

    try {
        // Try to find as Admin first
        let user = await Admin.findById(decoded.id);
        let computedRole = 'admin';

        // If not admin, try to find as Business
        if (!user) {
            user = await Business.findById(decoded.id);
            computedRole = 'business';
        }

        // If not business, try to find as regular User
        if (!user) {
            user = await User.findById(decoded.id);
            computedRole = user ? (user.profileType || 'user') : 'user';
        }

        // If not user, try to find as Partner
        if (!user) {
            user = await Partner.findById(decoded.id);
            computedRole = 'partner';
        }

        if (!user) {
            return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
        }

        // Check if user is suspended
        if (user.status === 'suspended') {
            return res.status(403).json({ success: false, error: 'Your account has been suspended. Please contact support.' });
        }

        // Business whose KYC is under first review cannot use the account until it is approved
        if (computedRole === 'business' && user.kycCompletedAt && !user.isVerified && user.approvalStatus === 'pending') {
            return res.status(401).json({
                success: false,
                code: 'KYC_UNDER_REVIEW',
                error: 'Your KYC is completed and our team is verifying your details. You can log in once your listing is approved (within 24 to 48 hours).'
            });
        }

        req.user = user;
        req.computedRole = computedRole;
        // Keep req.admin for backward compatibility if needed, but prefer req.user
        if (computedRole === 'admin') {
            req.admin = user;
        }

        next();
    } catch (err) {
        return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
    }
};

exports.optionalProtect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) {
        return next();
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        let user = await Admin.findById(decoded.id);
        let computedRole = 'admin';

        if (!user) {
            user = await Business.findById(decoded.id);
            computedRole = 'business';
        }
        if (!user) {
            user = await User.findById(decoded.id);
            computedRole = user ? (user.profileType || 'user') : 'user';
        }
        if (!user) {
            user = await Partner.findById(decoded.id);
            computedRole = 'partner';
        }

        if (user && user.status !== 'suspended') {
            req.user = user;
            req.computedRole = computedRole;
            if (computedRole === 'admin') {
                req.admin = user;
            }
        }
        next();
    } catch (err) {
        // Not our own token -- try it as a Marketplace session before
        // degrading to guest access, same fallback as protect().
        try {
            const mpUser = await resolveMarketplaceSession(token);
            if (mpUser.status !== 'suspended') {
                req.user = mpUser;
                req.computedRole = mpUser.profileType || 'user';
            }
        } catch (mpErr) {
            // Still invalid -- proceed as guest
        }
        next();
    }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
    return (req, res, next) => {
        // Since we attached user in protect, and we have req.admin or req.user
        // We'll check the model type or a role field if it exists.
        // For this system, admins are from 'Admin' model.

        const isRoleAuthorized = roles.some(role => {
            if (req.computedRole === role) return true;
            if (req.user.profileType === role) return true;
            if (req.user.role === role) return true;
            return false;
        });

        if (!isRoleAuthorized) {
            return res.status(403).json({
                success: false,
                error: `User role is not authorized to access this route`
            });
        }
        next();
    };
};

// Grant access only to businesses with an active subscription
exports.authorizeSubscription = async (req, res, next) => {
    if (req.user && req.user.constructor.modelName === 'Business') {
        const { subscriptionStatus, subscriptionExpiryDate } = req.user;
        const now = new Date();

        if (subscriptionStatus !== 'active' || (subscriptionExpiryDate && new Date(subscriptionExpiryDate) < now)) {
            return res.status(403).json({
                success: false,
                error: 'Premium feature restricted. Please buy or renew your yearly subscription.'
            });
        }
        next();
    } else {
        // If not a business (e.g. admin), they might bypass or be blocked, usually bypass for testing
        next();
    }
};
