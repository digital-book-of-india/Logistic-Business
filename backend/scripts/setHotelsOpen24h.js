/**
 * Set every approved Hotel to "open 24 hours, all 7 days" (like Google shows for hotels).
 * Applies to the categories "Hotels" and "Hotels & Travel" only. Every other business keeps
 * the hours it already has.
 *
 *   node scripts/setHotelsOpen24h.js            -> dry run, shows what would change
 *   node scripts/setHotelsOpen24h.js --apply    -> saves a backup of the old hours, then updates
 *
 * The backup is written to scripts/backups/hotel-hours-<timestamp>.json so it can be undone.
 */
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');

const APPLY = process.argv.includes('--apply');
const HOTEL_CATEGORIES = ['Hotels', 'Hotels & Travel'];
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const open24h = () => {
    const hours = {};
    DAYS.forEach((d) => {
        hours[d] = { isOpen: true, slots: [{ open: '00:00', close: '23:59' }] };
    });
    return hours;
};

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected. Mode: ${APPLY ? 'APPLY' : 'DRY RUN'}`);

    const hotels = await Business.find({
        approvalStatus: 'approved',
        businessCategory: { $in: HOTEL_CATEGORIES }
    }).select('businessName businessCategory businessHours isCurrentlyOpen');

    console.log(`Hotels found: ${hotels.length}`);

    if (!APPLY) {
        hotels.slice(0, 10).forEach((h) => console.log(`  would set 24h: ${h.businessName}`));
        if (hotels.length > 10) console.log(`  ... and ${hotels.length - 10} more`);
        console.log('\nDry run only. Nothing was changed. Add --apply to update.');
        await mongoose.disconnect();
        return;
    }

    const backupDir = path.join(__dirname, 'backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
    const backupFile = path.join(backupDir, `hotel-hours-${Date.now()}.json`);
    fs.writeFileSync(
        backupFile,
        JSON.stringify(hotels.map((h) => ({ _id: h._id, businessName: h.businessName, businessHours: h.businessHours, isCurrentlyOpen: h.isCurrentlyOpen })), null, 2)
    );
    console.log(`Backup saved: ${backupFile}`);

    let updated = 0;
    for (const h of hotels) {
        await Business.updateOne({ _id: h._id }, { $set: { businessHours: open24h(), isCurrentlyOpen: true } });
        updated++;
    }
    console.log(`Done. Updated ${updated} hotels to open 24 hours.`);
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
