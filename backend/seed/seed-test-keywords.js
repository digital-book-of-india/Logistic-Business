/**
 * Replaces the internal "delhi-showcase-seed" tag with proper search keywords for each business
 * (up to 20 per business). Every business gets its category's full keyword set (so a keyword
 * search finds the whole category) plus keywords specific to itself: name, city, locality, pincode.
 *
 * Only businesses whose keywords are empty or contain just a seed tag are changed; keywords
 * written by an owner are never touched.
 *
 *   node seed/seed-test-keywords.js              -> dry run (prints samples, writes nothing)
 *   node seed/seed-test-keywords.js --apply      -> writes the keywords (saves a backup file first)
 *   node seed/seed-test-keywords.js --regenerate --apply   -> also rewrites keywords this script wrote earlier
 *   node seed/seed-test-keywords.js --rollback <backup-file.json>   -> restores the old keywords
 *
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
// --regenerate: also rewrite keywords this script generated earlier (e.g. to add the full category set)
const REGENERATE = args.includes('--regenerate');

// category (lower case "includes") -> keyword pool
const RULES = [
    ['restaurant', ['pure veg', 'north indian', 'south indian', 'chinese', 'biryani', 'fine dining', 'family restaurant', 'fast food', 'buffet', 'takeaway', 'home delivery', 'rooftop', 'tandoori', 'continental', 'party hall']],
    ['nightlife', ['pubs', 'bars', 'lounge', 'clubs', 'live music', 'dj night', 'rooftop bar', 'karaoke', 'happy hours', 'hookah', 'party venue', 'late night']],
    ['hotels & travel', ['hotels', 'resorts', 'guest house', 'travel agency', 'tour packages', 'taxi service', 'car rental', 'visa services', 'flight tickets', 'honeymoon packages', 'budget stay', 'airport transfer']],
    ['hotel', ['5 star', '4 star', 'budget hotel', 'boutique hotel', 'luxury stay', 'banquet hall', 'business hotel', 'family rooms', 'airport hotel', 'spa', 'swimming pool', 'free parking', 'wedding venue', 'conference hall']],
    ['religious', ['temple', 'mandir', 'gurudwara', 'masjid', 'church', 'ashram', 'pandit', 'pooja services', 'kirtan', 'dharamshala', 'langar', 'prasad']],
    ['home & garden', ['interior design', 'modular kitchen', 'furniture', 'carpenter', 'plumber', 'electrician', 'painting', 'gardening', 'pest control', 'home appliances', 'curtains', 'waterproofing']],
    ['auto service', ['car repair', 'bike repair', 'car wash', 'denting painting', 'tyres', 'battery', 'car ac', 'service centre', 'spare parts', 'towing', 'accessories', 'car insurance']],
    ['health', ['hospital', 'clinic', 'dentist', 'skin care', 'salon', 'spa', 'gym', 'yoga', 'ayurveda', 'pharmacy', 'pathology lab', 'physiotherapy']],
    ['education', ['schools', 'coaching', 'colleges', 'tuition', 'computer classes', 'spoken english', 'iit jee', 'neet', 'upsc', 'play school', 'music classes', 'study abroad']],
    ['professional', ['chartered accountant', 'lawyer', 'gst filing', 'tax consultant', 'architect', 'company registration', 'digital marketing', 'web development', 'it services', 'hr consultant', 'notary', 'business consultant']],
    ['software', ['web development', 'app development', 'erp', 'crm', 'cloud', 'ai services', 'cyber security', 'seo', 'ui ux', 'saas', 'it support', 'data analytics']],
    ['event', ['wedding planner', 'caterers', 'decorators', 'dj', 'photographers', 'banquet hall', 'tent house', 'mehendi artist', 'makeup artist', 'birthday party', 'corporate events', 'florist']],
    ['financial', ['bank', 'loans', 'insurance', 'mutual funds', 'home loan', 'credit card', 'tax filing', 'chit fund', 'forex', 'stock broker', 'gold loan', 'accountant']],
    ['arts', ['cinema', 'theatre', 'art gallery', 'museum', 'dance classes', 'music classes', 'live shows', 'comedy', 'amusement park', 'gaming zone', 'photography', 'handicrafts']],
    ['local services', ['plumber', 'electrician', 'laundry', 'dry cleaning', 'tailor', 'courier', 'packers and movers', 'pest control', 'ac repair', 'mobile repair', 'locksmith', 'cleaning services']],
    ['public services', ['police station', 'post office', 'municipal office', 'passport office', 'court', 'fire station', 'electricity office', 'water supply', 'aadhaar centre', 'tehsil', 'government school', 'railway']],
    ['real estate', ['property dealer', 'flats', 'plots', 'commercial space', 'rent', 'pg', 'builder', 'home loan', 'interior', 'society', 'villa', 'office space']],
    ['shopping', ['clothing', 'footwear', 'electronics', 'jewellery', 'supermarket', 'grocery', 'gift shop', 'books', 'furniture', 'mobile store', 'sports goods', 'toys']],
    ['travel & active', ['gym', 'yoga', 'trekking', 'adventure sports', 'swimming', 'cricket academy', 'tour operator', 'camping', 'cycling', 'zumba', 'fitness trainer', 'sports club']],
    ['reservation', ['train tickets', 'bus tickets', 'flight tickets', 'hotel booking', 'table booking', 'cab booking', 'movie tickets', 'event tickets', 'doctor appointment', 'spa booking', 'tour booking', 'salon appointment']],
    ['pets', ['pet shop', 'vet clinic', 'dog training', 'pet grooming', 'pet boarding', 'pet food', 'aquarium', 'dog breeders', 'cat food', 'pet accessories', 'bird shop', 'pet adoption']],
    ['mass media', ['news channel', 'newspaper', 'radio', 'advertising agency', 'printing press', 'flex printing', 'video production', 'digital media', 'magazine', 'outdoor advertising', 'pr agency', 'content writing']],
    ['more activities', ['gaming zone', 'escape room', 'bowling', 'kids play area', 'workshops', 'hobby classes', 'pottery', 'painting class', 'dance', 'music', 'craft', 'community events']],
];

const clean = (v) => String(v || '').trim();
const hashOf = (id) => String(id).split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const isSeedOnly = (kws) => !Array.isArray(kws) || kws.every((k) => !clean(k) || /seed/i.test(k));

// Keywords written by an earlier run of this script contain "best <category> <city>"
const isScriptGenerated = (b) => {
    if (!Array.isArray(b.keywords)) return false;
    const marker = `best ${clean(b.businessCategory).toLowerCase()} ${clean(b.city).toLowerCase()}`;
    return b.keywords.some((k) => clean(k).toLowerCase() === marker);
};

const poolFor = (category) => {
    const c = category.toLowerCase();
    const hit = RULES.find(([m]) => c.includes(m));
    return hit ? hit[1] : [];
};

const buildKeywords = (b) => {
    const category = clean(b.businessCategory);
    const name = clean(b.brandName) || clean(b.businessName);
    const city = clean(b.city);
    const place = clean(b.landmark) || clean(b.area) || clean(b.locality);
    const pool = poolFor(category);

    // EVERY business in a category gets the category's full keyword set, so searching any of
    // those keywords (e.g. "biryani") finds all businesses of that category. The extras below
    // are specific to each business.
    const pick = pool.length ? pool[(hashOf(b._id) + 3) % pool.length] : '';
    const list = [
        ...pool,
        category && city ? `${category.toLowerCase()} in ${city.toLowerCase()}` : '',
        category ? category.toLowerCase() : '',
        name ? name.toLowerCase() : '',
        place ? place.toLowerCase() : '',
        place && category ? `${category.toLowerCase()} near ${place.toLowerCase()}` : '',
        city ? `best ${category ? category.toLowerCase() : 'business'} ${city.toLowerCase()}` : '',
        clean(b.pincode) ? clean(b.pincode) : '',
        pick ? `${pick} near me` : '',
    ].filter(Boolean);

    return Array.from(new Set(list)).slice(0, 20);
};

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
                row.keywords === undefined || row.keywords === null ? { $unset: { keywords: '' } } : { $set: { keywords: row.keywords } }
            );
        }
        console.log('Rollback done.');
        await mongoose.disconnect();
        return;
    }

    if (APPLY && process.env.NODE_ENV === 'production' && !ALLOW_PROD) {
        console.error('NODE_ENV=production: refusing to write. Use --allow-production if you really mean it.');
        process.exit(1);
    }

    await mongoose.connect(uri);
    console.log(`Connected to database: ${mongoose.connection.name} (${APPLY ? 'APPLY' : 'DRY RUN'})`);

    const businesses = await Business.find({})
        .select('_id businessName brandName businessCategory city landmark area locality pincode keywords')
        .lean();

    const targets = businesses.filter((b) => isSeedOnly(b.keywords) || (REGENERATE && isScriptGenerated(b)));
    console.log(`${businesses.length} businesses, ${targets.length} need keywords (owner-written keywords stay untouched).`);

    const backup = [];
    targets.forEach((b, i) => {
        const kws = buildKeywords(b);
        backup.push({ _id: String(b._id), keywords: b.keywords });
        if (i < 3) console.log(`\n${b.businessName} [${b.businessCategory}]\n  -> ${kws.join(', ')}`);
    });

    if (APPLY) {
        for (const b of targets) {
            await Business.collection.updateOne({ _id: b._id }, { $set: { keywords: buildKeywords(b) } });
        }
        const file = path.join(__dirname, `keywords-backup-${Date.now()}.json`);
        fs.writeFileSync(file, JSON.stringify(backup));
        console.log(`\nDone. Previous values saved to ${file}`);
        console.log(`Undo with: node seed/seed-test-keywords.js --rollback "${file}"`);
    } else {
        console.log('\nDry run only. Nothing was written. Re-run with --apply to write.');
    }
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
