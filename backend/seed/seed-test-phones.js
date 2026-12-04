/**
 * TEST DATA ONLY: gives every business that has NO primary contact number a clearly fake,
 * non-dialable number (+91 00000 xxxxx) so Call / WhatsApp UI can be tested.
 * Businesses that already have a number are never touched.
 *
 *   node seed/seed-test-phones.js              -> dry run (prints what would change, writes nothing)
 *   node seed/seed-test-phones.js --apply      -> writes the numbers (saves a backup file first)
 *   node seed/seed-test-phones.js --rollback <backup-file.json>   -> removes them again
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

const hasNumber = (b) => !!String(b.primaryContactNumber || '').trim();

// Unique, obviously fake: "+91 00000 00001", "+91 00000 00002", ...
const fakeNumber = (i) => `+91 00000 ${String(i + 1).padStart(5, '0')}`;

(async () => {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!uri) {
        console.error('No MONGO_URI / MONGODB_URI found in backend/.env');
        process.exit(1);
    }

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
                row.primaryContactNumber === undefined || row.primaryContactNumber === null
                    ? { $unset: { primaryContactNumber: '' } }
                    : { $set: { primaryContactNumber: row.primaryContactNumber } }
            );
        }
        console.log('Rollback done.');
        await mongoose.disconnect();
        return;
    }

    if (APPLY && process.env.NODE_ENV === 'production' && !ALLOW_PROD) {
        console.error('NODE_ENV=production: refusing to write fake numbers. Use --allow-production if you really mean it.');
        process.exit(1);
    }

    await mongoose.connect(uri);
    console.log(`Connected to database: ${mongoose.connection.name} (${APPLY ? 'APPLY' : 'DRY RUN'})`);

    const businesses = await Business.find({}).select('_id businessName primaryContactNumber').lean();
    const targets = businesses.filter((b) => !hasNumber(b));
    console.log(`${businesses.length} businesses, ${targets.length} without a mobile number (others stay untouched).`);

    const backup = [];
    let i = 0;
    for (const b of targets) {
        backup.push({ _id: String(b._id), primaryContactNumber: b.primaryContactNumber });
        if (APPLY) {
            await Business.collection.updateOne({ _id: b._id }, { $set: { primaryContactNumber: fakeNumber(i) } });
        }
        i++;
    }
    console.log(`Sample: ${targets.slice(0, 3).map((b, k) => `${b.businessName} -> ${fakeNumber(k)}`).join(' | ')}`);

    if (APPLY) {
        const file = path.join(__dirname, `phones-backup-${Date.now()}.json`);
        fs.writeFileSync(file, JSON.stringify(backup));
        console.log(`Done. Previous values saved to ${file}`);
        console.log(`Undo with: node seed/seed-test-phones.js --rollback "${file}"`);
    } else {
        console.log('Dry run only. Nothing was written. Re-run with --apply to write.');
    }
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
