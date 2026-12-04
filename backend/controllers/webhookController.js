const crypto = require('crypto');
const Business = require('../models/Business');
const { getPlan } = require('../config/plans');

exports.handleWebhook = async (req, res, next) => {
    try {
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
        const signature = req.headers['x-razorpay-signature'];
        
        if (!signature || !webhookSecret) {
            console.log("Missing signature or secret for webhook");
            return res.status(400).send('Invalid Signature or Secret');
        }

        // Razorpay signs the raw body; fall back to the parsed body only if the raw one is not available
        const signedBody = req.rawBody || Buffer.from(JSON.stringify(req.body));
        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(signedBody)
            .digest('hex');

        const a = Buffer.from(expectedSignature);
        const b = Buffer.from(String(signature));
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
            console.log("Invalid webhook signature mismatch");
            return res.status(400).send('Invalid signature');
        }

        const event = req.body.event;
        const payload = req.body.payload;

        if (event === 'subscription.activated') {
            const subscriptionId = payload.subscription.entity.id;
            const business = await Business.findOne({ subscriptionId });
            if (business) {
                business.subscriptionStatus = 'active';
                await business.save();
            }
        } 
        else if (event === 'subscription.charged') {
            const subscriptionId = payload.subscription.entity.id;
            const business = await Business.findOne({ subscriptionId });
            if (business) {
                business.subscriptionStatus = 'active';
                // extend by what this plan actually covers (1 / 3 / 12 months), counting from the later of today
                // and the current expiry so a renewal paid early does not lose days
                const months = getPlan(business.planType).cycleMonths || 12;
                const from = business.subscriptionExpiryDate && business.subscriptionExpiryDate > new Date()
                    ? new Date(business.subscriptionExpiryDate)
                    : new Date();
                from.setMonth(from.getMonth() + months);
                business.subscriptionExpiryDate = from;
                await business.save();
            }
        }
        else if (event === 'subscription.cancelled') {
            const subscriptionId = payload.subscription.entity.id;
            const business = await Business.findOne({ subscriptionId });
            if (business) {
                business.subscriptionStatus = 'cancelled';
                await business.save();
            }
        }
        else if (event === 'subscription.halted') {
            // renewal payments kept failing
            const subscriptionId = payload.subscription.entity.id;
            const business = await Business.findOne({ subscriptionId });
            if (business) {
                business.subscriptionStatus = 'inactive';
                await business.save();
            }
        }
        else if (event === 'subscription.completed') {
            // a one-cycle subscription (the 24-hour sale) has been charged once: it simply ends at its expiry date
            console.log('Subscription completed:', payload.subscription.entity.id);
        }
        else if (event === 'payment.failed') {
            const payment = payload.payment.entity;
            if (payment.subscription_id) {
                 const business = await Business.findOne({ subscriptionId: payment.subscription_id });
                 if (business) {
                     console.log(`Payment failed for business ${business._id} on sub ${payment.subscription_id}`);
                 }
            }
        }

        res.status(200).send('OK');

    } catch(err) {
        console.error('Webhook processing error', err);
        res.status(500).send('Internal Server Error');
    }
}
