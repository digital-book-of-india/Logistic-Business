/**
 * Sets the price of the 5 DBI everyday apps (the "Product Pricing" shown on the website and by the bots).
 *
 *   node scripts/seedProductPricing.js            -> DRY RUN: shows current vs new, writes nothing
 *   node scripts/seedProductPricing.js --apply    -> writes the 5 prices to MONGO_URI
 *
 * Payment happens only in the mobile app; the website and the bots only display these prices.
 * Keep the amounts in step with the app backend's price list (apps/api/src/modules/subscriptions/catalog.ts).
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const ProductPricing = require('../models/ProductPricing');

const APPLY = process.argv.includes('--apply');
const NOTE = 'First month free, then billed monthly. Subscribe in the app';

const PRICES = [
    { key: 'hercare', price: '₹99', period: 'per month', note: NOTE },
    { key: 'medimate', price: '₹29', period: 'per month', note: NOTE },
    { key: 'tripkhata', price: '₹29', period: 'per month', note: NOTE },
    { key: 'rakshak', price: '₹39', period: 'per month', note: NOTE },
    { key: 'yaaddilao', price: '₹39', period: 'per month', note: NOTE }
];

(async () => {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set in backend/.env');
    await mongoose.connect(process.env.MONGO_URI);
    const host = mongoose.connection.host;
    console.log(`${APPLY ? 'APPLY' : 'DRY RUN'} on database host: ${host}\n`);

    for (const row of PRICES) {
        const current = await ProductPricing.findOne({ key: row.key }).lean();
        const before = current && current.price ? `${current.price} ${current.period}`.trim() : '(not set)';
        console.log(`${row.key.padEnd(10)} ${before}  ->  ${row.price} ${row.period}`);
        if (APPLY) {
            await ProductPricing.findOneAndUpdate(
                { key: row.key },
                { ...row, updatedAt: new Date() },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
        }
    }

    console.log(APPLY ? '\nDone. The site and bots show the new prices within ~30 seconds.' : '\nNothing written. Re-run with --apply to save.');
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
