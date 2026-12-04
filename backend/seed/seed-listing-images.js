/**
 * Gives every listing that has no cover image its own photo, found on Wikimedia Commons / Wikipedia
 * (free-licence images, hotlinked from upload.wikimedia.org - nothing is downloaded or stored in the repo).
 *
 *  1) a photo of that exact place: Commons file search on the business name (accepted only when the
 *     distinctive words of the name appear in the file title), then the Wikipedia article's lead image
 *  2) otherwise a photo of the same kind of business (restaurant, hotel, temple, salon, ...)
 *
 * One photo is never used for two listings. Listings that already have a coverImage are never touched.
 * Licence + author of every chosen photo is written to seed/listing-images-report.json (needed for
 * attribution under CC BY / CC BY-SA).
 *
 *   node seed/seed-listing-images.js                  -> dry run: writes only the report, nothing in the database
 *   node seed/seed-listing-images.js --apply          -> saves coverImage for those listings (backup first)
 *   node seed/seed-listing-images.js --rollback <backup-file.json>
 *
 * Safety: refuses to --apply when NODE_ENV=production unless --allow-production is also passed.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const ROLLBACK_IDX = args.indexOf('--rollback');
const ALLOW_PROD = args.includes('--allow-production');
const UA = 'DigitalBookOfIndia-ListingImages/1.0 (digitalbookofindia@gmail.com)';
const THUMB_WIDTH = 800;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Wikimedia helpers ─────────────────────────────────────────────────────────
async function api(host, params) {
    const url = `https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', origin: '*', ...params });
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const res = await fetch(url, { headers: { 'User-Agent': UA } });
            if (res.ok) return await res.json();
        } catch (e) { /* retry */ }
        await sleep(600 * (attempt + 1));
    }
    return null;
}

const BAD_TITLE = /logo|icon|map of|\bmap\b|flag|diagram|signature|screenshot|poster|coat of arms|blank|seal of|banner|chart|plan of|\.svg|\.gif|\.tif|\.pdf|\.djvu|\.webm|\.ogv|\.ogg|\b(minister|secretary|portrait|man|woman|boy|girl|people|crowd|protest|rally|election|president|prime|actor|actress|inaugurat\w*|ceremony|meeting|visit|speech|laugh\w*|shares)\b/i;

function stripHtml(s) {
    return String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function toCandidate(page) {
    const ii = page.imageinfo && page.imageinfo[0];
    if (!ii || !ii.thumburl) return null;
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime || '')) return null;
    if ((ii.width || 0) < 700 || (ii.height || 0) < 400) return null;
    if (BAD_TITLE.test(page.title || '')) return null;
    const meta = ii.extmetadata || {};
    const license = stripHtml(meta.LicenseShortName && meta.LicenseShortName.value);
    if (!license || /non-free|fair use|all rights reserved/i.test(license)) return null;
    const dateText = stripHtml((meta.DateTimeOriginal && meta.DateTimeOriginal.value) || (meta.DateTime && meta.DateTime.value) || '');
    const year = parseInt((dateText.match(/(19|20)dd/) || [])[0], 10);
    if (year && year < 2008) return null;
    if (/(19dd|18dd|vintage|historic(al)?|old|archive|1950s|1960s|1970s|1980s)/i.test(page.title || '')) return null;
    return {
        url: ii.thumburl,
        title: (page.title || '').replace(/^File:/, ''),
        license,
        author: stripHtml(meta.Artist && meta.Artist.value).slice(0, 120),
        page: ii.descriptionurl,
        width: ii.width,
    };
}

async function commonsSearch(query, limit = 20, offset = 0) {
    const data = await api('commons.wikimedia.org', {
        action: 'query',
        generator: 'search',
        gsrsearch: query,
        gsrnamespace: '6',
        gsrlimit: String(limit),
        gsroffset: String(offset),
        prop: 'imageinfo',
        iiprop: 'url|size|mime|extmetadata',
        iiurlwidth: String(THUMB_WIDTH),
    });
    const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
    pages.sort((a, b) => (a.index || 0) - (b.index || 0));
    return pages.map(toCandidate).filter(Boolean);
}

