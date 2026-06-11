'use strict';
const { Model } = require('sequelize');

// ── npx sequelize model:generate --name PromoCode
//       --attributes code:string,discountPercent:decimal,maxUses:integer,
//                    usedCount:integer,isActive:boolean,expiredAt:date,createdBy:integer
module.exports = (sequelize, DataTypes) => {
  class PromoCode extends Model {
    static associate(models) {
      // PromoCode dibuat oleh User (staff/admin)
      PromoCode.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
      // PromoCode bisa dipakai di banyak Order
      PromoCode.hasMany(models.Order, { foreignKey: 'promoCodeId', as: 'orders' });
    }

    // Cek apakah promo masih valid
    get isValid() {
      const notExpired = !this.expiredAt || new Date(this.expiredAt) > new Date();
      const hasUses    = this.usedCount < this.maxUses;
      return this.isActive && notExpired && hasUses;
    }
  }

  PromoCode.init(
    {
      code: {
        type:      DataTypes.STRING(50),
        allowNull: false,
        unique:    { msg: 'Kode promo sudah ada' },
        set(val) { this.setDataValue('code', val.toUpperCase()); },
      },
      discountPercent: {
        type:      DataTypes.DECIMAL(5, 2),
        allowNull: false,
        comment:   'Nilai 0–100 persen',
        validate:  {
          min: { args: 1,   msg: 'Diskon minimal 1%' },
          max: { args: 100, msg: 'Diskon maksimal 100%' },
        },
      },
      maxUses: {
        type:         DataTypes.INTEGER,
        allowNull:    false,
        defaultValue: 1,
        validate:     { min: { args: 1, msg: 'Minimal 1 penggunaan' } },
      },
      usedCount: {
        type:         DataTypes.INTEGER,
        allowNull:    false,
        defaultValue: 0,
      },
      isActive: {
        type:         DataTypes.BOOLEAN,
        allowNull:    false,
        defaultValue: true,
      },
      expiredAt: {
        type:      DataTypes.DATE,
        allowNull: true,
        comment:   'NULL = tidak ada batas waktu',
      },
      createdBy: {
        type:      DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
    },
    {
      sequelize,
      modelName: 'PromoCode',
      tableName: 'PromoCodes',
    }
  );

  return PromoCode;
};
