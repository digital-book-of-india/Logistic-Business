/**
 * After scripts/migrate-r2-bucket.js has copied every object into the new R2 bucket, this
 * rewrites any stored URL that points at the OLD bucket's public URL (R2_PUBLIC_URL) to the
 * NEW one (NEW_R2_PUBLIC_URL), across every collection in the database. It does not care which
 * field holds the URL — it walks every document recursively (strings, arrays, nested objects)
 * and replaces the prefix wherever it occurs, then writes back only the documents that changed.
 *
 *   node scripts/migrate-r2-urls-in-db.js            -> DRY RUN: reports what would change, writes nothing
 *   node scripts/migrate-r2-urls-in-db.js --apply    -> applies the replacement
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

const APPLY = process.argv.includes('--apply');
const { MONGO_URI, R2_PUBLIC_URL: OLD_URL, NEW_R2_PUBLIC_URL: NEW_URL } = process.env;

if (!MONGO_URI) { console.error('MONGO_URI not set.'); process.exit(1); }
if (!OLD_URL || !NEW_URL) { console.error('R2_PUBLIC_URL / NEW_R2_PUBLIC_URL not set.'); process.exit(1); }

// Recursively replaces OLD_URL with NEW_URL anywhere inside a value. Returns [newValue, changed].
function replaceDeep(value) {
    if (typeof value === 'string') {
        if (value.includes(OLD_URL)) return [value.split(OLD_URL).join(NEW_URL), true];
        return [value, false];
    }
    if (Array.isArray(value)) {
        let changed = false;
        const out = value.map((v) => {
            const [nv, c] = replaceDeep(v);
            if (c) changed = true;
            return nv;
        });
        return [out, changed];
    }
    if (value && typeof value === 'object' && !(value instanceof Date) && !(value instanceof mongoose.Types.ObjectId)) {
        let changed = false;
        const out = {};
        for (const [k, v] of Object.entries(value)) {
            const [nv, c] = replaceDeep(v);
            out[k] = nv;
            if (c) changed = true;
        }
        return [out, changed];
    }
    return [value, false];
}

(async () => {
    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();

    let totalDocsChanged = 0;
    let totalCollectionsTouched = 0;

    for (const { name } of collections) {
        if (name.startsWith('system.')) continue;
        const coll = db.collection(name);
        const cursor = coll.find({});
        let docsChangedInThisCollection = 0;
        const samples = [];

        while (await cursor.hasNext()) {
            const doc = await cursor.next();
            const [newDoc, changed] = replaceDeep(doc);
            if (!changed) continue;
            docsChangedInThisCollection++;
            if (samples.length < 3) samples.push(doc._id);
            if (APPLY) {
                const { _id, ...rest } = newDoc;
                await coll.updateOne({ _id: doc._id }, { $set: rest });
            }
        }

        if (docsChangedInThisCollection > 0) {
            totalCollectionsTouched++;
            totalDocsChanged += docsChangedInThisCollection;
            console.log(`${name}: ${docsChangedInThisCollection} document(s) ${APPLY ? 'updated' : 'would be updated'} (e.g. _id ${samples.join(', ')})`);
        }
    }

    console.log(`\n${APPLY ? 'Applied' : 'DRY RUN'}: ${totalDocsChanged} document(s) across ${totalCollectionsTouched} collection(s) ${APPLY ? 'updated' : 'would change'}.`);
    if (!APPLY) console.log('Run with --apply to write these changes.');

    await mongoose.disconnect();
})().catch((e) => {
    console.error('Failed:', e.message);
    process.exit(1);
});
