'use strict';
const { Model } = require('sequelize');

// ── npx sequelize model:generate --name Order
//       --attributes userId:integer,promoCodeId:integer,subtotal:decimal,
//                    discountAmount:decimal,total:decimal,status:enum
module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      // Order dimiliki oleh User
      Order.belongsTo(models.User,      { foreignKey: 'userId',      as: 'user' });
      // Order bisa pakai PromoCode
      Order.belongsTo(models.PromoCode, { foreignKey: 'promoCodeId', as: 'promoCode' });
      // Order punya banyak OrderItem
      Order.hasMany(models.OrderItem,   { foreignKey: 'orderId',     as: 'items' });
    }
  }

  Order.init(
    {
      userId: {
        type:      DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      promoCodeId: {
        type:      DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'PromoCodes', key: 'id' },
      },
      subtotal: {
        type:      DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment:   'Total sebelum diskon (USD)',
      },
      discountAmount: {
        type:         DataTypes.DECIMAL(10, 2),
        allowNull:    false,
        defaultValue: 0,
      },
      total: {
        type:      DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment:   'Total setelah diskon (USD)',
      },
      status: {
        type:         DataTypes.ENUM('pending', 'paid', 'cancelled'),
        allowNull:    false,
        defaultValue: 'paid',
      },
    },
    {
      sequelize,
      modelName: 'Order',
      tableName: 'Orders',
    }
  );

  return Order;
};
