/**
 * For the hidden (isActive:false, no image) listings that DO have a website field, tries to
 * get that business's own social-share preview photo (og:image / twitter:image) straight from
 * their website - the most reliable source possible, since it's literally their own picture of
 * their own place, not a Commons photo that might be of the wrong hotel. Downloads it into
 * uploads/ and writes seed/website-images-plan.json. No DB writes.
 *
 *   node seed/try-website-images.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const NOT_A_PHOTO = /logo|icon|favicon|sprite|placeholder|default|avatar|brand|banner-ad|\.svg|\.gif|1x1|blank/i;

async function ogImage(website) {
    let base;
    try {
        base = new URL(/^https?:/i.test(website) ? website : 'https://' + website);
    } catch (e) {
        return { ok: false, reason: 'bad website URL' };
    }
    try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 12000);
        const res = await fetch(base.href, { headers: { 'User-Agent': UA }, signal: ctl.signal, redirect: 'follow' });
        clearTimeout(timer);
        if (!res.ok) return { ok: false, reason: `site HTTP ${res.status}` };
        const html = (await res.text()).slice(0, 400000);
        const m = html.match(/<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]*content=["']([^"']+)["']/i)
            || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i);
        if (!m) return { ok: false, reason: 'no og:image meta tag on site' };
        const imgUrl = new URL(m[1].replace(/&amp;/g, '&'), res.url).href;
        if (!/^https:/i.test(imgUrl) || NOT_A_PHOTO.test(imgUrl)) return { ok: false, reason: 'og:image looks like a logo/icon' };

        const imgRes = await fetch(imgUrl, { headers: { 'User-Agent': UA }, redirect: 'follow' });
        if (!imgRes.ok) return { ok: false, reason: `image HTTP ${imgRes.status}` };
        const ct = (imgRes.headers.get('content-type') || '').split(';')[0].trim();
        if (!/^image\/(jpeg|png|webp)$/i.test(ct)) return { ok: false, reason: `og:image not a usable type (${ct})` };
        const buf = Buffer.from(await imgRes.arrayBuffer());
        if (buf.length < 3000) return { ok: false, reason: 'og:image too small' };

        const ext = ct === 'image/png' ? '.png' : ct === 'image/webp' ? '.webp' : '.jpg';
        const hash = crypto.createHash('md5').update(website).digest('hex').slice(0, 16);
        const filename = `listing-web-${hash}${ext}`;
        fs.writeFileSync(path.join(UPLOAD_DIR, filename), buf);
        return { ok: true, localPath: `uploads/${filename}`, sourceUrl: imgUrl };
    } catch (e) {
        return { ok: false, reason: String(e.message || e).slice(0, 100) };
    }
}

async function main() {
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    const Business = require('../models/Business');

    const docs = await Business.find({
        isActive: false,
        approvalStatus: 'approved',
        website: { $nin: [null, ''] },
        $or: [{ coverImage: null }, { coverImage: '' }],
    }).select('businessName businessCategory website').lean();

    console.log(`${docs.length} hidden listings with a website to try.`);
    const results = [];
    for (const b of docs) {
        const r = await ogImage(b.website);
        results.push({ _id: String(b._id), name: b.businessName, category: b.businessCategory, website: b.website, ...r });
        console.log(`  [${r.ok ? 'OK' : 'FAIL'}] ${b.businessCategory} | ${b.businessName} - ${r.ok ? r.localPath : r.reason}`);
    }

    const outFile = path.join(__dirname, 'website-images-plan.json');
    fs.writeFileSync(outFile, JSON.stringify(results, null, 2));
    console.log(`\nRecovered ${results.filter((r) => r.ok).length} of ${docs.length} from their own websites.`);
    console.log(`Plan written to ${outFile} (nothing written to the database).`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
