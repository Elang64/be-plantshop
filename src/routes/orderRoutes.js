const router = require('express').Router();
const ctrl   = require('../controllers/orderController');
const { authenticate, authorize } = require('../middlewares/auth');

// ── User: own orders ──────────────────────────────────────────────────────
router.post('/',    authenticate, authorize('user'),          ctrl.createOrder);
router.get( '/',    authenticate, authorize('user'),          ctrl.getMyOrders);
router.get( '/:id', authenticate, authorize('user'),          ctrl.getOrderById);

// ── Admin: all orders ─────────────────────────────────────────────────────
router.get('/admin/all', authenticate, authorize('admin'),    ctrl.getAllOrdersAdmin);

module.exports = router;
