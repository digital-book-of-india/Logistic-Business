/**
 * Saves map coordinates (gpsCoordinates.lat / lng) for businesses that have none, found with Mapbox
 * from the business name + address, so the website can sort listings by distance instantly.
 *
 *  1) exact place (POI) search by business name - accepted only when the name really matches
 *  2) otherwise the street / area of the landmark or address (approximate position)
 *  3) otherwise nothing is written for that business
 *
 * Needs a Mapbox token in the environment:  MAPBOX_TOKEN=pk....
 *
 *   MAPBOX_TOKEN=pk... node seed/seed-geocode-businesses.js              -> dry run (8 samples, writes nothing)
 *   MAPBOX_TOKEN=pk... node seed/seed-geocode-businesses.js --apply      -> geocode all and write (backup first)
 *   node seed/seed-geocode-businesses.js --rollback <backup-file.json>   -> removes the coordinates again
 *
 * Businesses that already have coordinates are never touched.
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
const TOKEN = process.env.MAPBOX_TOKEN || process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

const clean = (v) => String(v || '').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const GENERIC = new Set(['the', 'hotel', 'hotels', 'restaurant', 'restaurants', 'new', 'delhi', 'india', 'and', 'of', 'a', 'by', 'at', 'in', 'pvt', 'ltd', 'private', 'limited']);
const meaningful = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !GENERIC.has(w));
const sameBusiness = (businessName, foundName) => {
    const want = meaningful(businessName);
    if (!want.length) return false;
    const haveList = meaningful(foundName);
    if (!haveList.length) return false;
    const have = new Set(haveList);
    const hits = want.filter((w) => have.has(w)).length;
    // the name must be covered both ways, so "The Park" does not match "Bikanervala Subroto Park"
    return hits / want.length >= 0.6 && hits / haveList.length >= 0.5;
};

// rough centre of India's major metros is not needed: Mapbox is biased to the business's own city
async function locate(b) {
    const name = clean(b.brandName) || clean(b.businessName);
    const city = clean(b.city);

    try {
        const url = `https://api.mapbox.com/search/searchbox/v1/forward?q=${encodeURIComponent(`${name} ${city}`.trim())}&country=in&limit=3&types=poi&access_token=${TOKEN}`;
        const data = await (await fetch(url)).json();
        const hit = (data.features || []).find((f) => sameBusiness(name, (f.properties && f.properties.name) || ''));
        if (hit) {
            const [lng, lat] = hit.geometry.coordinates;
            return { lat, lng, how: `place: ${hit.properties.name}` };
        }
    } catch (e) {
        /* try the fallback */
    }

    const addr = [clean(b.landmark) || clean(b.fullAddress) || clean(b.registeredOfficeAddress), city, clean(b.state)].filter(Boolean).join(', ');
    if (addr) {
        try {
            const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(addr)}.json?access_token=${TOKEN}&country=in&limit=1`;
            const f = ((await (await fetch(url)).json()).features || [])[0];
            const kind = f && f.place_type && f.place_type[0];
            if (f && f.relevance >= 0.6 && ['address', 'poi', 'neighborhood', 'locality'].includes(kind)) {
                return { lat: f.center[1], lng: f.center[0], how: `area: ${f.place_name.slice(0, 50)}` };
            }
        } catch (e) {
            /* nothing found */
        }
    }
    return null;
}

const hasCoords = (b) => b.gpsCoordinates && b.gpsCoordinates.lat != null && b.gpsCoordinates.lng != null;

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
                row.gpsCoordinates === undefined || row.gpsCoordinates === null
                    ? { $unset: { gpsCoordinates: '' } }
                    : { $set: { gpsCoordinates: row.gpsCoordinates } }
            );
        }
        console.log('Rollback done.');
        await mongoose.disconnect();
        return;
    }

    if (!TOKEN) {
        console.error('Set MAPBOX_TOKEN=pk... in the environment first.');
        process.exit(1);
    }
    if (APPLY && process.env.NODE_ENV === 'production' && !ALLOW_PROD) {
        console.error('NODE_ENV=production: refusing to write. Use --allow-production if you really mean it.');
        process.exit(1);
    }

    await mongoose.connect(uri);
    console.log(`Connected to database: ${mongoose.connection.name} (${APPLY ? 'APPLY' : 'DRY RUN'})`);

    const businesses = await Business.find({})
        .select('_id businessName brandName city state landmark fullAddress registeredOfficeAddress gpsCoordinates')
        .lean();
    const targets = businesses.filter((b) => !hasCoords(b));
    console.log(`${businesses.length} businesses, ${targets.length} without coordinates (others stay untouched).`);

    const list = APPLY ? targets : targets.slice(0, 8);
    const backup = [];
    let found = 0;
    for (const b of list) {
        const pos = await locate(b);
        const name = clean(b.brandName) || clean(b.businessName);
        if (!APPLY) console.log(`${name.padEnd(38)} ${pos ? `${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)}  (${pos.how})` : 'no match, left empty'}`);
        if (pos) {
            found++;
            backup.push({ _id: String(b._id), gpsCoordinates: b.gpsCoordinates });
            if (APPLY) {
                await Business.collection.updateOne({ _id: b._id }, { $set: { gpsCoordinates: { lat: pos.lat, lng: pos.lng, address: clean(b.fullAddress) || null } } });
            }
        }
        await sleep(150);
    }

    if (APPLY) {
        const file = path.join(__dirname, `geocode-backup-${Date.now()}.json`);
        fs.writeFileSync(file, JSON.stringify(backup));
        console.log(`\nDone: coordinates saved for ${found} of ${list.length} businesses.`);
        console.log(`Previous values saved to ${file}`);
        console.log(`Undo with: node seed/seed-geocode-businesses.js --rollback "${file}"`);
    } else {
        console.log('\nDry run only (first 8 shown). Nothing was written. Re-run with --apply to geocode and save all.');
    }
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