async function wikipediaLeadImage(name) {
    const data = await api('en.wikipedia.org', {
        action: 'query',
        generator: 'search',
        gsrsearch: name,
        gsrlimit: '3',
        prop: 'pageimages|info',
        piprop: 'thumbnail|name',
        pithumbsize: String(THUMB_WIDTH),
        inprop: 'url',
    });
    const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
    pages.sort((a, b) => (a.index || 0) - (b.index || 0));
    for (const p of pages) {
        if (!p.thumbnail || !p.pageimage) continue;
        if (BAD_TITLE.test(p.pageimage)) continue;
        if (!/\.(jpe?g|png|webp)$/i.test(p.pageimage)) continue;
        return { page: p, file: p.pageimage, thumb: p.thumbnail.source };
    }
    return null;
}

// ── name matching ─────────────────────────────────────────────────────────────
const GENERIC = new Set(['the', 'of', 'and', 'for', 'new', 'delhi', 'hotel', 'hotels', 'restaurant', 'pvt', 'ltd', 'limited', 'private',
    'store', 'shop', 'centre', 'center', 'clinic', 'services', 'service', 'india', 'co', 'company', 'office', 'branch', 'by', 'in', 'at',
    'tours', 'travels', 'travel', 'salon', 'hospital', 'school', 'academy', 'institute', 'mall', 'market', 'group', 'associates']);

function words(s) {
    return String(s || '')
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter(Boolean);
}

function cleanName(raw) {
    return String(raw || '')
        .replace(/\(.*?\)/g, ' ')
        .split(/\s[-–—]\s/)[0]
        .replace(/\s+/g, ' ')
        .trim();
}

function distinctive(name) {
    const w = words(cleanName(name)).filter((x) => !GENERIC.has(x) && x.length > 2);
    return [...new Set(w)].slice(0, 3);
}

// a name match must also carry a word that says what kind of place it is
const CUE = [
    [/hotel/i, /\b(hotel|resort|inn|lobby|suites|palace)\b/i],
    [/restaurant|food|cafe/i, /\b(restaurant|cafe|kitchen|dining|food|biryani|dhaba|bistro)\b/i],
    [/nightlife/i, /\b(bar|pub|club|lounge|social|cafe|nightlife)\b/i],
    [/religious/i, /\b(temple|mandir|church|cathedral|gurudwara|gurdwara|masjid|mosque|shrine)\b/i],
    [/shopping/i, /\b(market|mall|bazaar|bazar|shopping|plaza|complex)\b/i],
    [/arts|entertainment/i, /\b(gallery|museum|auditorium|theatre|theater|hall|smriti)\b/i],
    [/government|public/i, /\b(post office|gpo|hospital|passport|rto|bhawan|bhavan)\b/i],
    [/real estate/i, /\b(dlf|building|tower|centre|center|apartments|towers)\b/i],
];
// the photo must be of a place in Delhi NCR (many names exist elsewhere: "Pearl Hotel" in Kobe, ...)
const LOCAL = /\b(delhi|gurgaon|gurugram|noida|ghaziabad|faridabad|dwarka|connaught|karol bagh|vasant kunj|saket|janakpuri|rajouri|lodhi|chanakyapuri|aerocity|paharganj|hauz khas|nehru place|sarojini|janpath|tagore garden|mehrauli|okhla|rohini|pitampura|shalimar bagh|paschim vihar)\b/i;
// photos of an event / of people are not photos of the business
const EVENT = /\b(delivering|witnessing|briefing|participates?|celebrations?|won|medal|lecture|mou|organised|organized|awareness|walk|illuminated|commonwealth|games|dancers?|mocktail|statue|missile|parade|republic day|signed)\b/i;
function cueFor(category) {
    for (const [re, cue] of CUE) if (re.test(category || '')) return cue;
    return null;
}

function titleMatches(title, name, category) {
    const need = distinctive(name);
    if (!need.length) return false;
    const have = new Set(words(title));
    if (!need.every((w) => have.has(w))) return false;
    if (EVENT.test(title) || !LOCAL.test(title)) return false;
    // one distinctive word ("Lalit", "Samrat") is far too weak alone: the title must also name the kind of place
    const cue = cueFor(category);
    if (cue && !cue.test(title)) return false;
    if (!cue && need.length < 2) return false;
    return true;
}

