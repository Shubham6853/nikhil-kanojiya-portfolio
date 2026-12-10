const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', 'public', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024, files: 30 },
  fileFilter: (_req, file, cb) => {
    const allowed = /^image\/(png|jpe?g|webp|gif)$/i.test(file.mimetype);
    cb(allowed ? null : new Error('Only PNG, JPG, WEBP, or GIF images are allowed'), allowed);
  }
});

module.exports = upload;
