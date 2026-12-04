/**
 * Hides every approved/active listing that has no cover photo from public view, by setting
 * isActive: false - the currently-running server code already filters every public listing
 * endpoint (search, nearby, bot, category-showcase) on isActive: true, so this takes effect
 * immediately with no server restart/deploy needed. It does NOT touch login (isActive is not
 * checked there) and does NOT change approvalStatus, so the owner's dashboard and a direct
 * link to the listing both keep working - it only stops surfacing in public browse/search.
 *
 *   node seed/hide-imageless-listings.js          -> dry run, shows what would change
 *   node seed/hide-imageless-listings.js --apply  -> writes (previous isActive saved to backup json)
 *   node seed/hide-imageless-listings.js --rollback <backup-file.json>
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const ROLLBACK_IDX = args.indexOf('--rollback');

async function main() {
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    const col = mongoose.connection.db.collection('businesses');

    if (ROLLBACK_IDX !== -1) {
        const file = args[ROLLBACK_IDX + 1];
        const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
        let n = 0;
        for (const row of backup) {
            await col.updateOne({ _id: new mongoose.Types.ObjectId(row._id) }, { $set: { isActive: row.isActive } });
            n++;
        }
        console.log(`Rolled back ${n} listings from ${file}`);
        return;
    }

    const targets = await col
        .find({ approvalStatus: 'approved', isActive: true, $or: [{ coverImage: null }, { coverImage: '' }, { coverImage: { $exists: false } }] })
        .project({ businessName: 1, brandName: 1, businessCategory: 1, isActive: 1 })
        .toArray();

    console.log(`${targets.length} approved+active listings with no cover image (${APPLY ? 'APPLY' : 'DRY RUN'})`);
    targets.forEach((b) => console.log(`  ${b.businessCategory} | ${b.businessName || b.brandName}`));

    if (!APPLY) {
        console.log('\nDry run only. Nothing was written. Re-run with --apply.');
        return;
    }

    const backupFile = path.join(__dirname, `hide-imageless-backup-${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify(targets.map((t) => ({ _id: String(t._id), isActive: t.isActive })), null, 2));

    const r = await col.updateMany(
        { _id: { $in: targets.map((t) => t._id) } },
        { $set: { isActive: false } }
    );
    console.log(`\nHidden ${r.modifiedCount} listings (set isActive: false). Previous values saved to ${backupFile}`);
    console.log(`Undo with: node seed/hide-imageless-listings.js --rollback "${backupFile}"`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
