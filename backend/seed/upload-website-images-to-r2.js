/**
 * Uploads the 2 images recovered in website-images-plan.json (businesses that were hidden for
 * having no image, but whose own website had one) to R2, writing the public URL back into that
 * same plan file. No DB writes.
 *
 *   node seed/upload-website-images-to-r2.js
 */
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_ENDPOINT, R2_PUBLIC_URL } = process.env;

const s3 = new S3Client({
    region: 'auto',
    endpoint: R2_ENDPOINT,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});
const CONTENT_TYPE_BY_EXT = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

async function main() {
    const planFile = path.join(__dirname, 'website-images-plan.json');
    const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
    for (const item of plan) {
        if (!item.ok) continue;
        const filename = path.basename(item.localPath);
        const key = `listings/${filename}`;
        const body = fs.readFileSync(path.join(__dirname, '..', item.localPath));
        const ext = path.extname(filename).toLowerCase();
        await s3.send(new PutObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key, Body: body, ContentType: CONTENT_TYPE_BY_EXT[ext] || 'application/octet-stream' }));
        item.r2Url = `${R2_PUBLIC_URL.replace(/\/$/, '')}/${key}`;
        console.log(`Uploaded ${item.name} -> ${item.r2Url}`);
    }
    fs.writeFileSync(planFile, JSON.stringify(plan, null, 2));
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