// ── category fallback ─────────────────────────────────────────────────────────
const CATEGORY_TERMS = [
    [/restaurant|food|cafe/i, ['restaurant interior India', 'Indian cuisine thali restaurant', 'restaurant dining table']],
    [/nightlife/i, ['bar pub interior', 'cocktail bar counter', 'nightclub lounge India']],
    [/hotels? & travel/i, ['hotel lobby', 'hotel room interior', 'budget hotel India']],
    [/hotel/i, ['luxury hotel room', 'hotel lobby India', 'hotel exterior New Delhi', 'hotel swimming pool']],
    [/religious/i, ['temple India', 'church India', 'gurudwara India', 'mandir Delhi']],
    [/home & garden/i, ['hardware store', 'plant nursery India', 'garden nursery plants', 'paint shop']],
    [/auto/i, ['car service centre', 'car showroom India', 'automobile workshop', 'car garage mechanic']],
    [/health|beauty/i, ['beauty salon interior', 'hair salon', 'spa treatment', 'dermatology clinic']],
    [/travel|active/i, ['travel agency office', 'tourist India sightseeing', 'tour bus India', 'passport tickets travel']],
    [/reservations/i, ['airport check-in counter', 'airline ticket counter', 'tourism India travel desk']],
    [/activities/i, ['escape room', 'laser tag arena', 'amusement park India', 'bowling alley']],
    [/education/i, ['classroom India students', 'coaching institute India students', 'computer lab India', 'driving school car']],
    [/professional/i, ['chartered accountant office', 'law office desk', 'architect office drawings', 'business meeting office']],
    [/event/i, ['wedding decoration India', 'event stage setup', 'banquet hall', 'wedding mandap']],
    [/financial/i, ['insurance office', 'bank branch India', 'financial advisor desk']],
    [/arts|entertainment/i, ['art gallery interior', 'museum Delhi gallery', 'auditorium stage', 'theatre hall']],
    [/local services/i, ['tailor shop sewing', 'locksmith key making', 'packers and movers truck', 'air conditioner service technician']],
    [/media/i, ['newsroom', 'magazine press office', 'public relations agency office']],
    [/pet/i, ['veterinary clinic dog', 'pet grooming dog', 'pet shop India', 'cat clinic']],
    [/government|public/i, ['post office India', 'government office Delhi', 'passport office India', 'hospital building Delhi']],
    [/real estate/i, ['apartment building Delhi', 'housing complex India', 'office tower Gurgaon', 'real estate construction India']],
    [/shopping/i, ['shopping mall India', 'Delhi market street', 'bazaar India shops', 'retail store India']],
    [/software|tech/i, ['software company office', 'IT office India', 'programmers computers office']],
];
const TOPIC_STOP = new Set(['india', 'indian', 'delhi', 'interior', 'street', 'small', 'business', 'city', 'shops', 'building', 'exterior', 'room', 'table', 'class']);
const DEFAULT_TERMS = ['Delhi street shops', 'India small business shop', 'Delhi city building'];

function termsFor(category, name) {
    if (/religious/i.test(category || '')) {
        if (/church|cathedral/i.test(name || '')) return ['church Delhi', 'cathedral India church', 'church interior India'];
        if (/gurudwara|gurdwara/i.test(name || '')) return ['gurudwara India', 'gurdwara Delhi'];
        if (/masjid|mosque/i.test(name || '')) return ['mosque Delhi', 'masjid India'];
        return ['Hindu temple India', 'mandir Delhi', 'temple Delhi'];
    }
    for (const [re, terms] of CATEGORY_TERMS) if (re.test(category || '')) return terms;
    return DEFAULT_TERMS;
}

// ── Delhi photo categories on Commons ─────────────────────────────────────────
async function commonsCategoryMembers(cat, type, limit) {
    const out = [];
    let cont = null;
    for (let page = 0; page < 6; page++) {
        const params = {
            action: 'query',
            generator: 'categorymembers',
            gcmtitle: 'Category:' + cat,
            gcmtype: type,
            gcmlimit: String(limit),
            prop: 'imageinfo',
            iiprop: 'url|size|mime|extmetadata',
            iiurlwidth: String(THUMB_WIDTH),
        };
        if (type === 'subcat') delete params.prop, delete params.iiprop, delete params.iiurlwidth;
        if (cont) params.gcmcontinue = cont;
        const data = await api('commons.wikimedia.org', params);
        await sleep(150);
        if (!data) break;
        out.push(...(data.query && data.query.pages ? Object.values(data.query.pages) : []));
        cont = data.continue && data.continue.gcmcontinue;
        if (!cont) break;
    }
    return out;
}

