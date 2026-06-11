const router = require('express').Router();
const ctrl   = require('../controllers/promoController');
const { authenticate, authorize } = require('../middlewares/auth');

// ── Logged-in user: validate a code before checkout ───────────────────────
router.post('/validate', authenticate, ctrl.validatePromoCode);

// ── Staff (& admin) only ──────────────────────────────────────────────────
router.get( '/',    authenticate, authorize('staff', 'admin'), ctrl.getAllPromoCodes);
router.post('/',    authenticate, authorize('staff', 'admin'), ctrl.createPromoCode);
router.put( '/:id', authenticate, authorize('staff', 'admin'), ctrl.updatePromoCode);
router.delete('/:id', authenticate, authorize('staff', 'admin'), ctrl.deletePromoCode);

module.exports = router;
