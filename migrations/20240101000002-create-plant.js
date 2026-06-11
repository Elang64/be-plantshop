'use strict';

// Migration: create-plant
// Dibuat oleh: npx sequelize migration:generate --name create-plant
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Plants', {
      id: {
        allowNull:     false,
        autoIncrement: true,
        primaryKey:    true,
        type:          Sequelize.INTEGER,
      },
      name: {
        type:      Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type:      Sequelize.TEXT,
        allowNull: true,
      },
      price: {
        type:      Sequelize.DECIMAL(10, 2),
        allowNull: false,
        comment:   'Harga dalam USD',
      },
      stock: {
        type:         Sequelize.INTEGER,
        allowNull:    false,
        defaultValue: 0,
      },
      category: {
        type:      Sequelize.STRING,
        allowNull: true,
      },
      imageUrl: {
        type:      Sequelize.STRING(500),
        allowNull: true,
      },
      isActive: {
        type:         Sequelize.BOOLEAN,
        allowNull:    false,
        defaultValue: true,
      },
      createdAt: {
        allowNull: false,
        type:      Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type:      Sequelize.DATE,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Plants');
  },
};