const categoryCache = new Map();
async function commonsCategoryFiles(cat) {
    if (categoryCache.has(cat)) return categoryCache.get(cat);
    let pages = await commonsCategoryMembers(cat, 'file', 50);
    const subs = (await commonsCategoryMembers(cat, 'subcat', 30)).slice(0, 14);
    for (const sub of subs) {
        pages = pages.concat(await commonsCategoryMembers(String(sub.title).replace(/^Category:/, ''), 'file', 30));
    }
    pages.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    const files = pages.map(toCandidate).filter((c) => c && c.width >= 1000 && LOCAL_OR_INDIA.test(c.title + ' ' + cat));
    categoryCache.set(cat, files);
    return files;
}
const LOCAL_OR_INDIA = /./; // the category itself already says Delhi / India

function sourcesFor(category, name) {
    const c = category || '';
    const n = name || '';
    if (/restaurant|food|cafe/i.test(c)) return ['Restaurants in Delhi', 'Restaurants in New Delhi', 'Street food in Delhi', 'Cafés in Delhi'];
    if (/hotel/i.test(c)) return ['Hotels in Delhi'];
    if (/religious/i.test(c)) {
        if (/church|cathedral/i.test(n)) return ['Churches in Delhi'];
        if (/masjid|mosque/i.test(n)) return ['Mosques in Delhi'];
        return ['Hindu temples in Delhi'];
    }
    if (/shopping/i.test(c)) return ['Shopping malls in Delhi', 'Markets in Delhi', 'Shops in Delhi'];
    if (/real estate/i.test(c)) return ['Office buildings in Delhi'];
    // Education, nightlife, government, arts, pets and home & garden are left out: their Commons categories are
    // mostly photos of people / events / other cities, which would be a wrong picture for the listing.
    if (/event/i.test(c)) return ['Wedding venues in India', 'Weddings in India'];
    return null;
}

// ── the business's own website ───────────────────────────────────────────────
const NOT_A_PHOTO = /logo|icon|favicon|sprite|placeholder|default|avatar|brand|banner-ad|.svg|.gif|1x1|blank/i;

async function ogImage(website) {
    let base;
    try {
        base = new URL(/^https?:/i.test(website) ? website : 'https://' + website);
    } catch (e) {
        return null;
    }
    try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 9000);
        const res = await fetch(base.href, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DigitalBookOfIndiaBot/1.0)' }, signal: ctl.signal, redirect: 'follow' });
        clearTimeout(timer);
        if (!res.ok) return null;
        const html = (await res.text()).slice(0, 400000);
        const m = html.match(/<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]*content=["']([^"']+)["']/i)
            || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i);
        if (!m) return null;
        const url = new URL(m[1].replace(/&amp;/g, '&'), res.url).href;
        if (!/^https:/i.test(url) || NOT_A_PHOTO.test(url)) return null;
        const head = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DigitalBookOfIndiaBot/1.0)', Range: 'bytes=0-0' }, redirect: 'follow' });
        const type = head.headers.get('content-type') || '';
        if (!/^image/(jpeg|png|webp)/i.test(type)) return null;
        const total = parseInt(((head.headers.get('content-range') || '').split('/')[1]) || head.headers.get('content-length') || '0', 10);
        if (total && total < 25000) return null; // too small to be a real photo (logo / icon)
        return { url, title: url.split('/').pop().split('?')[0], license: 'business website (own social-share image)', author: base.hostname, page: base.href };
    } catch (e) {
        return null;
    }
}

