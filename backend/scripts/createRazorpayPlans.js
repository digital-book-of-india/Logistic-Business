/**
 * Creates the 10 Razorpay subscription plans for the DBI plans (5 plans x monthly / yearly).
 *
 *   node scripts/createRazorpayPlans.js            -> DRY RUN: prints the 10 plans and the .env lines, calls nothing
 *   node scripts/createRazorpayPlans.js --apply    -> creates them in the Razorpay account of RAZORPAY_KEY_ID
 *
 * The amount of a Razorpay plan is what the customer is charged each cycle, so it is the price WITH 18% GST
 * (base price from config/plans.js + GST), in paise. Plans already in .env (RAZORPAY_PLAN_ID_<PLAN>_<CYCLE>) are skipped.
 * A live key (rzp_live_...) needs --allow-live as well. After --apply, copy the printed lines into backend/.env
 * (and the production environment) and restart the backend.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const Razorpay = require('razorpay');
const { PLANS, gstBreakdown } = require('../config/plans');

const APPLY = process.argv.includes('--apply');
const ALLOW_LIVE = process.argv.includes('--allow-live');

const rows = Object.values(PLANS).map((p) => {
    const { total } = gstBreakdown(p.base);
    return {
        key: p.type,
        envKey: p.envKey,
        name: p.label,
        base: p.base,
        total,
        paise: Math.round(total * 100),
        period: p.cycleMonths === 12 ? 'yearly' : 'monthly',
        description: `${p.description} (price includes 18% GST)`,
        existing: process.env[p.envKey] || '',
    };
});

console.log(`Razorpay plans for DBI (${rows.length}). Amount = base price + 18% GST, in paise.\n`);
console.log('plan'.padEnd(16), 'period'.padEnd(8), 'base'.padStart(7), 'with GST'.padStart(10), 'paise'.padStart(9), ' env variable');
for (const r of rows) {
    console.log(r.key.padEnd(16), r.period.padEnd(8), String(r.base).padStart(7), String(r.total).padStart(10), String(r.paise).padStart(9), ' ' + r.envKey + (r.existing ? '  (already set, skipped)' : ''));
}

if (!APPLY) {
    console.log('\nDRY RUN: nothing was created. Run with --apply to create the plans in Razorpay.');
    process.exit(0);
}

(async () => {
    const keyId = process.env.RAZORPAY_KEY_ID || '';
    if (!keyId || !process.env.RAZORPAY_KEY_SECRET) throw new Error('RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set in backend/.env');
    if (keyId.startsWith('rzp_live_') && !ALLOW_LIVE) throw new Error('This is a LIVE key. Add --allow-live to create the plans in the live account.');
    const rz = new Razorpay({ key_id: keyId, key_secret: process.env.RAZORPAY_KEY_SECRET });
    console.log(`\nCreating plans with ${keyId.startsWith('rzp_live_') ? 'LIVE' : 'TEST'} key ${keyId.slice(0, 12)}...\n`);
    const lines = [];
    for (const r of rows) {
        if (r.existing) continue;
        const plan = await rz.plans.create({
            period: r.period,
            interval: 1,
            item: { name: r.name, amount: r.paise, currency: 'INR', description: r.description },
            notes: { planType: r.key, baseAmount: String(r.base), gst: '18%' },
        });
        console.log('created', r.key.padEnd(16), plan.id);
        lines.push(`${r.envKey}=${plan.id}`);
    }
    console.log('\nAdd these lines to backend/.env (and to the production environment), then restart the backend:\n');
    console.log(lines.join('\n') || '(nothing new: every plan already had an id in .env)');
})().catch((e) => {
    console.error('Failed:', (e && e.error && e.error.description) || e.message);
    process.exit(1);
});
