/**
 * DELETES the listings that have no cover image (the seed listings no photo could be found for).
 *
 *   node seed/delete-listings-without-photo.js                    -> dry run: lists what would be deleted, deletes nothing
 *   node seed/delete-listings-without-photo.js --apply            -> saves a full copy, then deletes
 *   node seed/delete-listings-without-photo.js --restore <file>   -> puts the deleted listings back from that copy
 *
 * Never deleted (kept even without a photo):
 *   - a listing somebody paid for (Razorpay payment, completed payment, active subscription)
 *   - a listing whose owner still has to complete KYC (new two-phase registration)
 *   - the company's own listings (techentia, DIGITAL BOOK OF INDIA)
 *
 * Before deleting, every listing is written in full to seed/deleted-listings-<time>.json, so --restore brings
 * back exactly what was removed. Reviews / enquiries / claims that point to a deleted listing are NOT deleted
 * (they are only counted and printed, so you can decide what to do with them).
 *
 * Safety: refuses to --apply when NODE_ENV=production unless --allow-production is also passed.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const ALLOW_PROD = args.includes('--allow-production');
const RESTORE_IDX = args.indexOf('--restore');

const BSON = (mongoose.mongo && mongoose.mongo.BSON) || require('bson');
const EJSON = BSON.EJSON;

const noCover = { $or: [{ coverImage: null }, { coverImage: '' }, { coverImage: { $exists: false } }] };

function isProtected(d) {
    return (
        (d.amountPaid || 0) > 0 ||
        !!d.razorpayPaymentId ||
        d.paymentStatus === 'completed' ||
        d.subscriptionStatus === 'active' ||
        d.kycStatus === 'pending' ||
        /techentia|digital book of india/i.test(d.businessName || '')
    );
}

async function main() {
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    const db = mongoose.connection.db;
    const col = db.collection('businesses');

    if (RESTORE_IDX !== -1) {
        const file = args[RESTORE_IDX + 1];
        const docs = EJSON.parse(fs.readFileSync(file, 'utf8'));
        let n = 0;
        for (const d of docs) {
            try {
                await col.insertOne(d);
                n++;
            } catch (e) {
                console.log('skipped', String(d._id), '-', e.message.slice(0, 70));
            }
        }
        console.log(`Restored ${n} of ${docs.length} listings from ${file}`);
        return;
    }

    if (APPLY && process.env.NODE_ENV === 'production' && !ALLOW_PROD) {
        console.error('Refusing to --apply with NODE_ENV=production (add --allow-production if you are sure).');
        process.exit(1);
    }

    console.log(`Connected to database: ${mongoose.connection.name} (${APPLY ? 'APPLY - WILL DELETE' : 'DRY RUN'})`);

    const withoutPhoto = await col.find(noCover).toArray();
    const kept = withoutPhoto.filter(isProtected);
    const toDelete = withoutPhoto.filter((d) => !isProtected(d));

    console.log(`${withoutPhoto.length} listings have no cover image: ${toDelete.length} to delete, ${kept.length} protected.`);
    kept.forEach((d) => console.log('   kept (protected):', d.businessName));

    const byCategory = {};
    toDelete.forEach((d) => (byCategory[d.businessCategory] = (byCategory[d.businessCategory] || 0) + 1));
    console.log('To delete, by category:');
    Object.entries(byCategory)
        .sort((a, b) => b[1] - a[1])
        .forEach(([k, v]) => console.log(`   ${String(v).padStart(3)}  ${k}`));

    // things that point to these listings and will be left behind
    const ids = toDelete.map((d) => d._id);
    const idStrings = ids.map(String);
    const collections = (await db.listCollections().toArray()).map((c) => c.name);
    for (const name of collections) {
        if (name === 'businesses' || !/review|enquir|claim|rating|favou?rite|wishlist|lead/i.test(name)) continue;
        const sample = await db.collection(name).findOne({});
        if (!sample) continue;
        const fields = Object.keys(sample).filter((k) => /business/i.test(k));
        let count = 0;
        for (const f of fields) {
            count += await db.collection(name).countDocuments({ [f]: { $in: [...ids, ...idStrings] } });
        }
        if (count) console.log(`   note: ${count} record(s) in "${name}" point to listings that would be deleted (they stay in the database)`);
    }

    if (!APPLY) {
        console.log('\nDry run only. Nothing was deleted. Re-run with --apply to delete these listings.');
        return;
    }

    const file = path.join(__dirname, `deleted-listings-${Date.now()}.json`);
    fs.writeFileSync(file, EJSON.stringify(toDelete, { relaxed: false }, 2));
    console.log(`\nFull copy of the ${toDelete.length} listings saved to ${file}`);

    const res = await col.deleteMany({ _id: { $in: ids }, ...noCover });
    console.log(`Deleted ${res.deletedCount} listings.`);
    console.log(`Put them back with: node seed/delete-listings-without-photo.js --restore "${file}"`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
