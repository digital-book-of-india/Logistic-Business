/**
 * One-off migration: copies every object from the old R2 bucket (R2_* in .env) into the new
 * one (NEW_R2_* in .env). Both buckets live in the same Cloudflare account, so R2_ACCOUNT_ID /
 * R2_ENDPOINT are shared; only the access key, bucket name and public URL differ per bucket.
 *
 * Downloads each object from the old bucket and re-uploads it to the new one under the same
 * Key (so folder structure / filenames are preserved) — R2 does not support server-side copy
 * across different credentials, so this goes through this machine.
 *
 *   node scripts/migrate-r2-bucket.js            -> DRY RUN: lists what would be copied, copies nothing
 *   node scripts/migrate-r2-bucket.js --apply    -> actually copies every object
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { S3Client, ListObjectsV2Command, GetObjectCommand, PutObjectCommand, HeadObjectCommand } = require('@aws-sdk/client-s3');

const APPLY = process.argv.includes('--apply');

const {
    R2_ACCOUNT_ID, R2_ENDPOINT,
    R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME,
    NEW_R2_ACCESS_KEY_ID, NEW_R2_SECRET_ACCESS_KEY, NEW_R2_BUCKET_NAME,
} = process.env;

if (!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
    console.error('Missing old-bucket R2 env vars (R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY / R2_BUCKET_NAME).');
    process.exit(1);
}
if (!NEW_R2_ACCESS_KEY_ID || !NEW_R2_SECRET_ACCESS_KEY || !NEW_R2_BUCKET_NAME) {
    console.error('Missing new-bucket R2 env vars (NEW_R2_ACCESS_KEY_ID / NEW_R2_SECRET_ACCESS_KEY / NEW_R2_BUCKET_NAME).');
    process.exit(1);
}

const endpoint = R2_ENDPOINT || `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;

const oldClient = new S3Client({
    region: 'auto',
    endpoint,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});
const newClient = new S3Client({
    region: 'auto',
    endpoint,
    credentials: { accessKeyId: NEW_R2_ACCESS_KEY_ID, secretAccessKey: NEW_R2_SECRET_ACCESS_KEY },
});

async function streamToBuffer(stream) {
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    return Buffer.concat(chunks);
}

async function listAllObjects() {
    const keys = [];
    let ContinuationToken;
    do {
        const res = await oldClient.send(new ListObjectsV2Command({
            Bucket: R2_BUCKET_NAME,
            ContinuationToken,
        }));
        (res.Contents || []).forEach((obj) => keys.push({ key: obj.Key, size: obj.Size }));
        ContinuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
    } while (ContinuationToken);
    return keys;
}

async function alreadyInNewBucket(key) {
    try {
        await newClient.send(new HeadObjectCommand({ Bucket: NEW_R2_BUCKET_NAME, Key: key }));
        return true;
    } catch (err) {
        return false;
    }
}

(async () => {
    console.log(`Listing objects in old bucket "${R2_BUCKET_NAME}"...`);
    const objects = await listAllObjects();
    const totalBytes = objects.reduce((sum, o) => sum + (o.size || 0), 0);
    console.log(`Found ${objects.length} objects (${(totalBytes / 1024 / 1024).toFixed(2)} MB total).`);

    if (!APPLY) {
        console.log('\nSample of objects that would be copied:');
        objects.slice(0, 10).forEach((o) => console.log(' -', o.key, `(${o.size} bytes)`));
        if (objects.length > 10) console.log(`   ... and ${objects.length - 10} more`);
        console.log(`\nDRY RUN: nothing was copied. Run with --apply to copy all ${objects.length} objects into "${NEW_R2_BUCKET_NAME}".`);
        process.exit(0);
    }

    let copied = 0, skipped = 0, failed = 0;
    for (const { key } of objects) {
        try {
            if (await alreadyInNewBucket(key)) {
                skipped++;
                continue;
            }
            const got = await oldClient.send(new GetObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key }));
            const body = await streamToBuffer(got.Body);
            await newClient.send(new PutObjectCommand({
                Bucket: NEW_R2_BUCKET_NAME,
                Key: key,
                Body: body,
                ContentType: got.ContentType || 'application/octet-stream',
            }));
            copied++;
            if (copied % 25 === 0) console.log(`  copied ${copied}/${objects.length}...`);
        } catch (err) {
            failed++;
            console.error(`  FAILED: ${key} -> ${err.message}`);
        }
    }

    console.log(`\nDone. Copied: ${copied}, already present (skipped): ${skipped}, failed: ${failed}, total: ${objects.length}.`);
    if (failed > 0) process.exitCode = 1;
})().catch((e) => {
    console.error('Migration failed:', e.message);
    process.exit(1);
});
