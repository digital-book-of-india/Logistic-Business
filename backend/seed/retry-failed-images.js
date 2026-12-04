/**
 * Retries the images that failed in localize-images-plan.json, for recoverable reasons only:
 *   - HTTP 429 (Wikimedia rate-limited this IP) - retried slower, with backoff on repeat 429s
 *   - "not an image (application/octet-stream)" - some CDNs don't set a correct Content-Type;
 *     this checks the actual file bytes (magic numbers) instead of trusting the header
 * SVG logos and genuine connection failures are left alone (not retried here).
 * Updates seed/localize-images-plan.json in place. No DB writes.
 *
 *   node seed/retry-failed-images.js
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MAGIC = [
    { ext: '.jpg', bytes: [0xff, 0xd8, 0xff] },
    { ext: '.png', bytes: [0x89, 0x50, 0x4e, 0x47] },
    { ext: '.webp', bytes: [0x52, 0x49, 0x46, 0x46], offsetCheck: (buf) => buf.slice(8, 12).toString() === 'WEBP' },
    { ext: '.gif', bytes: [0x47, 0x49, 0x46, 0x38] },
];
function sniffImage(buf) {
    for (const m of MAGIC) {
        if (buf.length >= m.bytes.length && m.bytes.every((b, i) => buf[i] === b)) {
            if (m.offsetCheck && !m.offsetCheck(buf)) continue;
            return m.ext;
        }
    }
    return null;
}

async function downloadOne(url, attempt = 0) {
    const isWikimedia = /wikimedia\.org/i.test(url);
    try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 25000);
        const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'image/*,*/*;q=0.8' }, redirect: 'follow', signal: ctl.signal });
        clearTimeout(timer);
        if (res.status === 429 && attempt < 3) {
            await sleep(5000 * (attempt + 1));
            return downloadOne(url, attempt + 1);
        }
        if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` };
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 500) return { ok: false, reason: 'too small to be a real photo' };
        const ext = sniffImage(buf);
        if (!ext) return { ok: false, reason: `not a recognizable image (declared ${res.headers.get('content-type') || 'unknown'})` };

        const hash = crypto.createHash('md5').update(url).digest('hex').slice(0, 16);
        const filename = `listing-${hash}${ext}`;
        fs.writeFileSync(path.join(UPLOAD_DIR, filename), buf);
        return { ok: true, localPath: `uploads/${filename}`, bytes: buf.length };
    } catch (e) {
        return { ok: false, reason: String(e.message || e).slice(0, 100) };
    } finally {
        await sleep(isWikimedia ? 3000 : 500);
    }
}

async function main() {
    const planFile = path.join(__dirname, 'localize-images-plan.json');
    const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));

    // Collect distinct failed URLs worth retrying (skip SVG-rejections and "fetch failed").
    const toRetry = new Map(); // url -> list of {item, which}
    for (const item of plan) {
        if (item.coverImage.old && !item.coverImage.ok && /HTTP 429|octet-stream|text\/plain/.test(item.coverImage.reason || '')) {
            toRetry.set(item.coverImage.old, true);
        }
        for (const g of item.gallery) {
            if (!g.ok && /HTTP 429|octet-stream|text\/plain/.test(g.reason || '')) {
                toRetry.set(g.old, true);
            }
        }
    }
    const urls = Array.from(toRetry.keys());
    console.log(`Retrying ${urls.length} distinct URLs...`);

    const results = new Map();
    let i = 0;
    for (const url of urls) {
        const r = await downloadOne(url);
        results.set(url, r);
        i++;
        process.stderr.write(r.ok ? '.' : 'X');
        if (i % 20 === 0) console.log(`  ... ${i}/${urls.length}`);
    }
    console.log(`\nRetried: ${[...results.values()].filter((r) => r.ok).length} recovered, ${[...results.values()].filter((r) => !r.ok).length} still failed.`);

    // Merge recovered results back into the plan.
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
    console.log(`\n${plan.length - stillFailed.length} listings: every image ok now.`);
    console.log(`${stillFailed.length} listings still have a failed image:`);
    stillFailed.forEach((p) => {
        const badCover = p.coverImage.old && !p.coverImage.ok ? `cover: ${p.coverImage.reason}` : null;
        const badGallery = p.gallery.filter((g) => !g.ok).map((g) => `gallery: ${g.reason}`);
        console.log(`  ${p.category} | ${p.name} - ${[badCover, ...badGallery].filter(Boolean).join('; ')}`);
    });
    console.log(`\nUpdated ${planFile}`);
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
