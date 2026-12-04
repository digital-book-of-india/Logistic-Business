/**
 * For the listings in localize-images-plan.json whose image was rejected only because it was
 * an SVG (image/svg+xml is excluded elsewhere in this project - middleware/upload.js - because
 * a *user-submitted* SVG can embed <script>, a real stored-XSS vector when served back from a
 * public URL). These aren't user submissions though: they're well-known brands' own logos
 * fetched from Wikimedia Commons (NDTV, banks, FIITJEE, ...). Rather than hide otherwise-fine
 * listings over a file format technicality, this downloads the SVG and rasterizes it to a PNG
 * with sharp (no SVG markup - and so no embedded <script> - ever reaches disk or gets served).
 * Updates seed/localize-images-plan.json in place. No DB writes.
 *
 *   node seed/convert-svg-logos.js
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const sharp = require('sharp');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function convertOne(url) {
    try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 20000);
        const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow', signal: ctl.signal });
        clearTimeout(timer);
        if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` };
        const ct = (res.headers.get('content-type') || '').split(';')[0].trim();
        if (ct !== 'image/svg+xml' && !url.toLowerCase().endsWith('.svg')) return { ok: false, reason: `not SVG (${ct})` };
        const svgText = await res.text();
        if (!/<svg[\s>]/i.test(svgText)) return { ok: false, reason: 'not valid SVG markup' };

        // White background: most of these logos are drawn for a light page and would be
        // invisible (transparent-on-transparent) otherwise; 1024px is plenty for a listing card.
        const png = await sharp(Buffer.from(svgText), { density: 300 })
            .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
            .flatten({ background: '#ffffff' })
            .png()
            .toBuffer();

        const hash = crypto.createHash('md5').update(url).digest('hex').slice(0, 16);
        const filename = `listing-${hash}.png`;
        fs.writeFileSync(path.join(UPLOAD_DIR, filename), png);
        return { ok: true, localPath: `uploads/${filename}`, bytes: png.length };
    } catch (e) {
        return { ok: false, reason: String(e.message || e).slice(0, 100) };
    } finally {
        await sleep(400);
    }
}

async function main() {
    const planFile = path.join(__dirname, 'localize-images-plan.json');
    const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));

    const toConvert = new Map();
    for (const item of plan) {
        if (item.coverImage.old && !item.coverImage.ok && /svg/i.test(item.coverImage.reason || '')) toConvert.set(item.coverImage.old, true);
        for (const g of item.gallery) {
            if (!g.ok && /svg/i.test(g.reason || '')) toConvert.set(g.old, true);
        }
    }
    const urls = Array.from(toConvert.keys());
    console.log(`Converting ${urls.length} SVG logos to PNG...`);

    const results = new Map();
    for (const url of urls) {
        const r = await convertOne(url);
        results.set(url, r);
        process.stderr.write(r.ok ? '.' : 'X');
    }
    console.log(`\nConverted: ${[...results.values()].filter((r) => r.ok).length} ok, ${[...results.values()].filter((r) => !r.ok).length} failed.`);

    for (const item of plan) {
        if (item.coverImage.old && results.has(item.coverImage.old)) {
            const r = results.get(item.coverImage.old);
            if (r.ok) Object.assign(item.coverImage, r);
            else item.coverImage.reason = r.reason;
        }
        for (const g of item.gallery) {
            if (results.has(g.old)) {
                const r = results.get(g.old);
                if (r.ok) Object.assign(g, r);
                else g.reason = r.reason;
            }
        }
        item.allImagesOk = (item.coverImage.old ? !!item.coverImage.ok : true) && item.gallery.every((g) => g.ok);
    }
    fs.writeFileSync(planFile, JSON.stringify(plan, null, 2));

    const stillFailed = plan.filter((p) => !p.allImagesOk);
    console.log(`\n${plan.length - stillFailed.length} listings fully ok now. ${stillFailed.length} still failing:`);
    stillFailed.forEach((p) => {
        const badCover = p.coverImage.old && !p.coverImage.ok ? `cover: ${p.coverImage.reason}` : null;
        const badGallery = p.gallery.filter((g) => !g.ok).map((g) => `gallery: ${g.reason}`);
        console.log(`  ${p.category} | ${p.name} - ${[badCover, ...badGallery].filter(Boolean).join('; ')}`);
    });
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
