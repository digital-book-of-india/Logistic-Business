/**
 * Step 2 of self-hosting listing images: uploads every file that localize-listing-images.js
 * downloaded into backend/uploads/ up to Cloudflare R2, and writes the final migration plan
 * (seed/r2-migration-plan.json) - for EACH public listing, what its new coverImage/gallery
 * URLs would be (R2 public URL), and which listings have a failed image (to be hidden, not
 * given a broken picture).
 *
 * THIS SCRIPT NEVER WRITES TO THE DATABASE. It only uploads to R2 and writes a JSON plan for
 * a separate, later "apply" step to read (run on purpose, not automatically).
 *
 *   node seed/upload-to-r2.js
 */
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { S3Client, PutObjectCommand, HeadObjectCommand } = require('@aws-sdk/client-s3');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_ENDPOINT, R2_PUBLIC_URL } = process.env;
if (!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME || !R2_PUBLIC_URL) {
    console.error('Missing R2 env vars (R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY / R2_BUCKET_NAME / R2_PUBLIC_URL).');
    process.exit(1);
}

const s3 = new S3Client({
    region: 'auto',
    endpoint: R2_ENDPOINT || `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

const CONTENT_TYPE_BY_EXT = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };
const PREFIX = 'listings/';
const uploadedCache = new Map(); // local filename -> public URL (avoid re-uploading the same file twice)

async function uploadFile(localRelPath) {
    if (uploadedCache.has(localRelPath)) return uploadedCache.get(localRelPath);
    const filename = path.basename(localRelPath);
    const key = PREFIX + filename;
    const fullPath = path.join(__dirname, '..', localRelPath);
    const body = fs.readFileSync(fullPath);
    const ext = path.extname(filename).toLowerCase();
    await s3.send(new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        Body: body,
        ContentType: CONTENT_TYPE_BY_EXT[ext] || 'application/octet-stream',
    }));
    const url = `${R2_PUBLIC_URL.replace(/\/$/, '')}/${key}`;
    uploadedCache.set(localRelPath, url);
    return url;
}

async function main() {
    const planFile = path.join(__dirname, 'localize-images-plan.json');
    if (!fs.existsSync(planFile)) {
        console.error(`${planFile} not found - run seed/localize-listing-images.js first.`);
        process.exit(1);
    }
    const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
    console.log(`${plan.length} listings in the plan. Uploading downloaded images to R2 bucket "${R2_BUCKET_NAME}"...`);

    let uploaded = 0;
    let skippedAlreadyLocal = 0;
    for (const item of plan) {
        if (item.coverImage.ok && item.coverImage.localPath && item.coverImage.localPath.startsWith('uploads/')) {
            item.coverImage.r2Url = await uploadFile(item.coverImage.localPath);
            uploaded++;
        } else if (item.coverImage.ok) {
            skippedAlreadyLocal++; // was already a relative path (e.g. multer-uploaded), not something we downloaded
        }
        for (const g of item.gallery) {
            if (g.ok && g.localPath && g.localPath.startsWith('uploads/')) {
                g.r2Url = await uploadFile(g.localPath);
                uploaded++;
            }
        }
    }

    const failed = plan.filter((p) => !p.allImagesOk);
    const ready = plan.filter((p) => p.allImagesOk);
    console.log(`\nUploaded ${uploaded} files (${uploadedCache.size} unique) to R2.`);
    console.log(`${ready.length} listings fully ready (every image on R2 now).`);
    console.log(`${failed.length} listings have a failed image - plan to hide these tomorrow:`);
    failed.forEach((p) => console.log(`  ${p.category} | ${p.name}`));

    const outFile = path.join(__dirname, 'r2-migration-plan.json');
    fs.writeFileSync(outFile, JSON.stringify(plan, null, 2));
    console.log(`\nFinal migration plan written to ${outFile} (nothing written to the database yet).`);
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
