'use strict';
const { Op }       = require('sequelize');
const { PromoCode, User } = require('../../models');
const { success, created, notFound, badRequest, error } = require('../utils/response');

// POST /api/promo-codes/validate
const validatePromoCode = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return badRequest(res, 'code wajib diisi.');

    const promo = await PromoCode.findOne({
      where: {
        code:     code.toUpperCase(),
        isActive: true,
        [Op.or]:  [{ expiredAt: null }, { expiredAt: { [Op.gt]: new Date() } }],
      },
    });

    if (!promo)
      return badRequest(res, 'Kode promo tidak valid, sudah habis, atau kedaluwarsa.');

    // cek sisa pemakaian secara manual (hindari sequelize.col yang belum diimport)
    if (promo.usedCount >= promo.maxUses)
      return badRequest(res, 'Kode promo sudah mencapai batas pemakaian.');

    return success(
      res,
      { code: promo.code, discountPercent: promo.discountPercent },
      `Kode promo valid! Diskon ${promo.discountPercent}%.`
    );
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal memvalidasi kode promo.');
  }
};

// GET /api/promo-codes  (staff/admin)
const getAllPromoCodes = async (req, res) => {
  try {
    const codes = await PromoCode.findAll({
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }],
      order:   [['createdAt', 'DESC']],
    });
    return success(res, codes);
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal mengambil data kode promo.');
  }
};

// POST /api/promo-codes  (staff/admin)
const createPromoCode = async (req, res) => {
  try {
    const { code, discountPercent, maxUses = 1, expiredAt } = req.body;
    if (!code || discountPercent == null)
      return badRequest(res, 'code dan discountPercent wajib diisi.');

    const promo = await PromoCode.create({
      code, discountPercent, maxUses, expiredAt: expiredAt || null,
      createdBy: req.user.id,
    });
    return created(res, promo, 'Kode promo berhasil dibuat.');
  } catch (err) {
    if (err.name === 'SequelizeValidationError')  return badRequest(res, err.errors[0].message);
    if (err.name === 'SequelizeUniqueConstraintError') return badRequest(res, 'Kode promo sudah ada.');
    console.error(err);
    return error(res, 'Gagal membuat kode promo.');
  }
};

// PUT /api/promo-codes/:id  (staff/admin)
const updatePromoCode = async (req, res) => {
  try {
    const promo = await PromoCode.findByPk(req.params.id);
    if (!promo) return notFound(res, 'Kode promo tidak ditemukan.');

    const { discountPercent, maxUses, expiredAt, isActive } = req.body;
    const updates = {};
    if (discountPercent != null) updates.discountPercent = discountPercent;
    if (maxUses         != null) updates.maxUses         = maxUses;
    if (expiredAt       != null) updates.expiredAt       = expiredAt;
    if (isActive        != null) updates.isActive        = isActive;

    if (!Object.keys(updates).length) return badRequest(res, 'Tidak ada field yang diupdate.');
    await promo.update(updates);
    return success(res, promo, 'Kode promo berhasil diperbarui.');
  } catch (err) {
    if (err.name === 'SequelizeValidationError') return badRequest(res, err.errors[0].message);
    console.error(err);
    return error(res, 'Gagal memperbarui kode promo.');
  }
};

// DELETE /api/promo-codes/:id  (staff/admin)
const deletePromoCode = async (req, res) => {
  try {
    const promo = await PromoCode.findByPk(req.params.id);
    if (!promo) return notFound(res, 'Kode promo tidak ditemukan.');
    await promo.update({ isActive: false });
    return success(res, null, 'Kode promo dinonaktifkan.');
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal menghapus kode promo.');
  }
};

module.exports = { validatePromoCode, getAllPromoCodes, createPromoCode, updatePromoCode, deletePromoCode };
