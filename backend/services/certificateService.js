const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

/**
 * Generate a unique Certificate ID
 * Format: DBI-2026-3298561
 */
function generateCertificateId() {
    const year = new Date().getFullYear();
    const random = Math.floor(1000000 + Math.random() * 9000000); // 7 digits
    return `DBI-${year}-${random}`;
}

/**
 * Generate QR Code as Buffer
 */
async function generateQRCodeBuffer(text) {
    try {
        return await QRCode.toBuffer(text, {
            errorCorrectionLevel: 'H',
            margin: 1,
            color: {
                dark: '#000000',
                light: '#ffffff'
            }
        });
    } catch (err) {
        console.error('QR Generation Error:', err);
        return null; // Return null instead of throwing - certificate can still be generated
    }
}

/**
 * Generate Digital Certificate PDF
 */
async function generateCertificate({
    businessName,
    certificateId,
    verificationDate,
    validTill,
    dbiBusinessId,
    ownerName
}) {
    const certsDir = path.join(__dirname, '../uploads/certificates');
    if (!fs.existsSync(certsDir)) fs.mkdirSync(certsDir, { recursive: true });

    const fileName = `${certificateId}.pdf`;
    const filePath = path.join(certsDir, fileName);
    
    // Template path - Make sure the image you sent is saved at this path
    const templatePath = path.join(__dirname, '../assets/certificate_template.png');
    
    return new Promise(async (resolve, reject) => {
        try {
            const doc = new PDFDocument({
                size: 'A4',
                layout: 'landscape',
                margin: 0
            });

            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            const W = 841.89; // A4 Landscape Width
            const H = 595.28; // A4 Landscape Height

            // 1. Draw Background Template
            if (fs.existsSync(templatePath)) {
                doc.image(templatePath, 0, 0, { width: W, height: H });
            } else {
                // Fallback elegant background
                doc.rect(0, 0, W, H).fill('#ffffff');
                doc.rect(10, 10, W-20, H-20).lineWidth(3).stroke('#0F2A44');
                doc.fontSize(25).fillColor('#0F2A44').text('PINCODE PARTNER', 0, 50, { align: 'center' });
            }

            // 2. Business Name (Center)
            // Using Times-Italic for a script-like elegant feel as requested
            doc.font('Times-Italic')
               .fontSize(30)
               .fillColor('#0F2A44')
               .text(businessName, 0, 285, {
                   width: W,
                   align: 'center'
               });

            // 3. QR Code Placement (measured against the dashed 'QR VERIFICATION AREA' box
            // in the template: box spans x 616-702, y 363-457 in PDF points, so an 85pt QR
            // centers at x=616, y=368)
            const verifyUrl = `https://www.pincodepartner.com/verify/${certificateId}`;
            const qrBuffer = await generateQRCodeBuffer(verifyUrl);
            if (qrBuffer) {
                doc.image(qrBuffer, 616, 368, { width: 85 });
            } else {
                // Fallback: Add verification URL as text if QR generation fails
                doc.fontSize(8).fillColor('#666666').text(`Verify at: pincodepartner.com/verify/${certificateId}`, 610, 400, { width: 115, align: 'center' });
            }

            // 4. Bottom Data (ID, Verified Since, Pincode Partner ID)
            // Setting a clean Bold font for the meta data
            doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F2A44');

            const formatDate = (date) => {
                if (!date) return '';
                const d = new Date(date);
                return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
            };

            const verifiedDateStr = formatDate(verificationDate);
            const validTillStr = formatDate(validTill);

            // Format Pincode Partner ID to look professional if it's a long MongoID
            const formattedDbiId = (dbiBusinessId && dbiBusinessId.length > 20) 
                ? `DBI-BUS-${dbiBusinessId.slice(-8).toUpperCase()}` 
                : dbiBusinessId;

            // Coordinates for the bottom meta: each value is centered on the midpoint of
            // that box's dotted underline (measured from the template), with a wide enough
            // box to never wrap, so long values stay clear of the icons and dividers.
            const metaY = 526;
            const metaOpts = { width: 140, align: 'center', lineBreak: false };

            // Certificate ID (Left Box) — dotted underline centered at x=270
            doc.text(certificateId || '', 200, metaY, metaOpts);

            // Verified Since (Middle Box) — dotted underline centered at x=443
            doc.text(verifiedDateStr, 373, metaY, metaOpts);

            // Pincode Partner Business ID (Right Box) — dotted underline centered at x=607
            doc.text(formattedDbiId || '', 537, metaY, metaOpts);

            // 5. Authorized Signature (Optional: If you have a signature image)
            // doc.image(sigPath, 410, 420, { width: 100 });

            doc.end();

            stream.on('finish', () => {
                const baseUrl = process.env.API_BASE_URL || 'https://api.digitalbookofindia.com';
                const url = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
                resolve({
                    certificateId,
                    certificatePath: filePath,
                    certificateUrl: `${url}/uploads/certificates/${fileName}`
                });
            });

            stream.on('error', reject);
        } catch (err) {
            reject(err);
        }
    });
}

module.exports = {
    generateCertificateId,
    generateCertificate
};
