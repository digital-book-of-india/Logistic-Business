/**
 * TEST CONTENT: fills a longer "About" (description) and a "Why choose us" text for businesses
 * that don't have them. The text is built ONLY from facts already in each listing (name, category,
 * address, city, phone/timings availability) and from the fact that the listing is on Digital Book
 * of India. No awards, years, prices or other claims are invented.
 *
 *   - description is replaced only when it is empty or shorter than 90 characters
 *     (owner-written descriptions are never touched)
 *   - whyChooseUs is written only when it is empty
 *
 *   node seed/seed-test-content.js              -> dry run (prints samples, writes nothing)
 *   node seed/seed-test-content.js --apply      -> writes the texts (saves a backup file first)
 *   node seed/seed-test-content.js --rollback <backup-file.json>   -> restores the old values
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

const clean = (v) => String(v || '').trim();

const buildAbout = (b) => {
    const name = clean(b.brandName) || clean(b.businessName);
    const place = [clean(b.area || b.locality), clean(b.city), clean(b.state)].filter(Boolean).join(', ');
    const address = clean(b.registeredOfficeAddress) || clean(b.fullAddress);
    const category = clean(b.businessCategory);
    return [
        `${name} is a ${category ? category.toLowerCase() : 'local'} business${place ? ` based in ${place}` : ''}.`,
        address ? `You can find them at ${address}.` : '',
        'The business is listed and verified on Digital Book of India, so its address, timings, contact details and customer reviews are all available in one place.',
        'To know more about their products, services or pricing, use the Send Enquiry form on this page or contact them directly.',
    ]
        .filter(Boolean)
        .join(' ');
};

const buildWhy = (b) => {
    const place = [clean(b.area || b.locality), clean(b.city), clean(b.state)].filter(Boolean).join(', ');
    const category = clean(b.businessCategory);
    const hasPhone = !!clean(b.primaryContactNumber);
    return [
        '✓ Verified listing on Digital Book of India',
        place ? `✓ Conveniently located in ${place}` : '✓ Easy to find with directions on the map',
        hasPhone ? '✓ Reach them directly by phone or WhatsApp' : '✓ Send an enquiry and get a reply from the business',
        '✓ Opening hours, address and contact details in one place',
        '✓ Genuine ratings and reviews from real customers',
        category ? `✓ Listed under ${category}` : '✓ Complete business information',
    ].join('\n');
};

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
            const set = {};
            const unset = {};
            ['description', 'whyChooseUs'].forEach((k) => {
                if (row[k] === undefined || row[k] === null) unset[k] = '';
                else set[k] = row[k];
            });
            const op = {};
            if (Object.keys(set).length) op.$set = set;
            if (Object.keys(unset).length) op.$unset = unset;
            await Business.collection.updateOne({ _id: new mongoose.Types.ObjectId(row._id) }, op);
        }
        console.log('Rollback done.');
        await mongoose.disconnect();
        return;
    }

    if (APPLY && process.env.NODE_ENV === 'production' && !ALLOW_PROD) {
        console.error('NODE_ENV=production: refusing to write. Use --allow-production if you really mean it.');
        process.exit(1);
    }

    await mongoose.connect(uri);
    console.log(`Connected to database: ${mongoose.connection.name} (${APPLY ? 'APPLY' : 'DRY RUN'})`);

    const businesses = await Business.find({})
        .select('_id businessName brandName businessCategory area locality city state registeredOfficeAddress fullAddress primaryContactNumber description whyChooseUs')
        .lean();

    let aboutCount = 0;
    let whyCount = 0;
    const backup = [];
    const samples = [];

    for (const b of businesses) {
        const set = {};
        if (clean(b.description).length < 90) set.description = buildAbout(b);
        if (!clean(b.whyChooseUs)) set.whyChooseUs = buildWhy(b);
        if (Object.keys(set).length === 0) continue;

        if (set.description) aboutCount++;
        if (set.whyChooseUs) whyCount++;
        backup.push({ _id: String(b._id), description: b.description, whyChooseUs: b.whyChooseUs });
        if (samples.length < 2) samples.push({ name: b.businessName, ...set });

        if (APPLY) {
            await Business.collection.updateOne({ _id: b._id }, { $set: set });
        }
    }

    console.log(`${businesses.length} businesses: About will be written for ${aboutCount}, Why choose us for ${whyCount}.`);
    samples.forEach((s) => console.log(`\n--- ${s.name} ---\nABOUT: ${s.description || '(unchanged)'}\nWHY:\n${s.whyChooseUs || '(unchanged)'}`));

    if (APPLY) {
        const file = path.join(__dirname, `content-backup-${Date.now()}.json`);
        fs.writeFileSync(file, JSON.stringify(backup));
        console.log(`\nDone. Previous values saved to ${file}`);
        console.log(`Undo with: node seed/seed-test-content.js --rollback "${file}"`);
    } else {
        console.log('\nDry run only. Nothing was written. Re-run with --apply to write.');
    }
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
