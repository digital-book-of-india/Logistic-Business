const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { getPlan, GST_RATE } = require('../config/plans');

const COMPANY = {
    name: 'DIGITAL BOOK OF INDIA PRIVATE LIMITED',
    addressLine1: 'Floor No. 7, Site-IV, Behind Venice Mall',
    addressLine2: 'Surajpur, Greater Noida',
    addressLine3: 'Gautam Buddha Nagar, Uttar Pradesh - 201310',
    email: 'support@digitalbookofindia.com',
    gstin: process.env.COMPANY_GSTIN || 'UPDATE_COMPANY_GSTIN_IN_ENV',
    stateCode: '09', // Uttar Pradesh
};

const SAC_CODE = '998314';

// -─────────────────────────── helpers ────────────────────────────────────────

// base is the GST-EXCLUSIVE plan price — 18% GST is added ON TOP (base + tax = total).
function gstBreakdown(base, customerGSTIN) {
    const tax = parseFloat((base * GST_RATE).toFixed(2));
    const total = parseFloat((base + tax).toFixed(2));
    const customerState = customerGSTIN ? customerGSTIN.substring(0, 2) : '';

    if (customerState === '09') {
        // Intra-state: CGST 9% + SGST 9%
        const half = parseFloat((tax / 2).toFixed(2));
        return { intrastate: true, base, cgst: half, sgst: half, igst: 0, tax, total };
    }
    // Inter-state: IGST 18%
    return { intrastate: false, base, cgst: 0, sgst: 0, igst: tax, tax, total };
}

function invoiceNumber() {
    const y = new Date().getFullYear();
    const ts = Date.now().toString().slice(-7);
    return `DBI-${y}-${ts}`;
}

function fmtDate(d) {
    const dt = d ? new Date(d) : new Date();
    return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
}

function rupees(n) {
    return `Rs. ${Number(n).toFixed(2)}`;
}

function amountInWords(amount) {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
        'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
        'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function convert(n) {
        if (n === 0) return '';
        if (n < 20) return ones[n] + ' ';
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '') + ' ';
        if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred ' + convert(n % 100);
        if (n < 100000) return convert(Math.floor(n / 1000)) + 'Thousand ' + convert(n % 1000);
        if (n < 10000000) return convert(Math.floor(n / 100000)) + 'Lakh ' + convert(n % 100000);
        return convert(Math.floor(n / 10000000)) + 'Crore ' + convert(n % 10000000);
    }

    const whole = Math.floor(amount);
    const paise = Math.round((amount - whole) * 100);
    let result = convert(whole).trim() + ' Rupees';
    if (paise > 0) result += ' and ' + convert(paise).trim() + ' Paise';
    return result + ' Only';
}

// Sanitize address - keep only printable ASCII characters
function sanitizeAddress(address) {
    if (!address) return '';
    return address
        .split('')
        .filter(char => {
            const code = char.charCodeAt(0);
            return code >= 32 && code <= 126;
        })
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
}

// PDF builder
function drawHLine(doc, y, x1 = 50, x2 = 545, color = '#e5e7eb') {
    doc.moveTo(x1, y).lineTo(x2, y).strokeColor(color).lineWidth(0.5).stroke();
}

/**
 * Generates a professional GST invoice PDF.
 *
 * @param {object} opts
 * @param {string} opts.customerName        Business name
 * @param {string} opts.customerAddress     Registered office address (from Aadhaar)
 * @param {string} [opts.customerGSTIN]     Customer's GST number
 * @param {string} opts.paymentId           Razorpay payment ID
 * @param {string} opts.subscriptionId      Razorpay subscription / order ID
 * @param {Date}   [opts.paymentDate]       Payment date (defaults to now)
 * @param {string} [opts.planType]          'monthly' | 'quarterly' | 'yearly' (defaults to yearly)
 * @returns {Promise<{invoicePath: string, invoiceNo: string, invoiceUrl: string}>}
 */
