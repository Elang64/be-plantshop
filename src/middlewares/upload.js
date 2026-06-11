const multer = require('multer');
const path   = require('path');
const fs     = require('fs');
const { v4: uuidv4 } = require('uuid');

// ── Pastikan folder uploads ada ───────────────────────────────────────────
const UPLOAD_DIR = path.join(__dirname, '../../uploads/plants');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// ── Storage config ────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    let ext = path.extname(file.originalname).toLowerCase();
    // Web kadang kirim tanpa extension — deteksi dari MIME
    if (!ext || ext === '.') {
      const mimeMap = {
        'image/jpeg': '.jpg', 'image/jpg': '.jpg',
        'image/png':  '.png', 'image/webp': '.webp',
        'image/gif':  '.gif',
      };
      ext = mimeMap[file.mimetype] || '.jpg';
    }
    const filename = `plant_${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// ── File filter: cek extension + MIME type ────────────────────────────────
const ALLOWED_MIMES = [
  'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif',
  // Browser/Flutter Web kadang kirim octet-stream — fallback ke extension
  'application/octet-stream',
];
const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  const mimeOk = ALLOWED_MIMES.includes(file.mimetype);
  const extOk  = ALLOWED_EXTS.includes(ext);

  if (mimeOk && extOk) {
    return cb(null, true);
  }
  // Jika MIME adalah octet-stream tapi extension valid → izinkan
  if (file.mimetype === 'application/octet-stream' && extOk) {
    return cb(null, true);
  }
  cb(new Error('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.'), false);
};

// ── Multer instance ───────────────────────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
});

/**
 * Middleware upload gambar tunggal (field: "image")
 * Dipakai di route POST /api/plants dan PUT /api/plants/:id
 */
const uploadPlantImage = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Ukuran file terlalu besar. Maksimal 5 MB.',
        });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
    // fileFilter error
    return res.status(400).json({ success: false, message: err.message });
  });
};

/**
 * Hapus file gambar lama dari disk (dipanggil saat update/delete)
 * @param {string|null} imageUrl – nilai image_url dari DB, misal "/uploads/plants/plant_xxx.jpg"
 */
const deleteImageFile = (imageUrl) => {
  if (!imageUrl) return;
  try {
    // imageUrl tersimpan sebagai path relatif, e.g. /uploads/plants/plant_xxx.jpg
    const filePath = path.join(__dirname, '../../', imageUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (e) {
    console.warn('⚠️  Gagal hapus file gambar:', e.message);
  }
};

module.exports = { uploadPlantImage, deleteImageFile, UPLOAD_DIR };
