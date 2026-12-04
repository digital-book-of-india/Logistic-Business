/**
 * Undo setHotelsOpen24h.js using a backup file.
 *   node scripts/restoreHotelHours.js scripts/backups/hotel-hours-<timestamp>.json
 */
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const Business = require('../models/Business');

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
    console.error('Give the backup file path, e.g. scripts/backups/hotel-hours-123.json');
    process.exit(1);
}

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
    let restored = 0;
    for (const r of rows) {
        const set = { businessHours: r.businessHours };
        if (typeof r.isCurrentlyOpen === 'boolean') set.isCurrentlyOpen = r.isCurrentlyOpen;
        await Business.updateOne({ _id: r._id }, { $set: set });
        restored++;
    }
    console.log(`Restored ${restored} businesses from ${path.basename(file)}`);
    await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
