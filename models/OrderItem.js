'use strict';
const { Model } = require('sequelize');

// ── npx sequelize model:generate --name OrderItem
//       --attributes orderId:integer,plantId:integer,plantName:string,
//                    unitPrice:decimal,quantity:integer,subtotal:decimal
module.exports = (sequelize, DataTypes) => {
  class OrderItem extends Model {
    static associate(models) {
      // OrderItem masuk ke satu Order
      OrderItem.belongsTo(models.Order, { foreignKey: 'orderId', as: 'order' });
      // OrderItem merujuk ke satu Plant
      OrderItem.belongsTo(models.Plant, { foreignKey: 'plantId', as: 'plant' });
    }
  }

  OrderItem.init(
    {
      orderId: {
        type:      DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Orders', key: 'id' },
        onDelete:  'CASCADE',
      },
      plantId: {
        type:      DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Plants', key: 'id' },
      },
      plantName: {
        type:      DataTypes.STRING,
        allowNull: false,
        comment:   'Snapshot nama tumbuhan saat beli',
      },
      unitPrice: {
        type:      DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment:   'Snapshot harga saat beli (USD)',
      },
      quantity: {
        type:      DataTypes.INTEGER,
        allowNull: false,
        validate:  { min: { args: 1, msg: 'Quantity minimal 1' } },
      },
      subtotal: {
        type:      DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'OrderItem',
      tableName: 'OrderItems',
    }
  );

  return OrderItem;
};
