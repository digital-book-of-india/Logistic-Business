/**
 * Second pass on business hours, covering everything the 100-featured pass and the
 * hotel 24h pass did not touch: listings still on the generic 09:00-18:00 registration
 * default, and listings wrongly left "open 24 hours" even though that kind of business
 * (bank, museum, office, mall, ...) is never actually open all day.
 *   TYPICAL = the normal hours for that kind of business, not checked per business
 *
 *   node scripts/fixRemainingTimings.js            -> dry run
 *   node scripts/fixRemainingTimings.js --apply    -> saves to the DB
 * The old hours are saved to scripts/backups/timings-remaining-<timestamp>.json first.
 */
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const Business = require('../models/Business');

const APPLY = process.argv.includes('--apply');

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const S = (open, close) => ({ open, close });
const week = (spec) => {
    const out = {};
    DAYS.forEach((d) => {
        const v = d in spec ? spec[d] : spec.default;
        out[d] = v && v.length ? { isOpen: true, slots: v } : { isOpen: false, slots: [S('00:00', '00:00')] };
    });
    return out;
};
const daily = (...slots) => week({ default: slots });
const monFri = (...slots) => week({ default: slots, saturday: null, sunday: null });
const monSat = (...slots) => week({ default: slots, sunday: null });
const noMon = (...slots) => week({ default: slots, monday: null });

const OFFICE = monFri(S('09:30', '18:30'));
const BANK = monFri(S('10:00', '16:00'));
const MEDIA = monSat(S('10:00', '19:00'));
const COACHING = monSat(S('09:00', '19:00'));
const MUSEUM = noMon(S('10:00', '17:00'));
const NIGHT = daily(S('20:00', '01:00'));
const TEMPLE = daily(S('06:00', '22:00'));
const MALL = daily(S('11:00', '22:00'));

// [week, names...] - all "typical for this kind of business", same spirit as fixTimings100.js
const RULES = [
    [OFFICE, 'ABC Consultants (Nehru Place)', 'Hyve India', 'Square Yards - New Delhi Office', 'HR Associates', 'South Delhi Floors',
        'Manmeet Singh Anand - Property Consultant', 'D S Consultants', 'Aneja Realty Private Limited', 'Maxposure Media Group India'],
    [BANK, 'TATA AIG General Insurance – Kirti Nagar Office', 'CSB Bank – Kamla Nagar Branch', 'State Bank of India – Friends Colony East Branch',
        'Birla Sun Life Insurance – Karol Bagh Office'],
    [MEDIA, 'The Statesman - Delhi Office', 'Press Trust of India (PTI)', 'The Tribune - Delhi Office'],
    [COACHING, 'Vidyamandir Classes (Pitampura)'],
    [MUSEUM, 'National Gallery of Modern Art', 'Indira Gandhi Memorial Museum', 'National Philatelic Museum', 'Lalit Kala Akademi', 'Gandhi Smriti Museum'],
    [NIGHT, 'Toy Room Delhi'],
    [TEMPLE, 'Kalkaji Mandir', 'Yogmaya Mandir'],
    [MALL, 'Vegas Mall, Dwarka', 'Pacific D21 Mall, Dwarka'],
    [daily(S('10:00', '18:30')), 'Central Cottage Industries Emporium'],
    [daily(S('10:00', '19:00')), 'Fun N Food Village'],
    [daily(S('08:00', '21:00')), 'Indian Coffee House'],
    [daily(S('11:00', '23:30')), 'Social'],
    [daily(S('12:00', '00:30')), 'Gulati Restaurant'],
    [daily(S('12:00', '23:00')), 'Chor Bizarre', 'Kwality Restaurant'],
    [daily(S('12:30', '15:00'), S('19:00', '23:30')), 'Varq', 'Olive Bar & Kitchen'],
];

const byName = new Map();
RULES.forEach(([wk, ...names]) => names.forEach((n) => byName.set(n, wk)));

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected. Mode: ${APPLY ? 'APPLY' : 'DRY RUN'}`);

    const names = Array.from(byName.keys());
    const docs = await Business.find({ businessName: { $in: names } }).select('businessName businessHours').lean();
    const found = new Set(docs.map((d) => d.businessName));
    const missing = names.filter((n) => !found.has(n));
    if (missing.length) {
        console.log('Not found in DB (skipped):');
        missing.forEach((n) => console.log('  -', n));
    }
    console.log(`Matched ${docs.length} of ${names.length} rule names.`);

    if (!APPLY) {
        console.log('\nDry run only. Add --apply to save to the database.');
        await mongoose.disconnect();
        return;
    }

    const dir = path.join(__dirname, 'backups');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `timings-remaining-${Date.now()}.json`);
    fs.writeFileSync(file, JSON.stringify(docs, null, 2));
    console.log(`Backup of old hours saved: ${file}`);

    let n = 0;
    for (const d of docs) {
        const wk = byName.get(d.businessName);
        await Business.updateOne({ _id: d._id }, { $set: { businessHours: wk } });
        n++;
    }
    console.log(`Done. Updated hours on ${n} businesses.`);
    await mongoose.disconnect();
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
