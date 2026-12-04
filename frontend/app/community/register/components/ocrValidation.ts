
import { createWorker } from 'tesseract.js';

export type DocumentType =
    | 'aadhaar_front'
    | 'aadhaar_back'
    | 'pan'
    | 'electricity_bill'
    | 'msme_certificate'
    | 'gst_certificate';

export interface OCRResult {
    success: boolean;
    text: string;
    foundKeywords: string[];
    foundNumbers: string[];
    error?: string;
}

const DOC_LABELS: Record<DocumentType, string> = {
    aadhaar_front: 'Aadhaar Card',
    aadhaar_back: 'Aadhaar Card',
    pan: 'PAN Card',
    electricity_bill: 'Electricity Bill',
    msme_certificate: 'MSME/Udyam Certificate',
    gst_certificate: 'GST Certificate',
};

interface DocSignature {
    keywords: string[];
    numberPattern?: RegExp;
}

// Text is normalized to uppercase before matching, so keywords are written in caps.
// Keywords are deliberately specific to their document — generic phrases that show up
// on several Indian govt documents (e.g. "GOVERNMENT OF INDIA", "ADDRESS", "GST" as a
// bare substring) are avoided so an unrelated document doesn't false-positive a match.
const SIGNATURES: Record<DocumentType, DocSignature> = {
    aadhaar_front: {
        keywords: ['AADHAAR', 'AADHAR', 'UIDAI', 'UNIQUE IDENTIFICATION AUTHORITY'],
        numberPattern: /\b\d{4}\s?\d{4}\s?\d{4}\b/,
    },
    aadhaar_back: {
        keywords: ['AADHAAR', 'AADHAR', 'UIDAI', 'UNIQUE IDENTIFICATION AUTHORITY'],
        numberPattern: /\b\d{4}\s?\d{4}\s?\d{4}\b/,
    },
    pan: {
        keywords: ['INCOME TAX DEPARTMENT', 'PERMANENT ACCOUNT NUMBER'],
        numberPattern: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/,
    },
    electricity_bill: {
        keywords: ['ELECTRICITY', 'BIJLI', 'KWH', 'UNITS CONSUMED', 'DISCOM', 'METER NO', 'CONSUMER NO', 'VIDYUT', 'ENERGY BILL', 'POWER CORPORATION', 'ELECTRICITY BILL'],
    },
    msme_certificate: {
        keywords: ['UDYAM REGISTRATION', 'MSME', 'MICRO SMALL AND MEDIUM', 'UDYOG AADHAAR', 'MINISTRY OF MICRO'],
    },
    gst_certificate: {
        keywords: ['GOODS AND SERVICES TAX', 'GSTIN'],
    },
};

// Escape regex metacharacters and treat internal whitespace as flexible (\s+),
// since OCR output often collapses or adds extra spaces/line breaks.
const keywordToRegex = (keyword: string) => {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    return new RegExp(`\\b${escaped}\\b`);
};

const levenshtein = (a: string, b: string) => {
    const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            dp[i][j] = a[i - 1] === b[j - 1]
                ? dp[i - 1][j - 1]
                : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[a.length][b.length];
};

// PAN numbers are printed in a small embossed/italic font over a hologram, which OCR
// frequently misreads a character or two of (O/0, I/1, S/5, B/8...). Slide a window
// across the scanned text and accept a near-match instead of demanding a pixel-perfect
// read, since the platform still manually reviews every document afterwards.
const fuzzyContains = (haystack: string, needle: string, maxDistance: number) => {
    for (let i = 0; i <= haystack.length - (needle.length - maxDistance); i++) {
        for (const len of [needle.length - 1, needle.length, needle.length + 1]) {
            if (len < 1 || i + len > haystack.length) continue;
            if (levenshtein(haystack.slice(i, i + len), needle) <= maxDistance) return true;
        }
    }
    return false;
};

