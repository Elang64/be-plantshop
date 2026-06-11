'use strict';

// Migration: create-order
// Dibuat oleh: npx sequelize migration:generate --name create-order
module.exports = {
  async up(queryInterface, Sequelize) {
    // ── Orders ────────────────────────────────────────────────────────────
    await queryInterface.createTable('Orders', {
      id: {
        allowNull:     false,
        autoIncrement: true,
        primaryKey:    true,
        type:          Sequelize.INTEGER,
      },
      userId: {
        type:       Sequelize.INTEGER,
        allowNull:  false,
        references: { model: 'Users', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'RESTRICT',
      },
      promoCodeId: {
        type:       Sequelize.INTEGER,
        allowNull:  true,
        references: { model: 'PromoCodes', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'SET NULL',
      },
      subtotal: {
        type:      Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      discountAmount: {
        type:         Sequelize.DECIMAL(10, 2),
        allowNull:    false,
        defaultValue: 0,
      },
      total: {
        type:      Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      status: {
        type:         Sequelize.ENUM('pending', 'paid', 'cancelled'),
        allowNull:    false,
        defaultValue: 'paid',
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

    // ── OrderItems ────────────────────────────────────────────────────────
    await queryInterface.createTable('OrderItems', {
      id: {
        allowNull:     false,
        autoIncrement: true,
        primaryKey:    true,
        type:          Sequelize.INTEGER,
      },
      orderId: {
        type:       Sequelize.INTEGER,
        allowNull:  false,
        references: { model: 'Orders', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'CASCADE',
      },
      plantId: {
        type:       Sequelize.INTEGER,
        allowNull:  false,
        references: { model: 'Plants', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'RESTRICT',
      },
      plantName: {
        type:      Sequelize.STRING,
        allowNull: false,
      },
      unitPrice: {
        type:      Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      quantity: {
        type:      Sequelize.INTEGER,
        allowNull: false,
      },
      subtotal: {
        type:      Sequelize.DECIMAL(10, 2),
        allowNull: false,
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
    await queryInterface.dropTable('OrderItems');
    await queryInterface.dropTable('Orders');
  },
};