async function generateInvoice({ customerName, customerAddress, customerGSTIN, paymentId, subscriptionId, paymentDate, planType, baseAmount }) {
    const invoicesDir = path.join(__dirname, '../uploads/invoices');
    if (!fs.existsSync(invoicesDir)) fs.mkdirSync(invoicesDir, { recursive: true });

    const plan = getPlan(planType);
    const PLAN = { name: plan.label, description: plan.description, sacCode: SAC_CODE };

    const invoiceNo = invoiceNumber();
    const invoicePath = path.join(invoicesDir, `${invoiceNo}.pdf`);
    const gst = gstBreakdown(baseAmount > 0 ? baseAmount : plan.base, customerGSTIN);
    const dateStr = fmtDate(paymentDate);

    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 0, size: 'A4' });
        const stream = fs.createWriteStream(invoicePath);
        doc.pipe(stream);

        const W = 595, M = 50, INNER = W - M * 2;

        // Header band
        doc.rect(0, 0, W, 118).fill('#1d4ed8');

        // Company name
        doc.font('Helvetica-Bold').fontSize(13).fillColor('#ffffff')
            .text(COMPANY.name, M, 22, { width: 320 });

        // Company address block
        doc.font('Helvetica').fontSize(8).fillColor('rgba(255,255,255,0.60)')
            .text(COMPANY.addressLine1, M, 42)
            .text(COMPANY.addressLine2, M, 53)
            .text(COMPANY.addressLine3, M, 64)
            .text(`Email: ${COMPANY.email}`, M, 75)
            .text(`GSTIN: ${COMPANY.gstin}`, M, 86);

        // INVOICE label (right side)
        doc.font('Helvetica-Bold').fontSize(26).fillColor('#ffffff')
            .text('INVOICE', 390, 22, { width: 155, align: 'right' });

        doc.font('Helvetica').fontSize(8.5).fillColor('rgba(255,255,255,0.70)')
            .text(`Invoice No:`, 390, 62, { width: 155, align: 'right' })
            .text(invoiceNo, 390, 72, { width: 155, align: 'right' })
            .text(`Date: ${dateStr}`, 390, 84, { width: 155, align: 'right' });

        // Bill To
        let y = 138;
        doc.font('Helvetica-Bold').fontSize(8).fillColor('#6b7280')
            .text('BILL TO', M, y);

        y += 14;
        doc.font('Helvetica-Bold').fontSize(11).fillColor('#111827')
            .text(customerName || 'N/A', M, y, { width: 260 });

        y += 16;
        const cleanAddress = sanitizeAddress(customerAddress);
        doc.font('Helvetica').fontSize(8.5).fillColor('#4b5563')
            .text(cleanAddress || 'N/A', M, y, { width: 260 });

        if (customerGSTIN) {
            y += 22;
            doc.text(`GSTIN: ${customerGSTIN}`, M, y);
        }

        // Table
        const TABLE_TOP = 240;
        drawHLine(doc, TABLE_TOP - 2);

        // Table header
        doc.rect(M, TABLE_TOP, INNER, 22).fill('#f9fafb');
        doc.font('Helvetica-Bold').fontSize(8).fillColor('#374151')
            .text('#', M + 6, TABLE_TOP + 7)
            .text('DESCRIPTION', M + 24, TABLE_TOP + 7)
            .text('QTY', 370, TABLE_TOP + 7, { width: 35, align: 'center' })
            .text('RATE (Rs.)', 410, TABLE_TOP + 7, { width: 70, align: 'right' })
            .text('AMOUNT (Rs.)', M + INNER - 82, TABLE_TOP + 7, { width: 76, align: 'right' });

        drawHLine(doc, TABLE_TOP + 22);

        // Table row
        const ROW_TOP = TABLE_TOP + 30;
        doc.font('Helvetica-Bold').fontSize(9).fillColor('#111827')
            .text('1', M + 6, ROW_TOP)
            .text(PLAN.name, M + 24, ROW_TOP);

        doc.font('Helvetica').fontSize(8).fillColor('#6b7280')
            .text(PLAN.description, M + 24, ROW_TOP + 14)
            .text(`SAC: ${PLAN.sacCode}`, M + 24, ROW_TOP + 26);

        doc.font('Helvetica').fontSize(9).fillColor('#374151')
            .text('1', 370, ROW_TOP, { width: 35, align: 'center' })
            .text(gst.base.toFixed(2), 410, ROW_TOP, { width: 70, align: 'right' })
            .text(gst.base.toFixed(2), M + INNER - 82, ROW_TOP, { width: 76, align: 'right' });

        const AFTER_ROW = ROW_TOP + 50;
        drawHLine(doc, AFTER_ROW);

        // Tax summary
        let ty = AFTER_ROW + 10;
        const LABEL_X = 360, VAL_X = M + INNER - 82, VAL_W = 76;

        function taxRow(label, value, bold = false) {
            if (bold) {
                doc.font('Helvetica-Bold').fontSize(10).fillColor('#111827');
            } else {
                doc.font('Helvetica').fontSize(8.5).fillColor('#4b5563');
            }
            doc.text(label, LABEL_X, ty, { width: 100 })
                .text(value, VAL_X, ty, { width: VAL_W, align: 'right' });
            ty += bold ? 0 : 17;
        }

        taxRow('Subtotal:', rupees(gst.base));
        taxRow('Taxable Amount:', rupees(gst.base));

        if (gst.intrastate) {
            taxRow(`CGST @ 9%:`, rupees(gst.cgst));
            taxRow(`SGST @ 9%:`, rupees(gst.sgst));
        } else {
            taxRow(`IGST @ 18%:`, rupees(gst.igst));
        }

        ty += 4;
        drawHLine(doc, ty, LABEL_X, W - M);
        ty += 8;
        doc.font('Helvetica-Bold').fontSize(10).fillColor('#111827');
        doc.text('TOTAL:', LABEL_X, ty, { width: 100 });

        doc.font('Helvetica-Bold').fontSize(12).fillColor('#1d4ed8');
        doc.text(rupees(gst.total), VAL_X, ty, { width: VAL_W, align: 'right' });

        // Amount in words
        ty += 30;
        doc.rect(M, ty, INNER, 26).fill('#f0fdf4');
        doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#166534')
            .text(`Amount in Words: ${amountInWords(gst.total)}`, M + 8, ty + 9, { width: INNER - 16 });

        // Payment details
        ty += 42;
        drawHLine(doc, ty);
        ty += 12;
        doc.font('Helvetica-Bold').fontSize(9).fillColor('#374151').text('PAYMENT DETAILS', M, ty);
        ty += 14;
        doc.font('Helvetica').fontSize(8.5).fillColor('#4b5563')
            .text(`Payment Method:  Razorpay (Online)`, M, ty);
        ty += 13;
        doc.text(`Transaction ID:    ${paymentId}`, M, ty);
        ty += 13;
        if (subscriptionId) doc.text(`Subscription ID:   ${subscriptionId}`, M, ty);
        ty += 13;
        doc.text(`Payment Date:     ${dateStr}`, M, ty);

        // Notes
        ty += 30;
        drawHLine(doc, ty, M, W - M, '#d1fae5');
        ty += 10;
        doc.font('Helvetica').fontSize(7.5).fillColor('#9ca3af')
            .text('This is a computer-generated invoice and does not require a physical signature.', M, ty, { width: INNER, align: 'center' })
            .text(`For support, write to ${COMPANY.email}`, M, ty + 12, { width: INNER, align: 'center' });

        // Footer band
        doc.rect(0, 790, W, 52).fill('#1d4ed8');
        doc.font('Helvetica-Bold').fontSize(9).fillColor('#ffffff')
            .text('DIGITAL BOOK OF INDIA PRIVATE LIMITED', M, 802, { width: INNER, align: 'center' });
        doc.font('Helvetica').fontSize(7.5).fillColor('rgba(255,255,255,0.45)')
            .text('Trusted Network of Verified Businesses  •  digitalbookofindia.com', M, 816, { width: INNER, align: 'center' });

        doc.end();

        stream.on('finish', () =>
            resolve({
                invoicePath,
                invoiceNo,
                invoiceUrl: `uploads/invoices/${invoiceNo}.pdf`,
            })
        );
        stream.on('error', reject);
    });
}

module.exports = { generateInvoice };
