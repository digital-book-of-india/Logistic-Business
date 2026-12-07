const Razorpay = require('razorpay');
const Business = require('../models/Business');
const { getSellablePlan, getRazorpayPlanId } = require('../config/plans');

exports.createSubscription = async (req, res, next) => {
    try {
        const businessId = req.user.id;
        const business = await Business.findById(businessId);
        if (!business) return res.status(404).json({ success: false, error: 'Business not found' });

        // Use whichever plan the business actually chose (req.body.planType to switch plans,
        // else the one already on their profile) — never a hardcoded plan.
        const plan = getSellablePlan(req.body.planType || business.planType);
        if (!plan) {
            return res.status(400).json({ success: false, error: 'Please choose a plan (IMEs, Micro Enterprises, Small Enterprises, Medium Enterprises or Utility; monthly or yearly).' });
        }
        const razorpayPlanId = getRazorpayPlanId(plan.type);
        if (!razorpayPlanId) {
            return res.status(500).json({ success: false, error: `No Razorpay plan_id configured for '${plan.type}' (set ${plan.envKey} in .env)` });
        }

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

        // Create subscription on the chosen plan, billed every cycle for ~10 years' worth of cycles
        const subscription = await razorpay.subscriptions.create({
            plan_id: razorpayPlanId,
            customer_id: business.razorpayCustomerId,
            total_count: Math.round((10 * 12) / plan.cycleMonths),
            notes: { planType: plan.type }
        });

        res.status(201).json({
            success: true,
            subscriptionId: subscription.id,
            keyId: process.env.RAZORPAY_KEY_ID,
            planType: plan.type,
            planLabel: plan.label
        });

    } catch (err) {
        console.error('Subscription Creation Error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.verifySubscription = async (req, res, next) => {
    try {
        const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature, planType } = req.body;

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
        const plan = getSellablePlan(planType || business.planType);
        business.subscriptionId = razorpay_subscription_id;
        business.subscriptionStatus = 'active';
        business.subscriptionStartDate = new Date();
        if (plan) business.planType = plan.type;

        // Expiry matches the actual plan's billing cycle (1 or 12 months), not a hardcoded year
        const expiryDate = new Date();
        expiryDate.setMonth(expiryDate.getMonth() + ((plan && plan.cycleMonths) || 12));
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
