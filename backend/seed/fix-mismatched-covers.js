/**
 * Fixes cover images that loaded fine but showed the WRONG business — e.g. "Hotel Star Palace"
 * showing a photo of The Taj Mahal Hotel, or "Ansal Properties" showing the DLF Centre building.
 * Found by eye (filename literally names a different real place) while investigating the
 * search-relevance bug; the exact list is TARGETS below.
 *
 * Reuses the same pipeline as seed-listing-images.js:
 *   1) a Commons/Wikipedia photo of that exact business (name + category cue + Delhi-local check)
 *   1b) the business's own website og:image
 *   2) otherwise a category-appropriate Commons photo (never the specific wrong business again)
 *   3) otherwise cleared - an empty cover is better than a photo of someone else's business
 *
 * One photo is never used for two listings (checked against every OTHER business's current cover).
 *
 *   node seed/fix-mismatched-covers.js          -> dry run, writes only the report
 *   node seed/fix-mismatched-covers.js --apply  -> writes (previous values go to seed/mismatched-covers-backup-<time>.json)
 *   node seed/fix-mismatched-covers.js --rollback <backup-file.json>
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { commonsSearch, wikipediaLeadImage, titleMatches, commonsCategoryFiles, sourcesFor, cleanName, distinctive } = require('./seed-listing-images');

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const ROLLBACK_IDX = args.indexOf('--rollback');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Business names with a confirmed wrong (misleading) cover image, found during the search-bug
// investigation on 2026-11-18. Grouped by category only for readability.
const TARGETS = [
    // Hotels
    'Hotel Samrat', 'The Suryaa New Delhi', 'ITC Maurya', 'The Lodhi', 'The Claridges New Delhi',
    'The Ashok', 'Hotel Cosmopolitan', 'The Metropolitan Hotel & Spa', 'Holiday Inn New Delhi International Airport',
    'Crowne Plaza New Delhi Okhla', 'Hotel Broadway', 'Pride Plaza Hotel Aerocity', 'The Manor',
    "Shangri-La's Eros Hotel", 'Hotel Janpath',
    // Hotels & Travel
    'Hotel Aero Indus', 'The Hans', 'Hotel Aero Homestay', 'Hotel Welcome Palace Karol Bagh',
    'Hotel Amax Inn', 'Hotel Star Palace', 'Hotel Tourist', 'Hotel Walnut Castle', 'Airlines Hotel',
    'Hotel Amby Inn by Quadis', 'Hotel South Delhi Inn', 'Hotel Diplomat Residency', 'Connaught Mews',
    // Real Estate (every listing in this category had an unrelated photo)
    'DLF Centre (DLF Limited - New Delhi Office)', 'Ansal Properties & Infrastructure Ltd (Ansal API)',
    'Genius Associates', 'Khanna Associates (GK-1)', 'South Delhi Floors', 'Puri Constructions Pvt. Ltd.',
    'Raheja Developers Limited', 'Ahuja Property Dealer', 'Aneja Realty Private Limited',
    'Manmeet Singh Anand - Property Consultant', 'CBRE South Asia Pvt. Ltd. - New Delhi Office',
    'Square Yards - New Delhi Office', 'Balaji Properties', 'Omaxe Ltd. (Omaxe House)',
    'Bhoomija Associates Property Consultant', 'HR Associates', 'D S Consultants', 'NK Real Estates',
    'Khurana Realtors Properties and Interiors', 'Ram Kripa Estate',
    // Restaurants / Auto / Health & Beauty / Shopping
    'Pandit Gaya Prasad Shikanji', 'Bagga Link Motors - Patparganj', 'VLCC Wellness - Greater Kailash II',
    'Lakme Salon - Greater Kailash II', 'DLF Place, Saket', 'INA Market', 'Ogaan',
];

// Diplomatic/political press photos (a minister "meeting" someone at a hotel) are technically taken
// at the right place but are not a photo OF the business - skip those even if titleMatches accepts them.
const MEETING_PHOTO = /\b(meets?|meeting|receives?|discussion|delegation|minister|sheikh|embassy|summit|visit(s|ed|ing)?|press conference|interview)\b/i;

async function findOwnPhoto(b) {
    const name = b.brandName || b.businessName || '';
    const clean = cleanName(name);
    if (!clean || !distinctive(name).length) return null;

    const found = await commonsSearch(`${clean} Delhi filetype:bitmap`, 12);
    await sleep(150);
    const hit = found.find((c) => titleMatches(c.title, name, b.businessCategory) && !MEETING_PHOTO.test(c.title));
    if (hit) return { ...hit, how: 'commons-name' };

    const lead = await wikipediaLeadImage(`${clean} Delhi`);
    await sleep(150);
    if (lead && titleMatches(`${lead.page.title} ${lead.file}`, name, b.businessCategory)) {
        return { url: lead.thumb, title: lead.file, license: 'see Wikipedia/Commons file page', author: '', page: lead.page.fullurl, how: 'wikipedia-lead' };
    }
    return null;
}

async function main() {
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    const col = mongoose.connection.db.collection('businesses');

    if (ROLLBACK_IDX !== -1) {
        const file = args[ROLLBACK_IDX + 1];
        const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
        let n = 0;
        for (const row of backup) {
            await col.updateOne({ _id: new mongoose.Types.ObjectId(row._id) }, { $set: { coverImage: row.coverImage } });
            n++;
        }
        console.log(`Rolled back ${n} listings from ${file}`);
        return;
    }

    console.log(`Connected to database: ${mongoose.connection.name} (${APPLY ? 'APPLY' : 'DRY RUN'})`);

    const all = await col
        .find({}, { projection: { businessName: 1, brandName: 1, businessCategory: 1, coverImage: 1, website: 1 } })
        .toArray();

    const targetSet = new Set(TARGETS);
    const targets = all.filter((b) => targetSet.has(b.businessName) || targetSet.has(b.brandName));
    const foundNames = new Set(targets.map((b) => b.businessName || b.brandName));
    const missing = TARGETS.filter((n) => !foundNames.has(n));
    if (missing.length) console.log('Not found in DB (name mismatch?):', missing);

    // Photos already correctly in use by businesses we are NOT touching must never be reassigned.
    const targetIds = new Set(targets.map((b) => String(b._id)));
    const used = new Set(all.filter((b) => !targetIds.has(String(b._id)) && b.coverImage).map((b) => b.coverImage));

    const pools = new Map();
    async function takeFromCategory(category, name) {
        const sources = sourcesFor(category, name);
        if (!sources) return null;
        const key = sources.join('|');
        if (!pools.has(key)) {
            const list = [];
            for (const cat of sources) list.push(...(await commonsCategoryFiles(cat)));
            const seen = new Set();
            pools.set(key, list.filter((c) => (seen.has(c.url) ? false : (seen.add(c.url), true))));
        }
        const pool = pools.get(key);
        for (const c of pool) {
            if (!used.has(c.url)) return c;
        }
        return null;
    }

    // For these categories, Commons' own "kind of place" pool (e.g. "Hotels in Delhi") is itself made
// up of photos of individually-named real places - falling back to it would just swap one wrong
// identity for another (which is exactly today's bug). So for these, only an exact-name match is
// accepted; anything else is cleared rather than reassigned to yet another real business's photo.
const NO_GENERIC_FALLBACK = new Set(['Hotels', 'Hotels & Travel', 'Real Estate', 'Restaurants', 'Shopping']);

console.log(`${targets.length} of ${TARGETS.length} target listings found.`);
    const plan = [];
    let idx = 0;
    for (const b of targets) {
        idx++;
        const name = b.businessName || b.brandName || '';
        let pick = await findOwnPhoto(b);
        if (pick && used.has(pick.url)) pick = null; // someone else already has this exact photo
        if (!pick && !NO_GENERIC_FALLBACK.has(b.businessCategory)) {
            const cat = await takeFromCategory(b.businessCategory, name);
            if (cat) pick = { ...cat, how: 'category' };
        }
        if (pick) used.add(pick.url);
        plan.push({ _id: String(b._id), name, category: b.businessCategory, old: b.coverImage || '', how: pick ? pick.how : 'cleared', url: pick ? pick.url : '', title: pick ? pick.title : '', license: pick ? pick.license : '', author: pick ? pick.author : '' });
        console.log(`  [${idx}/${targets.length}] [${pick ? pick.how : 'cleared'}] ${name} -> ${pick ? pick.title : '(no cover)'}`);
    }

    const reportFile = path.join(__dirname, 'mismatched-covers-plan.json');
    fs.writeFileSync(reportFile, JSON.stringify(plan, null, 2));
    const byHow = plan.reduce((m, a) => ((m[a.how] = (m[a.how] || 0) + 1), m), {});
    console.log('\nResult:', byHow);
    console.log(`Plan written to ${reportFile}`);

    if (!APPLY) {
        console.log('\nDry run only. Nothing was written. Re-run with --apply.');
        return;
    }

    const backupFile = path.join(__dirname, `mismatched-covers-backup-${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify(plan.map((p) => ({ _id: p._id, coverImage: p.old })), null, 2));
    let n = 0;
    for (const p of plan) {
        const r = await col.updateOne({ _id: new mongoose.Types.ObjectId(p._id), coverImage: p.old }, { $set: { coverImage: p.url } });
        n += r.modifiedCount;
    }
    console.log(`\nUpdated ${n} listings. Previous values saved to ${backupFile}`);
    console.log(`Undo with: node seed/fix-mismatched-covers.js --rollback "${backupFile}"`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
