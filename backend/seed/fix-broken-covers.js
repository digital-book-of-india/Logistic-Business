/**
 * Replaces cover images that do not load (dead host, 404, not an image) with a working photo.
 *
 * The broken ones are listed in seed/broken-covers.json (found by checking every coverImage URL).
 * For each broken cover this tries, in order:
 * Replacements are hand-picked Wikimedia Commons photos (see MANUAL below); a broken cover with no good photo is
 * cleared (an empty cover is better than a broken image).
 * SVG logos are left alone (the site shows those once next.config.ts allows SVG).
 *
 *   node seed/fix-broken-covers.js          -> shows what it would do
 *   node seed/fix-broken-covers.js --apply  -> writes (previous values go to seed/broken-covers-backup-<time>.json)
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { commonsSearch, commonsCategoryFiles, sourcesFor } = require('./seed-listing-images');

const APPLY = process.argv.includes('--apply');

async function main() {
    const broken = JSON.parse(fs.readFileSync(path.join(__dirname, 'broken-covers.json'), 'utf8')).filter((b) => !/\.svg(\?|$)/i.test(b.url));
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    const col = mongoose.connection.db.collection('businesses');

    const used = new Set((await col.find({ coverImage: { $nin: [null, ''] } }, { projection: { coverImage: 1 } }).toArray()).map((d) => d.coverImage));
    const pools = new Map();
    console.log(`${broken.length} broken covers to fix (${APPLY ? 'APPLY' : 'DRY RUN'})`);

    // Hand-picked replacements (checked by eye); anything not listed here is cleared.
    const MANUAL = {
        'Saravana Bhavan': 'Indian veg restaurant at Delhi, India.jpg',
        'Bukhara': 'Changezi Chicken.jpg',
        'ITC Maurya': 'The Oberoi, New Delhi.jpg',
        'The Hans': 'Welcom Hotel - Aerial View - Dwarka - Delhi 2016-08-04 5785.JPG',
        'Indira Gandhi Memorial Museum': 'Museum at Indira Gandhi Memorial at Delhi.jpg',
    };
    const lookupCache = new Map();
    async function findByTitle(title, cat, name) {
        const key = title;
        if (lookupCache.has(key)) return lookupCache.get(key);
        let hit = null;
        const found = await commonsSearch(title.replace(/.w+$/, '') + ' filetype:bitmap', 20);
        hit = found.find((c) => c.title === title) || null;
        if (!hit) {
            const sources = sourcesFor(cat, name) || [];
            for (const c of sources) {
                const files = await commonsCategoryFiles(c);
                hit = files.find((x) => x.title === title) || null;
                if (hit) break;
            }
        }
        lookupCache.set(key, hit);
        return hit;
    }

    const plan = [];
    for (const b of broken) {
        const wanted = MANUAL[b.name];
        const pick = wanted ? await findByTitle(wanted, b.cat, b.name) : null;
        if (pick && used.has(pick.url)) {
            console.log('  (already used elsewhere, skipping)', pick.title);
        }
        const ok = pick && !used.has(pick.url);
        if (ok) used.add(pick.url);
        plan.push({ _id: b.id, name: b.name, cat: b.cat, old: b.url, how: ok ? 'manual' : 'cleared', url: ok ? pick.url : '', title: ok ? pick.title : '', license: ok ? pick.license : '', author: ok ? pick.author : '' });
        console.log(`  [${ok ? 'manual' : 'cleared'}] ${b.cat} | ${b.name} -> ${ok ? pick.title : '(no cover)'}`);
    }

    fs.writeFileSync(path.join(__dirname, 'broken-covers-plan.json'), JSON.stringify(plan, null, 2));
    if (!APPLY) {
        console.log('\nDry run only. Nothing was written. Re-run with --apply.');
        return;
    }

    const backupFile = path.join(__dirname, `broken-covers-backup-${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify(plan.map((p) => ({ _id: p._id, coverImage: p.old })), null, 2));
    let n = 0;
    for (const p of plan) {
        const r = await col.updateOne({ _id: new mongoose.Types.ObjectId(p._id), coverImage: p.old }, { $set: { coverImage: p.url } });
        n += r.modifiedCount;
    }
    console.log(`\nUpdated ${n} listings. Previous values saved to ${backupFile}`);
    console.log(`Undo with: node seed/seed-listing-images.js --rollback "${backupFile}"`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
