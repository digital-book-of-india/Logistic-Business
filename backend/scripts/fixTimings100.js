/**
 * Corrects the opening hours of the 100 hand-picked listings.
 *   VERIFIED  = taken from official / consistent web sources (Delhi Tourism, Incredible India, ...)
 *   TYPICAL   = the normal hours for that kind of business, not checked per business
 *
 *   node scripts/fixTimings100.js --picked=<picked.json> --csv=<out.csv>           -> dry run
 *   node scripts/fixTimings100.js --picked=<picked.json> --csv=<out.csv> --apply   -> saves to the DB
 * The old hours are saved to scripts/backups/timings-<timestamp>.json first.
 */
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const Business = require('../models/Business');

const arg = (n) => {
    const a = process.argv.find((x) => x.startsWith(`--${n}=`));
    return a ? a.slice(n.length + 3) : null;
};
const APPLY = process.argv.includes('--apply');
const pickedFile = arg('picked');
const csvFile = arg('csv');
if (!pickedFile) {
    console.error('Give --picked=<file>');
    process.exit(1);
}

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const S = (open, close) => ({ open, close });

// build a week: spec is { default: [slots], monday: null (closed), sunday: [...] ... }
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
const h24 = () => week({ default: [S('00:00', '23:59')] });

const OFFICE = monFri(S('09:30', '18:30'));
const BANK = monFri(S('10:00', '16:00'));
const MEDIA = monSat(S('10:00', '19:00'));
const SERVICE = monSat(S('09:00', '19:00'));
const EVENTS = monSat(S('10:00', '19:00'));
const GALLERY = monSat(S('11:00', '19:00'));
const COACHING = monSat(S('09:00', '19:00'));
const NIGHT = daily(S('20:00', '01:00'));
const FUN = daily(S('11:00', '22:00'));

// [kind, week, names...]
const RULES = [
    // ---------- VERIFIED ----------
    ['verified', h24(), 'Gurudwara Bangla Sahib', 'Gurudwara Sis Ganj Sahib'],
    ['verified', h24(), 'The Taj Mahal Hotel', 'Hotel Hari Piorko', 'The Imperial', 'The Oberoi, New Delhi', 'The Pearl Hotel', 'Hotel Tourist',
        'ITC Maurya', 'The Leela Palace New Delhi', 'Airlines Hotel', 'Incredible Home Stay', 'Hotel Welcome Palace Karol Bagh'],
    ['verified', daily(S('07:00', '12:00'), S('13:30', '18:30')), 'Jama Masjid'],
    ['verified', daily(S('06:00', '22:00')), 'Chhatarpur Mandir (Shri Adya Katyayani Shaktipeeth)'],
    ['verified', week({ default: [S('09:30', '18:30')], monday: null }), 'Akshardham Temple (Swaminarayan Akshardham)'],
    ['verified', week({ default: [S('09:00', '17:30')], monday: null }), "Lotus Temple (Baha'i House of Worship)"],
    ['verified', daily(S('10:00', '23:00')), 'Select Citywalk'],
    ['verified', daily(S('11:00', '22:00')), 'DLF Promenade Mall'],
    ['verified', monSat(S('10:00', '20:00')), 'Chandni Chowk Market'],
    ['verified', monSat(S('10:00', '23:00')), 'Khan Market'],
    ['verified', week({ default: [S('10:00', '21:00')], monday: null }), 'Sarojini Nagar Market'],

    // ---------- TYPICAL for the kind of business ----------
    ['typical', h24(), 'Lok Nayak Jai Prakash Narayan Hospital (LNJP Hospital)'],
    ['typical', BANK, 'CSB Bank – Connaught Place Branch', 'CSB Bank – Daryaganj Branch', 'Shinhan Bank – South Extension Branch',
        'Syndicate Bank – Delhi South Block Branch', 'Syndicate Bank – Mohan Co-operative Industrial Estate Branch'],
    ['typical', OFFICE, 'CP Kukreja Architects', 'DLF Centre (DLF Limited - New Delhi Office)', 'Ernst & Young (EY) Worldmark Aerocity',
        'Omaxe Ltd. (Omaxe House)', 'Ansal Properties & Infrastructure Ltd (Ansal API)', 'Puri Constructions Pvt. Ltd.', 'Raheja Developers Limited',
        'CBRE South Asia Pvt. Ltd. - New Delhi Office', 'IndiaLaw LLP (Delhi Office)', 'Leewayarch Private Limited', 'Team Computers Pvt. Ltd.',
        'WalkingTree Technologies (Dwarka)', 'DTTDC Central Reservation Office', 'Indian Mountaineering Foundation'],
    ['typical', monSat(S('10:00', '18:00')), 'Bajaj Allianz General Insurance – Nehru Place Office', 'Ice Skating Association Of India'],
    ['typical', MEDIA, 'NDTV', 'Hindustan Times (HT Media)', 'The Indian Express', 'The Times of India', 'Dainik Jagran', 'National Herald'],
    ['typical', SERVICE, 'Agarwal Packers and Movers Ltd', 'Ujjawal Packers and Movers', 'Professional Packers and Movers', 'DTDC Courier - Vasant Kunj',
        'Blue Dart Express - Jasola', 'DhobiLite'],
    ['typical', EVENTS, 'K2 Events & Promotions', 'Armaans Event and Entertainment', 'X-Plosiv Event & Promotions Pvt. Ltd.',
        'Allure Events and Weddings Pvt. Ltd.', 'Imperial Weddings', 'Suraj Batra Associates', 'Paras Holidays', 'Akbar Travels', 'Lotus India Holidays',
        'Adventurescape'],
    ['typical', monSat(S('09:00', '20:00')), 'Ram Singh Catering'],
    ['typical', COACHING, 'Elite IAS Academy', 'Vajiram & Ravi', 'Drishti IAS', 'FIITJEE', 'Aakash Institute', 'NIIT Ltd (Connaught Place)'],
    ['typical', GALLERY, 'Art Heritage', 'Creativity Art Gallery', 'Rang Art Gallery', 'Art Centrix Space'],
    ['typical', monSat(S('10:30', '19:30')), 'Rimadesio Showroom', 'Timothy Oulton (Tarun Vadehra Interiors)'],
    ['typical', NIGHT, 'Kitty Su', 'Lair', 'Privee'],
    ['typical', daily(S('12:00', '01:00')), 'Sidecar'],
    ['typical', daily(S('12:30', '15:00'), S('19:00', '23:30')), 'Bukhara'],
    ['typical', daily(S('12:00', '14:45'), S('19:00', '22:45')), 'Indian Accent'],
    ['typical', daily(S('09:00', '23:30')), "Karim's"],
    ['typical', daily(S('08:00', '23:00')), 'Saravana Bhavan'],
    ['typical', daily(S('11:00', '23:00')), 'Moti Mahal'],
    ['typical', daily(S('12:00', '00:30')), 'Hard Rock Cafe'],
    ['typical', daily(S('09:00', '21:00')), 'Vetic Pet Clinic - Pitampura', 'Ghalib Auditorium (Aiwan-e-Ghalib)'],
    ['typical', daily(S('10:00', '20:00')), 'Heads Up For Tails - Janakpuri'],
    ['typical', daily(S('06:00', '18:30')), 'Delhi Golf Club'],
    ['typical', daily(S('06:00', '22:00')), 'Delhi Gymkhana Club'],
    ['typical', FUN, 'Sky Jumper Trampoline Park (Rohini)', 'X Pins Down', 'The Game Palacio', '72 Mad Street (Fun Zone)'],
    ['typical', daily(S('11:00', '20:00')), 'Adventure Island']
    // India Habitat Centre: no reliable source found, left as it is
];

