'use strict';
const { Model } = require('sequelize');
const bcrypt    = require('bcryptjs');

// ── npx sequelize model:generate --name User
//       --attributes name:string,email:string,password:string,role:enum
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      // User bisa punya banyak Order
      User.hasMany(models.Order, { foreignKey: 'userId', as: 'orders' });
      // User (staff/admin) bisa buat banyak PromoCode
      User.hasMany(models.PromoCode, { foreignKey: 'createdBy', as: 'promoCodes' });
    }

    // Instance method: cek password
    async validatePassword(password) {
      return bcrypt.compare(password, this.password);
    }

    // Sembunyikan password di response JSON
    toJSON() {
      const val = { ...this.get() };
      delete val.password;
      return val;
    }
  }

  User.init(
    {
      name: {
        type:         DataTypes.STRING,
        allowNull:    false,
        validate:     { notEmpty: { msg: 'Nama tidak boleh kosong' } },
      },
      email: {
        type:         DataTypes.STRING,
        allowNull:    false,
        unique:       { msg: 'Email sudah terdaftar' },
        validate:     { isEmail: { msg: 'Format email tidak valid' } },
      },
      password: {
        type:         DataTypes.STRING,
        allowNull:    false,
        validate:     {
          len: { args: [6, 255], msg: 'Password minimal 6 karakter' },
        },
      },
      role: {
        type:         DataTypes.ENUM('admin', 'staff', 'user'),
        allowNull:    false,
        defaultValue: 'user',
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'Users',
      hooks: {
        // Hash password otomatis sebelum simpan
        beforeCreate: async (user) => {
          user.password = await bcrypt.hash(user.password, 10);
        },
        beforeUpdate: async (user) => {
          if (user.changed('password')) {
            user.password = await bcrypt.hash(user.password, 10);
          }
        },
      },
    }
  );

  return User;
};
