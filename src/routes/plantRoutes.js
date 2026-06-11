const router      = require('express').Router();
const ctrl        = require('../controllers/plantController');
const { authenticate, authorize }  = require('../middlewares/auth');
const { uploadPlantImage }         = require('../middlewares/upload');

// ── Public (any visitor) ──────────────────────────────────────────────────
router.get('/',    ctrl.getPlants);
router.get('/:id', ctrl.getPlantById);

// ── Admin only ────────────────────────────────────────────────────────────
router.get('/admin/all', authenticate, authorize('admin'), ctrl.getAllPlantsAdmin);

// POST  – terima multipart/form-data (dengan file image) ATAU application/json
router.post(
  '/',
  authenticate,
  authorize('admin'),
  uploadPlantImage,          // multer: proses file "image" jika ada
  ctrl.createPlant
);

// PUT – sama, file image opsional
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  uploadPlantImage,
  ctrl.updatePlant
);

router.delete('/:id', authenticate, authorize('admin'), ctrl.deletePlant);

module.exports = router;
