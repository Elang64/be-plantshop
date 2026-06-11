'use strict';
const { Op }    = require('sequelize');
const { Plant } = require('../../models');
const { deleteImageFile } = require('../middlewares/upload');
const { success, created, notFound, badRequest, error } = require('../utils/response');

// GET /api/plants
const getPlants = async (req, res) => {
  try {
    const { search = '', category = '', sort = '', page = 1, limit = 10 } = req.query;

    const where = { isActive: true };
    if (search)   where[Op.or] = [
      { name:        { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } },
    ];
    if (category) where.category = category;

    const order = sort === 'price_asc'  ? [['price', 'ASC']]
                : sort === 'price_desc' ? [['price', 'DESC']]
                :                        [['createdAt', 'DESC']];

    const pageNum  = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, parseInt(limit) || 10);
    const offset   = (pageNum - 1) * limitNum;

    const { count, rows } = await Plant.findAndCountAll({ where, order, limit: limitNum, offset });

    return success(res, {
      plants: rows,
      pagination: { total: count, page: pageNum, limit: limitNum, totalPages: Math.ceil(count / limitNum) },
    });
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal mengambil data tumbuhan.');
  }
};

// GET /api/plants/:id
const getPlantById = async (req, res) => {
  try {
    const plant = await Plant.findOne({ where: { id: req.params.id, isActive: true } });
    if (!plant) return notFound(res, 'Tumbuhan tidak ditemukan.');
    return success(res, plant);
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal mengambil data tumbuhan.');
  }
};

// GET /api/plants/admin/all  (admin)
const getAllPlantsAdmin = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 20 } = req.query;
    const where    = {};
    if (search) where[Op.or] = [
      { name:        { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } },
    ];
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));
    const { count, rows } = await Plant.findAndCountAll({
      where, order: [['createdAt', 'DESC']], limit: limitNum, offset: (pageNum - 1) * limitNum,
    });
    return success(res, {
      plants: rows,
      pagination: { total: count, page: pageNum, limit: limitNum, totalPages: Math.ceil(count / limitNum) },
    });
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal mengambil data tumbuhan.');
  }
};

// POST /api/plants  (admin)
const createPlant = async (req, res) => {
  try {
    const { name, description, price, stock, category } = req.body;
    if (!name || price == null || stock == null)
      return badRequest(res, 'name, price, dan stock wajib diisi.');

    let imageUrl = req.body.imageUrl || null;
    if (req.file) imageUrl = `/uploads/plants/${req.file.filename}`;

    const plant = await Plant.create({ name, description, price, stock, category, imageUrl });
    return created(res, plant, 'Tumbuhan berhasil ditambahkan.');
  } catch (err) {
    if (err.name === 'SequelizeValidationError')
      return badRequest(res, err.errors[0].message);
    console.error(err);
    return error(res, 'Gagal menambahkan tumbuhan.');
  }
};

// PUT /api/plants/:id  (admin)
const updatePlant = async (req, res) => {
  try {
    const plant = await Plant.findByPk(req.params.id);
    if (!plant) return notFound(res, 'Tumbuhan tidak ditemukan.');

    const { name, description, price, stock, category, isActive } = req.body;
    const updates = {};

    if (name        != null) updates.name        = name;
    if (description != null) updates.description = description;
    if (price       != null) updates.price       = price;
    if (stock       != null) updates.stock       = stock;
    if (category    != null) updates.category    = category;
    if (isActive    != null) updates.isActive    = isActive;

    if (req.file) {
      deleteImageFile(plant.imageUrl);
      updates.imageUrl = `/uploads/plants/${req.file.filename}`;
    } else if (req.body.imageUrl != null) {
      if (req.body.imageUrl === '' && plant.imageUrl) deleteImageFile(plant.imageUrl);
      updates.imageUrl = req.body.imageUrl || null;
    }

    if (!Object.keys(updates).length) return badRequest(res, 'Tidak ada field yang diupdate.');

    await plant.update(updates);
    return success(res, plant, 'Tumbuhan berhasil diperbarui.');
  } catch (err) {
    if (err.name === 'SequelizeValidationError')
      return badRequest(res, err.errors[0].message);
    console.error(err);
    return error(res, 'Gagal memperbarui tumbuhan.');
  }
};

// DELETE /api/plants/:id  (admin, soft delete)
const deletePlant = async (req, res) => {
  try {
    const plant = await Plant.findByPk(req.params.id);
    if (!plant) return notFound(res, 'Tumbuhan tidak ditemukan.');
    await plant.update({ isActive: false });
    return success(res, null, 'Tumbuhan berhasil dihapus.');
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal menghapus tumbuhan.');
  }
};

module.exports = { getPlants, getPlantById, getAllPlantsAdmin, createPlant, updatePlant, deletePlant };
