'use strict';
const { User }     = require('../../models');
const { signToken } = require('../utils/jwt');
const { success, created, badRequest, error, unauthorized } = require('../utils/response');

// POST /api/auth/signup
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return badRequest(res, 'name, email, dan password wajib diisi.');

    const exists = await User.findOne({ where: { email } });
    if (exists) return badRequest(res, 'Email sudah terdaftar.');

    // Password di-hash otomatis oleh beforeCreate hook di model
    const user  = await User.create({ name, email, password, role: 'user' });
    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return created(res, { token, user }, 'Registrasi berhasil');
  } catch (err) {
    if (err.name === 'SequelizeValidationError') {
      return badRequest(res, err.errors[0].message);
    }
    console.error(err);
    return error(res, 'Signup gagal.');
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return badRequest(res, 'email dan password wajib diisi.');

    // Ambil beserta password (toJSON menyembunyikan password, jadi pakai raw)
    const user = await User.findOne({ where: { email } });
    if (!user) return badRequest(res, 'Email atau password salah.');

    const match = await user.validatePassword(password);
    if (!match) return badRequest(res, 'Email atau password salah.');

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    return success(res, { token, user }, 'Login berhasil');
  } catch (err) {
    console.error(err);
    return error(res, 'Login gagal.');
  }
};

// GET /api/auth/me
const me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return unauthorized(res, 'User tidak ditemukan.');
    return success(res, user);
  } catch (err) {
    console.error(err);
    return error(res, 'Gagal mengambil profil.');
  }
};

module.exports = { signup, login, me };
