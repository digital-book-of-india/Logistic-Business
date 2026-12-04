const path = require('path');
const fs = require('fs');

const RULES = {
    aadhaarCard: {
        keywords: ['aadhaar', 'government of india', 'unique identification', 'uidai', 'enrollment', 'male', 'female', 'dob', 'year of birth', 'yob', 'father', 'indiar'],
        label: 'Aadhaar Card (Front)',
    },
    aadhaarBack: {
        keywords: ['aadhaar', 'government of india', 'uidai', 'address', 'pincode', 'unique identification', 'enrollment'],
        label: 'Aadhaar Card (Back)',
    },
    panCard: {
        keywords: ['income tax department', 'income tax', 'permanent account number', 'permanent account', 'account number', 'govt. of india', 'pan card', 'signature'],
        label: 'PAN Card',
    },
    msmeCertificate: {
        keywords: ['udyam', 'msme', 'micro small', 'ministry of msme', 'udyog', 'registration certificate', 'udyog aadhaar'],
        label: 'MSME/Udyam Certificate',
    },
    electricityBill: {
        keywords: ['electricity', 'consumer no', 'consumer number', 'consumer', 'power', 'vidyut', 'bijli', 'utility bill', 'bill date', 'invoice'],
        label: 'Electricity Bill',
    },
};

// Documents that may or may not be uploaded — only validate if present
const OPTIONAL_DOCS = new Set(['msmeCertificate', 'electricityBill', 'aadhaarBack']);

const OCR_TIMEOUT_MS = 50000;

function withTimeout(promise, ms, label) {
    const timer = new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`OCR_TIMEOUT:${label}`)), ms)
    );
    return Promise.race([promise, timer]);
}

async function extractTextFromPDF(filePath) {
    const pdfParse = require('pdf-parse');
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text || '';
}

async function extractTextFromImage(filePath) {
    const { createWorker } = require('tesseract.js');
    const worker = await createWorker('eng', 1, { logger: () => {} });
    try {
        const { data } = await worker.recognize(filePath);
        return data.text || '';
    } finally {
        await worker.terminate().catch(() => {});
    }
}

async function extractText(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.pdf') return extractTextFromPDF(filePath);
    return extractTextFromImage(filePath);
}

async function validateSingleDoc(filePath, docType) {
    const rule = RULES[docType];
    if (!rule) return { valid: true };

    if (!filePath || !fs.existsSync(filePath)) {
        if (OPTIONAL_DOCS.has(docType)) return { valid: true };
        return { valid: false, error: `${rule.label} file is missing.` };
    }

    let text = '';
    try {
        text = await withTimeout(extractText(filePath), OCR_TIMEOUT_MS, docType);
    } catch (err) {
        if (err.message.startsWith('OCR_TIMEOUT')) {
            console.warn(`[DocValidator] OCR timeout for ${docType} — allowing`);
            return { valid: true };
        }
        console.error(`[DocValidator] OCR error for ${docType}:`, err.message);
        return { valid: true }; // Don't block registration on OCR infrastructure failure
    }

    const normalised = text.toLowerCase().replace(/\s+/g, ' ').trim();

    // Blank / unreadable image detection
    const meaningfulChars = normalised.replace(/[^a-z0-9]/g, '').length;
    if (meaningfulChars < 10) {
        return {
            valid: false,
            error: `${rule.label} appears to be blank or unreadable. Please upload a clear, high-resolution image (JPG/PNG/PDF).`,
        };
    }

    // Keyword matching
    const keywordMatched = rule.keywords.some(kw => normalised.includes(kw));
    
    // Pattern matching (Regex) for extra reliability
    let patternMatched = false;
    if (docType === 'aadhaarCard' || docType === 'aadhaarBack') {
        // Look for 12-digit Aadhaar pattern (with or without spaces)
        const aadhaarRegex = /\d{4}\s?\d{4}\s?\d{4}/;
        patternMatched = aadhaarRegex.test(normalised);
    } else if (docType === 'panCard') {
        // Look for PAN card format: 5 letters, 4 digits, 1 letter
        const panRegex = /[a-z]{5}[0-9]{4}[a-z]{1}/;
        patternMatched = panRegex.test(normalised);
    }

    if (!keywordMatched && !patternMatched) {
        return {
            valid: false,
            error: `Wrong document uploaded for ${rule.label}. Please upload the correct document.`,
        };
    }

    return { valid: true };
}

/**
 * Validates all uploaded documents in parallel.
 * @param {object} filesMap - req.files from multer (fieldName -> array of file objects)
 * @returns {Promise<object>} Object mapping fieldName -> error string (empty object if all valid)
 */
async function validateAllDocuments(filesMap, skipAadhaar = false) {
    // If user verified via DigiLocker, skip Aadhaar document validation
    const targets = skipAadhaar
        ? ['panCard', 'msmeCertificate', 'electricityBill']
        : ['aadhaarCard', 'panCard', 'msmeCertificate', 'electricityBill'];

    const jobs = targets.map(docType => {
        const fileObj = filesMap && filesMap[docType] && filesMap[docType][0];
        const filePath = fileObj ? fileObj.path : null;
        return validateSingleDoc(filePath, docType).then(result => ({ docType, result }));
    });

    const settled = await Promise.allSettled(jobs);
    const fieldErrors = {};

    for (const s of settled) {
        if (s.status === 'fulfilled') {
            if (!s.value.result.valid) {
                fieldErrors[s.value.docType] = s.value.result.error;
            }
        } else {
            console.error('[DocValidator] Unexpected job rejection:', s.reason);
        }
    }

    return fieldErrors;
}

module.exports = { validateAllDocuments };
