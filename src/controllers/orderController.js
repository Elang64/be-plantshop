'use strict';
const { Op }       = require('sequelize');
const { Order, OrderItem, Plant, PromoCode, User } = require('../../models');
const db           = require('../../models');
const { success, created, notFound, badRequest, error } = require('../utils/response');

// POST /api/orders
const createOrder = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { items, promo_code } = req.body;
    if (!items || !Array.isArray(items) || !items.length)
      return badRequest(res, 'items array wajib diisi.');

    // Validasi dan fetch plants
    const plantIds = items.map(i => i.plant_id);
    const plants   = await Plant.findAll({ where: { id: plantIds, isActive: true } });
    if (plants.length !== plantIds.length)
      return notFound(res, 'Satu atau lebih tumbuhan tidak ditemukan.');

    const plantMap = {};
    plants.forEach(p => (plantMap[p.id] = p));

    for (const item of items) {
      if (!item.plant_id || !item.quantity || item.quantity < 1)
        return badRequest(res, 'Setiap item wajib punya plant_id dan quantity >= 1.');
      if (plantMap[item.plant_id].stock < item.quantity)
        return badRequest(res, `Stok "${plantMap[item.plant_id].name}" tidak cukup.`);
    }

    // Hitung subtotal
    let subtotal = 0;
    const orderItems = items.map(item => {
      const p    = plantMap[item.plant_id];
      const line = parseFloat(p.price) * item.quantity;
      subtotal  += line;
      return { plantId: p.id, plantName: p.name, unitPrice: p.price, quantity: item.quantity, subtotal: line };
    });

    // Promo code
    let discountAmount = 0;
    let promoCodeId    = null;
    if (promo_code) {
      const promo = await PromoCode.findOne({
        where: {
          code:      promo_code.toUpperCase(),
          isActive:  true,
          [Op.or]:   [{ expiredAt: null }, { expiredAt: { [Op.gt]: new Date() } }],
        },
        lock: t.LOCK.UPDATE,
        transaction: t,
      });
      if (!promo || promo.usedCount >= promo.maxUses)
        return badRequest(res, 'Kode promo tidak valid atau sudah habis.');

      promoCodeId    = promo.id;
      discountAmount = parseFloat((subtotal * promo.discountPercent / 100).toFixed(2));
      await promo.increment('usedCount', { transaction: t });
    }

    const total = parseFloat((subtotal - discountAmount).toFixed(2));

    // Buat order
    const order = await Order.create(
      { userId: req.user.id, promoCodeId, subtotal, discountAmount, total, status: 'paid' },
      { transaction: t }
    );

    // Buat order items & kurangi stok
    for (const oi of orderItems) {
      await OrderItem.create({ ...oi, orderId: order.id }, { transaction: t });
      await Plant.decrement('stock', { by: oi.quantity, where: { id: oi.plantId }, transaction: t });
    }

    await t.commit();

    // Kembalikan data lengkap
    const fullOrder = await Order.findByPk(order.id, {
      include: [
        { model: OrderItem, as: 'items' },
        { model: PromoCode, as: 'promoCode', attributes: ['code'] },
      ],
    });

    return created(res, {
      order: fullOrder,
      summary: {
        subtotal:      `$${subtotal.toFixed(2)}`,
        discount:      `$${discountAmount.toFixed(2)}`,
        total:         `$${total.toFixed(2)}`,
        promoApplied:  promo_code ? promo_code.toUpperCase() : null,
      },
    }, 'Pesanan berhasil dibuat dan dibayar! 🌿');
  } catch (err) {
    await t.rollback();
    console.error(err);
    return error(res, 'Gagal membuat pesanan.');
  }
};

// GET /api/orders
const getMyOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));

    const { count, rows } = await Order.findAndCountAll({
      where:   { userId: req.user.id },
      include: [
        { model: OrderItem, as: 'items' },
        { model: PromoCode, as: 'promoCode', attributes: ['code'] },
      ],
      order:  [['createdAt', 'DESC']],
      limit:  limitNum,
      offset: (pageNum - 1) * limitNum,
    });
    return success(res, {
      orders: rows,
      pagination: { total: count, page: pageNum, limit: limitNum, totalPages: Math.ceil(count / limitNum) },
    });
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal mengambil data pesanan.');
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where:   { id: req.params.id, userId: req.user.id },
      include: [
        { model: OrderItem, as: 'items' },
        { model: PromoCode, as: 'promoCode', attributes: ['code'] },
      ],
    });
    if (!order) return notFound(res, 'Pesanan tidak ditemukan.');
    return success(res, order);
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal mengambil pesanan.');
  }
};

// GET /api/orders/admin/all  (admin)
const getAllOrdersAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const where    = status ? { status } : {};
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        { model: User,      as: 'user',      attributes: ['id', 'name', 'email'] },
        { model: OrderItem, as: 'items' },
        { model: PromoCode, as: 'promoCode', attributes: ['code'] },
      ],
      order:  [['createdAt', 'DESC']],
      limit:  limitNum,
      offset: (pageNum - 1) * limitNum,
    });
    return success(res, {
      orders: rows,
      pagination: { total: count, page: pageNum, limit: limitNum, totalPages: Math.ceil(count / limitNum) },
    });
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal mengambil semua pesanan.');
  }
};

module.exports = { createOrder, getMyOrders, getOrderById, getAllOrdersAdmin };