// ── main ──────────────────────────────────────────────────────────────────────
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

    if (APPLY && process.env.NODE_ENV === 'production' && !ALLOW_PROD) {
        console.error('Refusing to --apply with NODE_ENV=production (add --allow-production if you are sure).');
        process.exit(1);
    }

    console.log(`Connected to database: ${mongoose.connection.name} (${APPLY ? 'APPLY' : 'DRY RUN'})`);

    const all = await col
        .find({}, { projection: { businessName: 1, brandName: 1, businessCategory: 1, city: 1, coverImage: 1, website: 1 } })
        .toArray();
    const used = new Set(all.map((b) => b.coverImage).filter(Boolean));
    // the company's own / test listings are not businesses to illustrate
    const targets = all.filter((b) => !b.coverImage && !/techentia|digital book of india/i.test(b.businessName || ''));
    console.log(`${all.length} listings, ${targets.length} without a cover image.`);

    const assignments = [];
    const pools = new Map(); // category -> [candidates]
    const poolCursor = new Map(); // search term -> next offset

    // Photos of real places in Delhi from Commons categories ("Hotels in Delhi", "Markets in Delhi", ...).
    // Only kinds of business that have such a category get a photo; the rest are left empty on purpose
    // (a random photo of the wrong thing is worse than no photo).
    async function takeFromCategory(category, name) {
        const sources = sourcesFor(category, name);
        if (!sources) return null;
        const key = sources.join('|');
        if (!pools.has(key)) {
            const all = [];
            for (const cat of sources) all.push(...(await commonsCategoryFiles(cat)));
            const seen = new Set();
            pools.set(key, all.filter((c) => (seen.has(c.url) ? false : (seen.add(c.url), true))));
        }
        const pool = pools.get(key);
        while (pool.length) {
            const c = pool.shift();
            if (!used.has(c.url)) return c;
        }
        return null;
    }

    let idx = 0;
    for (const b of targets) {
        idx++;
        const name = b.brandName || b.businessName || '';
        const clean = cleanName(name);
        let pick = null;
        let how = '';

        // 1) the place itself
        if (clean && distinctive(name).length) {
            const found = await commonsSearch(`${clean} Delhi filetype:bitmap`, 12);
            await sleep(150);
            pick = found.find((c) => titleMatches(c.title, name, b.businessCategory) && !used.has(c.url)) || null;
            if (pick) how = 'commons-name';
        }
        if (!pick && clean && distinctive(name).length) {
            const lead = await wikipediaLeadImage(`${clean} Delhi`);
            await sleep(150);
            if (lead && titleMatches(`${lead.page.title} ${lead.file}`, name, b.businessCategory) && !used.has(lead.thumb)) {
                pick = { url: lead.thumb, title: lead.file, license: 'see Wikipedia/Commons file page', author: '', page: lead.page.fullurl };
                how = 'wikipedia-lead';
            }
        }

        // 1b) the business's own website: its social-share photo (og:image)
        if (!pick && b.website) {
            const og = await ogImage(b.website);
            if (og && !used.has(og.url)) {
                pick = og;
                how = 'website-og';
            }
        }

        // 2) same kind of business
        if (!pick) {
            pick = await takeFromCategory(b.businessCategory, name);
            if (pick) how = 'category';
        }

        if (pick) {
            used.add(pick.url);
            assignments.push({ _id: String(b._id), name, category: b.businessCategory, how, ...pick });
        } else {
            assignments.push({ _id: String(b._id), name, category: b.businessCategory, how: 'none' });
        }
        if (idx % 20 === 0) console.log(`  ... ${idx}/${targets.length}`);
    }

    const byHow = assignments.reduce((m, a) => ((m[a.how] = (m[a.how] || 0) + 1), m), {});
    console.log('Result:', byHow);
    const reportFile = path.join(__dirname, 'listing-images-report.json');
    fs.writeFileSync(reportFile, JSON.stringify(assignments, null, 2));
    console.log(`Report (with licence + author per photo): ${reportFile}`);
    assignments.slice(0, 12).forEach((a) => console.log(`  [${a.how}] ${a.name} -> ${a.title || '-'}`));

    if (!APPLY) {
        console.log('\nDry run only. Nothing was written. Re-run with --apply to save these covers.');
        return;
    }

    const backupFile = path.join(__dirname, `listing-images-backup-${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify(targets.map((t) => ({ _id: String(t._id), coverImage: t.coverImage ?? null })), null, 2));
    let saved = 0;
    for (const a of assignments) {
        if (!a.url) continue;
        // only if still empty: never overwrite a cover that was set in the meantime
        const r = await col.updateOne(
            { _id: new mongoose.Types.ObjectId(a._id), $or: [{ coverImage: null }, { coverImage: '' }, { coverImage: { $exists: false } }] },
            { $set: { coverImage: a.url } }
        );
        saved += r.modifiedCount;
    }
    console.log(`\nDone: cover image saved for ${saved} of ${targets.length} listings.`);
    console.log(`Previous values saved to ${backupFile}`);
    console.log(`Undo with: node seed/seed-listing-images.js --rollback "${backupFile}"`);
}

module.exports = { commonsSearch, wikipediaLeadImage, titleMatches, commonsCategoryFiles, sourcesFor, cleanName, distinctive };

if (require.main === module) {
    main()
        .catch((e) => {
            console.error(e);
            process.exitCode = 1;
        })
        .finally(() => mongoose.disconnect());
}
