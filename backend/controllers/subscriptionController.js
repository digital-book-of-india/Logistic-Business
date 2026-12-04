const Razorpay = require('razorpay');
const Business = require('../models/Business');

exports.createSubscription = async (req, res, next) => {
    try {
        const businessId = req.user.id;
        const business = await Business.findById(businessId);
        if (!business) return res.status(404).json({ success: false, error: 'Business not found' });

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
        });

        // Ensure razorpayCustomerId exists
        if (!business.razorpayCustomerId) {
            const customer = await razorpay.customers.create({
                name: business.businessName || 'Business Name',
                email: business.officialEmailAddress,
                contact: business.primaryContactNumber
            });
            business.razorpayCustomerId = customer.id;
            await business.save();
        }

        // Create subscription
        const subscription = await razorpay.subscriptions.create({
            plan_id: process.env.RAZORPAY_PLAN_ID,
            customer_id: business.razorpayCustomerId,
            total_count: 10, // Max cycles for yearly (e.g., 10 years)
        });

        res.status(201).json({
            success: true,
            subscriptionId: subscription.id,
            keyId: process.env.RAZORPAY_KEY_ID
        });

    } catch (err) {
        console.error('Subscription Creation Error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.verifySubscription = async (req, res, next) => {
    try {
        const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = req.body;
        
        const crypto = require('crypto');
        const body = razorpay_payment_id + "|" + razorpay_subscription_id;
        
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ success: false, error: 'Invalid Signature' });
        }

        // Update business
        const business = await Business.findById(req.user.id);
        business.subscriptionId = razorpay_subscription_id;
        business.subscriptionStatus = 'active';
        business.subscriptionStartDate = new Date();
        
        // Add 1 year for expiry
        const expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
        business.subscriptionExpiryDate = expiryDate;

        await business.save();

        res.status(200).json({
            success: true,
            message: 'Subscription verified successfully'
        });
    } catch (err) {
        console.error('Subscription Verification Error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};
