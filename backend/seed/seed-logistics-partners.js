/**
 * Seeds real, regional Delhi/NCR logistics companies as Business + LogisticsProfile
 * documents so the /logistics-partners directory has genuine listings to show.
 *
 * Company name, address, contact details, website and service descriptions come from
 * each company's own public website (researched separately) - nothing is invented.
 * Cover/gallery photos are never taken from the companies' own sites (to avoid using
 * their copyrighted photos/logos without a licence); instead each listing gets real,
 * freely-licensed photographs of the matching logistics activity, hotlinked from
 * Wikimedia Commons - same approach already used by seed/seed-listing-images.js.
 *
 *   node seed/seed-logistics-partners.js                  -> dry run, writes only a report
 *   node seed/seed-logistics-partners.js --apply           -> writes to the database (backup first)
 *   node seed/seed-logistics-partners.js --rollback <backup-file.json>
 *
 * Safety: refuses to --apply when NODE_ENV=production unless --allow-production is also passed.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');
const LogisticsProfile = require('../models/LogisticsProfile');
const { commonsSearch } = require('./seed-listing-images');

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const ROLLBACK_IDX = args.indexOf('--rollback');
const ALLOW_PROD = args.includes('--allow-production');
const SEED_TAG = 'logistics-partners-seed';

const listings = require('./logistics-partners-data.json');

async function pickImages(imageQuery, used, want = 3) {
    const queries = Array.isArray(imageQuery) ? imageQuery : [imageQuery];
    const picked = [];
    for (const q of queries) {
        if (picked.length >= want) break;
        const found = await commonsSearch(`${q} filetype:bitmap`, 20);
        for (const c of found) {
            if (picked.length >= want) break;
            if (used.has(c.url)) continue;
            used.add(c.url);
            picked.push(c);
        }
    }
    return picked;
}

async function main() {
    await mongoose.connect(process.env.MONGO_URI);

    if (ROLLBACK_IDX !== -1) {
        const file = args[ROLLBACK_IDX + 1];
        const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
        for (const row of backup.businessIds) {
            await Business.deleteOne({ _id: row });
        }
        for (const row of backup.profileIds) {
            await LogisticsProfile.deleteOne({ _id: row });
        }
        console.log(`Rolled back ${backup.businessIds.length} businesses + ${backup.profileIds.length} logistics profiles from ${file}`);
        await mongoose.disconnect();
        return;
    }

    if (APPLY && process.env.NODE_ENV === 'production' && !ALLOW_PROD) {
        console.error('Refusing to --apply with NODE_ENV=production (add --allow-production if you are sure).');
        process.exit(1);
    }

    console.log(`Connected to database: ${mongoose.connection.name} (${APPLY ? 'APPLY' : 'DRY RUN'})`);
    console.log(`Payload: ${listings.length} logistics-partner listings`);

    const existingCovers = await Business.distinct('coverImage');
    const used = new Set(existingCovers.filter(Boolean));

    const plan = [];
    for (const item of listings) {
        const images = await pickImages(item.imageQuery, used, 3);
        plan.push({
            businessName: item.business.businessName,
            coverImage: images[0] ? images[0].url : null,
            gallery: images.slice(1).map((i) => i.url),
            imageLicenses: images.map((i) => ({ url: i.url, license: i.license, author: i.author, page: i.page }))
        });
    }

    console.log('\nImage assignment:');
    plan.forEach((p) => console.log(`  ${p.businessName}: cover=${p.coverImage ? 'yes' : 'NONE FOUND'}, gallery=${p.gallery.length}`));

    const reportFile = path.join(__dirname, 'logistics-partners-images-report.json');
    fs.writeFileSync(reportFile, JSON.stringify(plan, null, 2));
    console.log(`\nFull image licence/attribution report written to ${reportFile}`);

    if (!APPLY) {
        console.log('\nDry run only. Nothing was written. Re-run with --apply to save these listings.');
        await mongoose.disconnect();
        return;
    }

    const now = new Date();
    const businessIds = [];
    const profileIds = [];

    for (let i = 0; i < listings.length; i++) {
        const item = listings[i];
        const imgs = plan[i];

        const businessDoc = {
            ...item.business,
            keywords: [...(item.business.keywords || []), SEED_TAG],
            businessType: 'Service',
            coverImage: imgs.coverImage || undefined,
            gallery: imgs.gallery,
            approvalStatus: 'approved',
            isActive: true,
            isVerified: false,
            paymentStatus: 'pending',
            isLogisticsPartner: true,
            logisticsProfileStatus: 'submitted',
            createdAt: now
        };

        const business = await Business.findOneAndUpdate(
            { businessName: item.business.businessName, city: item.business.city },
            { $set: businessDoc },
            { upsert: true, new: true, runValidators: true }
        );
        businessIds.push(business._id);

        const profile = await LogisticsProfile.findOneAndUpdate(
            { business: business._id },
            { $set: { ...item.profile, profileStatus: 'submitted', submittedAt: now }, $setOnInsert: { business: business._id } },
            { upsert: true, new: true, runValidators: true }
        );
        profileIds.push(profile._id);

        console.log(`  Seeded: ${business.businessName} (${business._id})`);
    }

    const backupFile = path.join(__dirname, `logistics-partners-backup-${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify({ businessIds, profileIds }, null, 2));
    console.log(`\nDone: ${businessIds.length} businesses + ${profileIds.length} logistics profiles seeded.`);
    console.log(`Undo with: node seed/seed-logistics-partners.js --rollback "${backupFile}"`);

    await mongoose.disconnect();
}

main().catch(async (e) => {
    console.error(e);
    await mongoose.disconnect();
    process.exitCode = 1;
});
