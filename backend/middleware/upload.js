const multer = require('multer');
const path = require('path');
const fs = require('fs');

// uploads/ is .gitignored (user-uploaded files aren't checked in), so it won't
// exist on a fresh clone or deploy unless something creates it. Without this,
// every upload (registration documents, visiting card, etc.) fails with ENOENT
// the first time, before the request even reaches a controller.
const UPLOAD_DIR = path.join(__dirname, '../uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Set storage engine
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Stays the same relative 'uploads/' multer always used — req.files[...].path
        // (saved verbatim into the DB and served back via express.static('uploads'))
        // must keep looking like "uploads/xyz.png", not an absolute filesystem path.
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

// Check file type by actual content (mimetype), not filename extension —
// filenames can be misleading (e.g. a PNG saved as "card.webp"), so matching
// on extension alone rejects perfectly valid files.
// Any image format + PDF/Word/Excel docs are allowed. Executable/script/markup
// types (html, svg, js, exe, etc.) stay blocked because /uploads is served
// publicly (server.js) and would otherwise allow stored-XSS / malware hosting.
const ALLOWED_MIMETYPES = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

function checkFileType(file, cb) {
    // image/svg+xml can embed <script> and is the one "image" type that is a
    // real stored-XSS vector when served back from a public URL — keep it out.
    const isImage = file.mimetype.startsWith('image/') && file.mimetype !== 'image/svg+xml';
    if (isImage || ALLOWED_MIMETYPES.has(file.mimetype)) {
        return cb(null, true);
    }
    cb(new Error(`File type "${file.mimetype}" is not allowed. Please upload an image, PDF, or Word/Excel document.`));
}

// Init upload
const upload = multer({
    storage: storage,
    limits: { 
        fileSize: 10000000, // 10MB limit per file
        fieldSize: 15000000 // 15MB limit for text fields (allows base64 strings if necessary)
    },
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    }
});

module.exports = upload;
