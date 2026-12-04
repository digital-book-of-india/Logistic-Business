/**
 * Backfill certificates for approved businesses that don't have one yet.
 *
 * It finds every APPROVED business where the certificate is missing
 * (no certificateId, no certificateUrl, or the PDF file is not on this server),
 * generates the original certificate PDF and saves the details on the business.
 *
 * Usage (run it ON THE SERVER, where the uploads/ folder lives):
 *   node scripts/backfillCertificates.js            -> dry run: only shows what would change
 *   node scripts/backfillCertificates.js --apply    -> generate certificates and save to DB
 *   node scripts/backfillCertificates.js --apply --email
 *                                                   -> also email each business its certificate
 *   --limit=50   only process the first 50 (handy for a test run)
 */
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Business = require('../models/Business');
const sendEmail = require('../utils/sendEmail');
const { generateCertificateId, generateCertificate } = require('../services/certificateService');

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const SEND_EMAIL = args.includes('--email');
const limitArg = args.find((a) => a.startsWith('--limit='));
const LIMIT = limitArg ? parseInt(limitArg.split('=')[1], 10) : 0;

const certsDir = path.join(__dirname, '..', 'uploads', 'certificates');

const certEmailHtml = (business, certificateId, issuedAt, expiryDate) => `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
  <div style="background:#1d4ed8;padding:28px 24px;text-align:center;">
    <h1 style="color:#fff;margin:0;font-size:20px;letter-spacing:2px;text-transform:uppercase;">Digital Certificate</h1>
    <p style="color:rgba(255,255,255,0.7);margin:8px 0 0;font-size:13px;">Digital Book of India — Verified Business</p>
  </div>
  <div style="padding:26px 30px;color:#374151;">
    <p>Hello <strong>${String(business.businessName).replace(/[<>&]/g, '')}</strong>,</p>
    <p>Your <strong>Verified Digital Certificate</strong> is attached to this email.</p>
    <p style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:14px;text-align:center;">
      <strong>Certificate ID: ${certificateId}</strong><br/>
      <span style="font-size:12px;color:#4b5563;">Validity: ${issuedAt.toLocaleDateString('en-IN')} to ${expiryDate.toLocaleDateString('en-IN')}</span>
    </p>
  </div>
</div>`;

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected. Mode: ${APPLY ? 'APPLY' : 'DRY RUN'}${SEND_EMAIL ? ' + EMAIL' : ''}`);

    const approved = await Business.find({ approvalStatus: 'approved' }).select(
        'businessName name aadhaarName officialEmailAddress certificateId certificateUrl certificateIssuedAt certificateExpiryDate certificateStatus'
    );

    const missing = approved.filter((b) => {
        if (!b.certificateId || !b.certificateUrl) return true;
        return !fs.existsSync(path.join(certsDir, `${b.certificateId}.pdf`));
    });

    console.log(`Approved businesses: ${approved.length}`);
    console.log(`Missing a certificate: ${missing.length}`);

    const todo = LIMIT ? missing.slice(0, LIMIT) : missing;
    let done = 0;
    let emailed = 0;
    let failed = 0;

    for (const b of todo) {
        const label = `${b.businessName} (${b._id})`;
        if (!APPLY) {
            console.log(`  would issue: ${label}`);
            continue;
        }
        try {
            const certificateId = b.certificateId || generateCertificateId();
            const issuedAt = b.certificateIssuedAt || new Date();
            const expiryDate = b.certificateExpiryDate || new Date(new Date().setFullYear(issuedAt.getFullYear() + 1));

            const result = await generateCertificate({
                businessName: b.businessName,
                certificateId,
                verificationDate: issuedAt,
                dbiBusinessId: b._id.toString(),
                ownerName: b.aadhaarName || b.name || ''
            });

            await Business.updateOne({ _id: b._id }, {
                $set: {
                    certificateId,
                    certificateUrl: result.certificateUrl,
                    certificateIssuedAt: issuedAt,
                    certificateExpiryDate: expiryDate,
                    certificateStatus: 'issued'
                }
            });
            done++;
            console.log(`  issued: ${label} -> ${certificateId}`);

            if (SEND_EMAIL && b.officialEmailAddress) {
                try {
                    await sendEmail({
                        email: b.officialEmailAddress,
                        subject: 'Your Digital Book of India Verification Certificate',
                        html: certEmailHtml(b, certificateId, issuedAt, expiryDate),
                        attachments: [{ filename: `DBI-Certificate-${certificateId}.pdf`, path: result.certificatePath, contentType: 'application/pdf' }]
                    });
                    emailed++;
                } catch (mailErr) {
                    console.error(`  email failed for ${label}: ${mailErr.message}`);
                }
            }
        } catch (err) {
            failed++;
            console.error(`  FAILED ${label}: ${err.message}`);
        }
    }

    console.log(APPLY ? `\nDone. Issued: ${done}, emailed: ${emailed}, failed: ${failed}` : '\nDry run only. Nothing was changed. Add --apply to issue them.');
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