const matches = (text: string, type: DocumentType, expectedNumber?: string) => {
    const sig = SIGNATURES[type];
    const foundKeywords = sig.keywords.filter((k) => keywordToRegex(k).test(text));

    // OCR frequently drops/adds spaces inside the printed PAN number (small italic
    // font over a watermark), so also test a whitespace-stripped copy of the text.
    const compactText = text.replace(/\s+/g, '');
    const numberMatch = sig.numberPattern
        ? sig.numberPattern.test(text) || sig.numberPattern.test(compactText)
        : false;

    // If the user already typed their PAN number earlier in the form, finding that
    // number (exactly, or a near-miss allowing for OCR character misreads) in the
    // scanned text is a far stronger signal than the generic keyword/pattern check.
    const cleanedExpected = expectedNumber ? expectedNumber.replace(/[^A-Z0-9]/gi, '').toUpperCase() : '';
    const expectedNumberMatch = cleanedExpected.length === 10 && (
        compactText.includes(cleanedExpected) || fuzzyContains(compactText, cleanedExpected, 2)
    );

    return { isMatch: foundKeywords.length > 0 || numberMatch || expectedNumberMatch, foundKeywords };
};

let workerPromise: ReturnType<typeof createWorker> | null = null;
const getWorker = () => {
    if (!workerPromise) {
        workerPromise = createWorker('eng');
    }
    return workerPromise;
};

// Renders page 1 of a PDF to a canvas so it can go through the same OCR
// pipeline as an image — otherwise a PDF of any content sails through unchecked.
const pdfFirstPageToCanvas = async (file: File): Promise<HTMLCanvasElement> => {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
    ).toString();

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 2.5 });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({ canvas, viewport }).promise;
    return canvas;
};

export const validateDocumentOCR = async (
    file: File,
    type: DocumentType,
    expectedNumber?: string
): Promise<OCRResult> => {
    // Basic file validation - just check if it's an image
    const validImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    const isValidType = validImageTypes.includes(file.type);

    if (!isValidType) {
        return {
            success: false,
            text: '',
            foundKeywords: [],
            foundNumbers: [],
            error: "Please upload a valid image file (JPEG, PNG, WebP) or PDF."
        };
    }

    // File size check - max 5MB
    const maxSizeInMB = 5;
    if (file.size > maxSizeInMB * 1024 * 1024) {
        return {
            success: false,
            text: '',
            foundKeywords: [],
            foundNumbers: [],
            error: `File size must be less than ${maxSizeInMB}MB`
        };
    }

    const label = DOC_LABELS[type];

    try {
        const ocrSource: File | HTMLCanvasElement =
            file.type === 'application/pdf' ? await pdfFirstPageToCanvas(file) : file;

        const worker = await getWorker();
        const { data } = await worker.recognize(ocrSource as any);
        const rawText = data.text || '';
        const text = rawText.toUpperCase();

        const { isMatch, foundKeywords } = matches(text, type, expectedNumber);

        if (isMatch) {
            return { success: true, text: rawText, foundKeywords, foundNumbers: [] };
        }

        // Try to identify which document was actually uploaded, for a clearer error
        const conflictType = (Object.keys(SIGNATURES) as DocumentType[]).find((otherType) => {
            if (otherType === type) return false;
            return matches(text, otherType).isMatch;
        });

        if (conflictType) {
            return {
                success: false,
                text: rawText,
                foundKeywords: [],
                foundNumbers: [],
                error: `This looks like a ${DOC_LABELS[conflictType]}, not a ${label}. Please upload the correct document.`
            };
        }

        return {
            success: false,
            text: rawText,
            foundKeywords: [],
            foundNumbers: [],
            error: `Could not verify this as a valid ${label}. Please upload a clear photo of your ${label}.`
        };
    } catch (err) {
        console.error('Document OCR failed:', err);
        return {
            success: false,
            text: '',
            foundKeywords: [],
            foundNumbers: [],
            error: `Could not scan this document. Please upload a clear, well-lit photo of your ${label} and try again.`
        };
    }
};
