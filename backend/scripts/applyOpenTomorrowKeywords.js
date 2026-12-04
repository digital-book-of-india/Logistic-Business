/**
 * Puts proper, business-specific keywords on a hand-picked set of businesses and writes a CSV of them.
 *
 *   node scripts/applyOpenTomorrowKeywords.js --picked=<picked.json> --csv=<out.csv>            -> dry run
 *   node scripts/applyOpenTomorrowKeywords.js --picked=<picked.json> --csv=<out.csv> --apply    -> save to DB
 *
 * Old keywords are saved to scripts/backups/keywords-<timestamp>.json before anything is changed.
 */
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const Business = require('../models/Business');

const arg = (name) => {
    const a = process.argv.find((x) => x.startsWith(`--${name}=`));
    return a ? a.slice(name.length + 3) : null;
};
const APPLY = process.argv.includes('--apply');
const pickedFile = arg('picked');
const csvFile = arg('csv');
if (!pickedFile) {
    console.error('Give --picked=<file with the chosen businesses>');
    process.exit(1);
}

const dataFile = arg('data') || 'openTomorrowKeywords.json';
const curated = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', dataFile), 'utf8'));
const picked = JSON.parse(fs.readFileSync(pickedFile, 'utf8'));

const finalKeywords = (b) => {
    const base = curated[b.businessName] || [];
    const extra = [String(b.businessName).toLowerCase(), 'delhi'];
    if (b.pincode) extra.push(String(b.pincode));
    return Array.from(new Set([...base, ...extra].map((k) => String(k).trim()).filter(Boolean))).slice(0, 20);
};

const csvCell = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""').replace(/\s+/g, ' ').trim()}"`;
const fmtSlots = (slots) => slots.map((s) => `${s.open}-${s.close}`).join(', ');

(async () => {
    const missing = picked.filter((b) => !curated[b.businessName]);
    console.log(`Picked: ${picked.length}, with curated keywords: ${picked.length - missing.length}`);
    missing.forEach((b) => console.log(`  NO KEYWORDS WRITTEN FOR: ${b.businessName}`));

    if (csvFile) {
        const header = ['No', 'Business', 'Category', 'Area', 'Address', 'Phone', 'Open tomorrow (Tue 3 Nov 2026)', 'Image', 'Keywords', 'Business ID'];
        const rows = picked.map((b, i) => [
            i + 1,
            b.businessName,
            b.businessCategory,
            b.area || b.locality || b.city,
            b.fullAddress || b.registeredOfficeAddress,
            b.primaryContactNumber,
            fmtSlots(b.businessHours.tuesday.slots),
            b.coverImage,
            finalKeywords(b).join(', '),
            b._id
        ]);
        const csv = '﻿' + [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
        fs.writeFileSync(csvFile, csv, 'utf8');
        console.log(`CSV written: ${csvFile}`);
    }

    if (!APPLY) {
        console.log('\nDry run only. Nothing was changed in the database. Add --apply to save the keywords.');
        return;
    }

    await mongoose.connect(process.env.MONGO_URI);
    const ids = picked.map((b) => b._id);
    const current = await Business.find({ _id: { $in: ids } }).select('businessName keywords').lean();

    const backupDir = path.join(__dirname, 'backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
    const backupFile = path.join(backupDir, `keywords-${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify(current, null, 2));
    console.log(`Backup of old keywords saved: ${backupFile}`);

    let updated = 0;
    for (const b of picked) {
        if (!curated[b.businessName]) continue;
        await Business.updateOne({ _id: b._id }, { $set: { keywords: finalKeywords(b) } });
        updated++;
    }
    console.log(`Done. Updated keywords on ${updated} businesses.`);
    await mongoose.disconnect();
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
