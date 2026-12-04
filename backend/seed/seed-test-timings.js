/**
 * TEST DATA ONLY: gives every business that has no opening hours a sample timing
 * (some with a single slot, some with two slots) so the Open / Closed UI can be tested.
 *
 * These timings are NOT real. Run it against a test / staging database.
 *
 *   node seed/seed-test-timings.js              -> dry run (prints what would change, writes nothing)
 *   node seed/seed-test-timings.js --apply      -> writes the timings (saves a backup file first)
 *   node seed/seed-test-timings.js --rollback <backup-file.json>   -> restores the previous values
 *
 * Safety: refuses to --apply when NODE_ENV=production unless --allow-production is also passed.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const ROLLBACK_IDX = args.indexOf('--rollback');
const ALLOW_PROD = args.includes('--allow-production');

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

// Deterministic pick from the business id so re-runs give the same result
const hashOf = (id) => String(id).split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const PATTERNS = [
    { label: 'single 09:00-18:00, Sun closed', slots: [{ open: '09:00', close: '18:00' }], sundayOpen: false },
    { label: 'single 10:00-22:00, all days', slots: [{ open: '10:00', close: '22:00' }], sundayOpen: true },
    { label: 'single 08:00-20:00, Sun closed', slots: [{ open: '08:00', close: '20:00' }], sundayOpen: false },
    { label: 'two slots 10:00-14:00 + 17:00-21:00', slots: [{ open: '10:00', close: '14:00' }, { open: '17:00', close: '21:00' }], sundayOpen: true },
    { label: 'two slots 09:00-13:00 + 16:00-20:00, Sun closed', slots: [{ open: '09:00', close: '13:00' }, { open: '16:00', close: '20:00' }], sundayOpen: false },
    { label: '24 hours', slots: [{ open: '00:00', close: '23:59' }], sundayOpen: true },
];

const buildHours = (pattern) => {
    const hours = {};
    DAYS.forEach((day) => {
        hours[day] = {
            isOpen: day === 'sunday' ? pattern.sundayOpen : true,
            slots: pattern.slots.map((s) => ({ ...s })),
        };
    });
    return hours;
};

const hasRealHours = (b) => {
    const h = b.businessHours;
    if (!h) return false;
    return DAYS.some((d) => h[d] && Array.isArray(h[d].slots) && h[d].slots.length > 0);
};

(async () => {
    if (!process.env.MONGO_URI && !process.env.MONGODB_URI) {
        console.error('No MONGO_URI / MONGODB_URI found in backend/.env');
        process.exit(1);
    }
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

    if (ROLLBACK_IDX !== -1) {
        const file = args[ROLLBACK_IDX + 1];
        if (!file || !fs.existsSync(file)) {
            console.error('Give the backup file: --rollback <backup-file.json>');
            process.exit(1);
        }
        const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
        await mongoose.connect(uri);
        console.log(`Connected to ${mongoose.connection.name}. Restoring ${backup.length} businesses...`);
        for (const row of backup) {
            await Business.collection.updateOne(
                { _id: new mongoose.Types.ObjectId(row._id) },
                row.businessHours === undefined ? { $unset: { businessHours: '' } } : { $set: { businessHours: row.businessHours } }
            );
        }
        console.log('Rollback done.');
        await mongoose.disconnect();
        return;
    }

    if (APPLY && process.env.NODE_ENV === 'production' && !ALLOW_PROD) {
        console.error('NODE_ENV=production: refusing to write sample timings. Use a test database.');
        process.exit(1);
    }

    await mongoose.connect(uri);
    console.log(`Connected to database: ${mongoose.connection.name} (${APPLY ? 'APPLY' : 'DRY RUN'})`);

    const businesses = await Business.find({}).select('_id businessName businessHours').lean();
    const targets = businesses.filter((b) => !hasRealHours(b));
    console.log(`${businesses.length} businesses, ${targets.length} without opening hours.`);

    const summary = {};
    const backup = [];
    for (const b of targets) {
        const pattern = PATTERNS[hashOf(b._id) % PATTERNS.length];
        summary[pattern.label] = (summary[pattern.label] || 0) + 1;
        backup.push({ _id: String(b._id), businessHours: b.businessHours });
        if (APPLY) {
            await Business.collection.updateOne({ _id: b._id }, { $set: { businessHours: buildHours(pattern) } });
        }
    }
    console.table(summary);

    if (APPLY) {
        const file = path.join(__dirname, `timings-backup-${Date.now()}.json`);
        fs.writeFileSync(file, JSON.stringify(backup));
        console.log(`Done. Previous values saved to ${file}`);
        console.log(`Undo with: node seed/seed-test-timings.js --rollback "${file}"`);
    } else {
        console.log('Dry run only. Nothing was written. Re-run with --apply to write.');
    }
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
