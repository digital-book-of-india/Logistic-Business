/**
 * THE APPLY STEP - actually writes to the database. Reads seed/r2-migration-plan.json (231
 * public listings) and seed/website-images-plan.json (listings recovered via their own
 * website), and:
 *   - a listing with every image successfully on R2: coverImage/gallery updated to the R2 URL
 *   - a listing with no working image: isActive set to false (hidden from public view, same
 *     as the isActive-based hide used earlier for listings with no cover photo at all)
 *   - a website-recovered listing: coverImage set to its R2 URL AND isActive set back to true
 *     (it was hidden for having no image; it now has a real one, so it comes back)
 * Every previous coverImage/gallery/isActive value is backed up first (rollback script below).
 *
 *   node seed/apply-r2-images.js          -> dry run, shows the plan
 *   node seed/apply-r2-images.js --apply  -> writes to the database
 *   node seed/apply-r2-images.js --rollback <backup-file.json>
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
            await col.updateOne({ _id: new mongoose.Types.ObjectId(row._id) }, { $set: { coverImage: row.coverImage, gallery: row.gallery, isActive: row.isActive } });
            n++;
        }
        console.log(`Rolled back ${n} listings from ${file}`);
        return;
    }

    const mainPlan = JSON.parse(fs.readFileSync(path.join(__dirname, 'r2-migration-plan.json'), 'utf8'));
    const websitePlanFile = path.join(__dirname, 'website-images-plan.json');
    const websitePlan = fs.existsSync(websitePlanFile) ? JSON.parse(fs.readFileSync(websitePlanFile, 'utf8')) : [];

    const updates = []; // { _id, name, action, coverImage?, gallery?, isActive? }

    for (const item of mainPlan) {
        if (item.allImagesOk) {
            const coverImage = item.coverImage.old ? (item.coverImage.r2Url || item.coverImage.old) : '';
            const gallery = item.gallery.map((g) => g.r2Url || g.old);
            updates.push({ _id: item._id, name: item.name, action: 'set-r2-images', coverImage, gallery });
        } else {
            updates.push({ _id: item._id, name: item.name, action: 'hide-no-image', isActive: false });
        }
    }

    for (const item of websitePlan) {
        if (item.ok && item.r2Url) {
            updates.push({ _id: item._id, name: item.name, action: 'recover-from-website', coverImage: item.r2Url, isActive: true });
        }
    }

    const byAction = updates.reduce((m, u) => ((m[u.action] = (m[u.action] || 0) + 1), m), {});
    console.log(`${updates.length} listings to update (${APPLY ? 'APPLY' : 'DRY RUN'}):`, byAction);
    if (!APPLY) {
        updates.slice(0, 10).forEach((u) => console.log(' ', u.action, '|', u.name));
        console.log('\nDry run only. Nothing was written. Re-run with --apply.');
        return;
    }

    // Backup every document's current state before touching it.
    const ids = updates.map((u) => new mongoose.Types.ObjectId(u._id));
    const before = await col.find({ _id: { $in: ids } }).project({ coverImage: 1, gallery: 1, isActive: 1 }).toArray();
    const backupFile = path.join(__dirname, `apply-r2-images-backup-${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify(before.map((b) => ({ _id: String(b._id), coverImage: b.coverImage ?? '', gallery: b.gallery ?? [], isActive: b.isActive })), null, 2));

    let n = 0;
    for (const u of updates) {
        const set = {};
        if (u.coverImage !== undefined) set.coverImage = u.coverImage;
        if (u.gallery !== undefined) set.gallery = u.gallery;
        if (u.isActive !== undefined) set.isActive = u.isActive;
        const r = await col.updateOne({ _id: new mongoose.Types.ObjectId(u._id) }, { $set: set });
        n += r.matchedCount;
    }
    console.log(`\nUpdated ${n} listings. Previous values saved to ${backupFile}`);
    console.log(`Undo with: node seed/apply-r2-images.js --rollback "${backupFile}"`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
