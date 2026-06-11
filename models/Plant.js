'use strict';
const { Model } = require('sequelize');

// ── npx sequelize model:generate --name Plant
//       --attributes name:string,description:text,price:decimal,
//                    stock:integer,category:string,imageUrl:string,isActive:boolean
module.exports = (sequelize, DataTypes) => {
  class Plant extends Model {
    static associate(models) {
      // Plant bisa masuk ke banyak OrderItem
      Plant.hasMany(models.OrderItem, { foreignKey: 'plantId', as: 'orderItems' });
    }

    // Getter: harga format USD
    get formattedPrice() {
      return `$${parseFloat(this.price).toFixed(2)}`;
    }

    // Getter: apakah stok tersedia
    get inStock() {
      return this.stock > 0;
    }
  }

  Plant.init(
    {
      name: {
        type:      DataTypes.STRING,
        allowNull: false,
        validate:  { notEmpty: { msg: 'Nama tumbuhan tidak boleh kosong' } },
      },
      description: {
        type:      DataTypes.TEXT,
        allowNull: true,
      },
      price: {
        type:      DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment:   'Harga dalam USD',
        validate:  { min: { args: [0], msg: 'Harga tidak boleh negatif' } },
      },
      stock: {
        type:         DataTypes.INTEGER,
        allowNull:    false,
        defaultValue: 0,
        validate:     { min: { args: [0], msg: 'Stok tidak boleh negatif' } },
      },
      category: {
        type:      DataTypes.STRING,
        allowNull: true,
      },
      imageUrl: {
        type:      DataTypes.STRING(500),
        allowNull: true,
        comment:   'Path file upload atau URL eksternal',
      },
      isActive: {
        type:         DataTypes.BOOLEAN,
        allowNull:    false,
        defaultValue: true,
        comment:      'false = soft deleted',
      },
    },
    {
      sequelize,
      modelName: 'Plant',
      tableName: 'Plants',
      scopes: {
        // Default scope: hanya tampilkan yang aktif
        active: { where: { isActive: true } },
      },
    }
  );

  return Plant;
};
