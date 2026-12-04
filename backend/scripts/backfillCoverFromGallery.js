/**
 * Businesses that have no coverImage but do have gallery photos get the first
 * gallery photo set as their coverImage, so the listing card isn't blank.
 * Businesses with neither are left alone and printed out - they need a real photo.
 *
 *   node scripts/backfillCoverFromGallery.js            -> dry run
 *   node scripts/backfillCoverFromGallery.js --apply    -> saves to the DB
 */
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const Business = require('../models/Business');

const APPLY = process.argv.includes('--apply');

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const docs = await Business.find({ $or: [{ coverImage: null }, { coverImage: '' }] })
        .select('businessName coverImage gallery').lean();
    const fixable = docs.filter((d) => d.gallery && d.gallery.length > 0);
    const stillMissing = docs.filter((d) => !d.gallery || d.gallery.length === 0);

    console.log('No coverImage but has gallery photos (backfilling coverImage = gallery[0]):', fixable.length);
    fixable.forEach((d) => console.log(' -', d.businessName, '->', d.gallery[0]));

    console.log('\nNo coverImage AND no gallery photos at all (needs a real photo, left as-is):', stillMissing.length);
    stillMissing.forEach((d) => console.log(' -', d.businessName));

    if (!APPLY) {
        console.log('\nDry run only. Add --apply to save to the database.');
        await mongoose.disconnect();
        return;
    }

    for (const d of fixable) {
        await Business.updateOne({ _id: d._id }, { $set: { coverImage: d.gallery[0] } });
    }
    console.log(`\nDone. Set coverImage for ${fixable.length} businesses.`);
    await mongoose.disconnect();
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
