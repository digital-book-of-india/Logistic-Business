/**
 * Saves the photos chosen in seed/listing-images-report.json as coverImage, only for listings that still have none.
 * Nothing is deleted and no other field is touched. Previous values are written to a backup file first
 * (same format as seed-listing-images.js, so it can be undone with: node seed/seed-listing-images.js --rollback <file>).
 *
 *   node seed/apply-listing-images-report.js            -> shows what it would do
 *   node seed/apply-listing-images-report.js --apply    -> writes
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const APPLY = process.argv.includes('--apply');

async function main() {
    const plan = JSON.parse(fs.readFileSync(path.join(__dirname, 'listing-images-report.json'), 'utf8')).filter((a) => a.url);
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    const col = mongoose.connection.db.collection('businesses');
    const empty = { $or: [{ coverImage: null }, { coverImage: '' }, { coverImage: { $exists: false } }] };

    const ids = plan.map((a) => new mongoose.Types.ObjectId(a._id));
    const current = await col.find({ _id: { $in: ids }, ...empty }, { projection: { coverImage: 1 } }).toArray();
    const stillEmpty = new Set(current.map((d) => String(d._id)));
    const todo = plan.filter((a) => stillEmpty.has(a._id));
    console.log(`${plan.length} photos planned, ${todo.length} listings still have no cover (${APPLY ? 'APPLY' : 'DRY RUN'}).`);
    if (!APPLY) return;

    const backupFile = path.join(__dirname, `listing-images-backup-${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify(current.map((d) => ({ _id: String(d._id), coverImage: d.coverImage ?? null })), null, 2));

    let saved = 0;
    for (const a of todo) {
        const r = await col.updateOne({ _id: new mongoose.Types.ObjectId(a._id), ...empty }, { $set: { coverImage: a.url } });
        saved += r.modifiedCount;
    }
    console.log(`Saved a cover image for ${saved} listings.`);
    console.log(`Backup of the previous values: ${backupFile}`);
    console.log(`Undo with: node seed/seed-listing-images.js --rollback "${backupFile}"`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
