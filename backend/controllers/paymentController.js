const Razorpay = require('razorpay');
const { getSellablePlan, gstBreakdown, getRazorpayPlanId } = require('../config/plans');

exports.createRegistrationOrder = async (req, res, next) => {
    try {
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
        });

        let { name, email, contact, planType } = req.body;
        const plan = getSellablePlan(planType);
        if (!plan) {
            return res.status(400).json({ success: false, error: 'Please choose a plan (IMEs, Micro Enterprises, Small Enterprises, Medium Enterprises or Utility; monthly or yearly).' });
        }
        const amount = gstBreakdown(plan.base); // { base, tax, total }
        const razorpayPlanId = getRazorpayPlanId(plan.type);

        // --- PRE-PAYMENT VALIDATION (only if email/phone provided) ---
        if (email || contact) {
            const Business = require('../models/Business');
            const lookupPhone = contact ? contact.replace(/\D/g, "").slice(-10) : "";

            if (email) {
                const emailExists = await Business.findOne({ officialEmailAddress: email });
                if (emailExists) {
                    return res.status(400).json({ success: false, error: 'Business already registered with this email address. Please login instead.' });
                }
            }
            if (lookupPhone) {
                const phoneExists = await Business.findOne({ primaryContactNumber: lookupPhone });
                if (phoneExists) {
                    return res.status(400).json({ success: false, error: 'Business already registered with this phone number. Please login instead.' });
                }
            }
        }

        // Ensure contact has +91 prefix for Razorpay if it's a 10-digit number
        if (contact && contact.length === 10 && !contact.startsWith('+')) {
            contact = `+91${contact}`;
        }

        let customerId;

        // Only create Razorpay customer if we have email (required by Razorpay)
        if (email) {
            try {
                const customer = await razorpay.customers.create({
                    name: name || 'Business Owner',
                    email: email,
                    contact: contact || undefined
                });
                customerId = customer.id;
            } catch (custErr) {
                console.error('Customer Creation Error Details:', custErr);
                const errorDesc = custErr.error ? custErr.error.description : (custErr.message || "");
                if (errorDesc.includes("already exists")) {
                    const existing = await razorpay.customers.all({ count: 10 });
                    const found = existing.items.find(c => c.email === email || c.contact === contact);
                    if (found) {
                        customerId = found.id;
                    } else {
                        console.warn('Customer exists but could not be retrieved. Proceeding without customerId.');
                    }
                } else {
                    console.warn('Failed to create Razorpay Customer:', custErr.error ? custErr.error.description : (custErr.message || "Unknown Razorpay Error"));
                }
            }
        }
        // Try creating subscription first
        try {
            // Sale price: charged through the sale's own Razorpay plan (<PLAN_ENV_KEY>_SALE, e.g. RAZORPAY_PLAN_ID_QUARTERLY_SALE)
            // for ONE billing cycle only, so it never renews at the sale price. With no sale plan configured it is a plain
            // one-time order instead (handled by the fallback below).
            const salePlanId = plan.onSale ? process.env[`${plan.envKey}_SALE`] : null;
            if (plan.onSale && !salePlanId) throw new Error('SALE_ONE_TIME_PAYMENT');
            const planIdToUse = plan.onSale ? salePlanId : razorpayPlanId;
            if (!planIdToUse) throw new Error(`No Razorpay plan_id configured for '${plan.type}' (set ${plan.envKey} in .env)`);

            // Normal plans renew roughly every cycle for ~10 years worth of billing cycles; the sale plan bills once
            const totalCount = plan.onSale ? 1 : Math.round((10 * 12) / plan.cycleMonths);

            const subscriptionOptions = {
                plan_id: planIdToUse,
                total_count: totalCount,
                customer_notify: 1,
                notes: { planType: plan.type, baseAmount: amount.base, gstAmount: amount.tax, totalAmount: amount.total, sale: plan.onSale ? 'yes' : 'no' }
            };
            if (customerId) subscriptionOptions.customer_id = customerId;

            const subscription = await razorpay.subscriptions.create(subscriptionOptions);

            return res.status(201).json({
                success: true,
                orderId: subscription.id,
                keyId: process.env.RAZORPAY_KEY_ID,
                type: 'subscription',
                planType: plan.type,
                amount
            });
        } catch (subErr) {
            if (subErr.message !== 'SALE_ONE_TIME_PAYMENT') {
                console.error('Subscription Creation Failed, falling back to standard order:', subErr);
            }

            // Fallback to standard order — base price + 18% GST
            const order = await razorpay.orders.create({
                amount: Math.round(amount.total * 100), // paise, GST-inclusive
                currency: "INR",
                receipt: `reg_${Date.now()}`,
                notes: { email, contact, name, planType: plan.type, baseAmount: amount.base, gstAmount: amount.tax, sale: plan.onSale ? 'yes' : 'no' }
            });

            return res.status(201).json({
                success: true,
                orderId: order.id,
                keyId: process.env.RAZORPAY_KEY_ID,
                type: 'order',
                planType: plan.type,
                amount
            });
        }
    } catch (err) {
        console.error('Order Creation Error Full:', err);
        const errorMsg = err.error ? err.error.description : (err.message || JSON.stringify(err));
        res.status(500).json({ success: false, error: "Razorpay Error: " + errorMsg });
    }
};