const byName = new Map();
RULES.forEach(([kind, wk, ...names]) => names.forEach((n) => byName.set(n, { kind, wk })));

const fmt = (wk) => {
    const t = wk.tuesday;
    return t.isOpen ? t.slots.map((s) => `${s.open}-${s.close}`).join(', ') : 'closed';
};
const csvCell = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""').replace(/\s+/g, ' ').trim()}"`;

(async () => {
    const picked = JSON.parse(fs.readFileSync(pickedFile, 'utf8'));
    const plan = picked.map((b) => ({ b, rule: byName.get(b.businessName) || null }));
    const verified = plan.filter((p) => p.rule && p.rule.kind === 'verified').length;
    const typical = plan.filter((p) => p.rule && p.rule.kind === 'typical').length;
    const left = plan.filter((p) => !p.rule);
    console.log(`Listings: ${picked.length} | verified: ${verified} | typical: ${typical} | left as they were: ${left.length}`);
    left.forEach((p) => console.log(`  unchanged: ${p.b.businessName}`));
    const closedTomorrow = plan.filter((p) => p.rule && !p.rule.wk.tuesday.isOpen);
    console.log(`Closed on Tuesday after the fix: ${closedTomorrow.length}`);

    if (csvFile) {
        const header = ['No', 'Business', 'Category', 'Area', 'Address', 'Phone', 'Open tomorrow (Tue 3 Nov 2026)', 'Timing source', 'Image', 'Keywords', 'Business ID'];
        const kw = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'openTomorrowKeywords.json'), 'utf8'));
        const rows = plan.map((p, i) => {
            const b = p.b;
            const tue = p.rule ? fmt(p.rule.wk) : b.businessHours.tuesday.slots.map((s) => `${s.open}-${s.close}`).join(', ');
            const src = p.rule ? (p.rule.kind === 'verified' ? 'Verified' : 'Typical for this business type') : 'Not changed (no reliable source)';
            const k = Array.from(new Set([...(kw[b.businessName] || []), String(b.businessName).toLowerCase(), 'delhi', b.pincode].filter(Boolean))).slice(0, 20).join(', ');
            return [i + 1, b.businessName, b.businessCategory, b.area || b.locality || b.city, b.fullAddress || b.registeredOfficeAddress, b.primaryContactNumber, tue, src, b.coverImage, k, b._id];
        });
        fs.writeFileSync(csvFile, '﻿' + [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n'), 'utf8');
        console.log(`CSV written: ${csvFile}`);
    }

    if (!APPLY) {
        console.log('\nDry run only. Add --apply to save to the database.');
        return;
    }

    await mongoose.connect(process.env.MONGO_URI);
    const ids = plan.filter((p) => p.rule).map((p) => p.b._id);
    const current = await Business.find({ _id: { $in: ids } }).select('businessName businessHours isCurrentlyOpen').lean();
    const dir = path.join(__dirname, 'backups');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `timings-${Date.now()}.json`);
    fs.writeFileSync(file, JSON.stringify(current, null, 2));
    console.log(`Backup of old hours saved: ${file}`);

    let n = 0;
    for (const p of plan) {
        if (!p.rule) continue;
        await Business.updateOne({ _id: p.b._id }, { $set: { businessHours: p.rule.wk } });
        n++;
    }
    console.log(`Done. Updated hours on ${n} businesses.`);
    await mongoose.disconnect();
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
