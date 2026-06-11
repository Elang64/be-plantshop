require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

const authRoutes  = require('./routes/authRoutes');
const plantRoutes = require('./routes/plantRoutes');
const promoRoutes = require('./routes/promoRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Test koneksi Sequelize
const { sequelize } = require('../models');

const app  = express();
const PORT = process.env.PORT || 3000;

// Pastikan folder uploads ada
const uploadsDir = path.join(__dirname, '../uploads/plants');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// ── Middlewares ───────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files – akses gambar via /uploads/plants/<filename>
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Request logger
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// ── Health check ──────────────────────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ status: 'ok', service: 'Plant Shop API (Sequelize)', timestamp: new Date() })
);

// ── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/plants',      plantRoutes);
app.use('/api/promo-codes', promoRoutes);
app.use('/api/orders',      orderRoutes);

// ── 404 ───────────────────────────────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found.` })
);

// ── Error handler ─────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ── Start ─────────────────────────────────────────────────────────────────
sequelize.authenticate()
  .then(() => {
    console.log('\n🌿 ================================');
    console.log('🌿  Database terhubung ✅');
    app.listen(PORT, () => {
      console.log(`🌿  Server: http://localhost:${PORT}`);
      console.log(`🌿  Uploads: http://localhost:${PORT}/uploads/plants/`);
      console.log('🌿 ================================\n');
    });
  })
  .catch(err => {
    console.error('❌ Koneksi database gagal:', err.message);
    process.exit(1);
  });

module.exports = app;
