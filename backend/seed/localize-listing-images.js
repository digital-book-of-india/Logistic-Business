/**
 * Step 1 of self-hosting listing images (so the site stops depending on Wikimedia and other
 * third-party hosts): downloads every external coverImage/gallery image of the 231 public
 * listings (approved + active) into backend/uploads/, and writes a plan of what the new local
 * path would be for each. THIS SCRIPT NEVER WRITES TO THE DATABASE - it only downloads files
 * and writes a JSON plan (seed/localize-images-plan.json) for a separate apply step to use
 * later. Safe to run against the shared production database: read-only.
 *
 * A listing whose image could not be downloaded (dead host, blocked, 404, not actually an
 * image) is recorded with ok:false in the plan - the apply step (run later, on purpose, not
 * today) is expected to hide those from public view rather than leave a broken image.
 *
 * Images already used by more than one listing (e.g. a bank's logo on 6 branches) are
 * downloaded once and shared - same URL -> same local file.
 *
 *   node seed/localize-listing-images.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const EXT_FROM_CONTENT_TYPE = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
};

function extFromUrl(url) {
    try {
        const p = new URL(url).pathname;
        const m = p.match(/\.(jpe?g|png|webp|gif)$/i);
        return m ? `.${m[1].toLowerCase().replace('jpeg', 'jpg')}` : null;
    } catch (e) {
        return null;
    }
}

async function downloadOne(url) {
    const isWikimedia = /wikimedia\.org/i.test(url);
    try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 20000);
        const res = await fetch(url, {
            headers: { 'User-Agent': UA, Accept: 'image/*,*/*;q=0.8' },
            redirect: 'follow',
            signal: ctl.signal,
        });
        clearTimeout(timer);
        if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` };
        const ct = (res.headers.get('content-type') || '').split(';')[0].trim();
        if (!/^image\//i.test(ct) || ct === 'image/svg+xml') return { ok: false, reason: `not an image (${ct || 'no content-type'})` };
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 500) return { ok: false, reason: 'too small to be a real photo' };

        const ext = EXT_FROM_CONTENT_TYPE[ct] || extFromUrl(url) || '.jpg';
        const hash = crypto.createHash('md5').update(url).digest('hex').slice(0, 16);
        const filename = `listing-${hash}${ext}`;
        fs.writeFileSync(path.join(UPLOAD_DIR, filename), buf);
        return { ok: true, localPath: `uploads/${filename}`, bytes: buf.length, contentType: ct };
    } catch (e) {
        return { ok: false, reason: String(e.message || e).slice(0, 100) };
    } finally {
        // Wikimedia rate-limits aggressively; everything else can go faster.
        await sleep(isWikimedia ? 1500 : 300);
    }
}

async function main() {
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    const Business = require('../models/Business');

    const businesses = await Business.find({ approvalStatus: 'approved', isActive: true })
        .select('businessName brandName businessCategory coverImage gallery')
        .lean();
    console.log(`${businesses.length} public listings to process.`);

    // Collect every distinct external (http) URL that needs downloading.
    const urlSet = new Set();
    for (const b of businesses) {
        if (/^https?:\/\//i.test(b.coverImage || '')) urlSet.add(b.coverImage);
        for (const g of b.gallery || []) {
            if (/^https?:\/\//i.test(g)) urlSet.add(g);
        }
    }
    const urls = Array.from(urlSet);
    console.log(`${urls.length} distinct external image URLs to download.`);

    const urlResult = new Map(); // url -> { ok, localPath | reason }
    let done = 0;
    for (const url of urls) {
        const r = await downloadOne(url);
        urlResult.set(url, r);
        done++;
        process.stderr.write(r.ok ? '.' : 'X');
        if (done % 50 === 0) console.log(`  ... ${done}/${urls.length}`);
    }
    console.log(`\nDownloaded: ${[...urlResult.values()].filter((r) => r.ok).length} ok, ${[...urlResult.values()].filter((r) => !r.ok).length} failed.`);

    // Build the per-listing plan (no DB writes - just the report).
    const plan = businesses.map((b) => {
        const coverIsExternal = /^https?:\/\//i.test(b.coverImage || '');
        const coverResult = coverIsExternal ? urlResult.get(b.coverImage) : { ok: true, localPath: b.coverImage || '' };
        const galleryResults = (b.gallery || []).map((g) => {
            const isExternal = /^https?:\/\//i.test(g);
            return isExternal ? { old: g, ...urlResult.get(g) } : { old: g, ok: true, localPath: g };
        });
        const allOk = (b.coverImage ? !!coverResult.ok : true) && galleryResults.every((g) => g.ok);
        return {
            _id: String(b._id),
            name: b.businessName || b.brandName,
            category: b.businessCategory,
            coverImage: { old: b.coverImage || '', ...coverResult },
            gallery: galleryResults,
            allImagesOk: allOk,
        };
    });

    const reportFile = path.join(__dirname, 'localize-images-plan.json');
    fs.writeFileSync(reportFile, JSON.stringify(plan, null, 2));

    const failedListings = plan.filter((p) => !p.allImagesOk);
    console.log(`\n${plan.length - failedListings.length} listings: every image downloaded fine.`);
    console.log(`${failedListings.length} listings have at least one image that failed to download:`);
    failedListings.forEach((p) => {
        const badCover = p.coverImage.old && !p.coverImage.ok ? `cover: ${p.coverImage.reason}` : null;
        const badGallery = p.gallery.filter((g) => !g.ok).map((g) => `gallery: ${g.reason}`);
        console.log(`  ${p.category} | ${p.name} - ${[badCover, ...badGallery].filter(Boolean).join('; ')}`);
    });
    console.log(`\nPlan written to ${reportFile} (nothing written to the database).`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
