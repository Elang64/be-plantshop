'use strict';

// Migration: create-promo-code
// Dibuat oleh: npx sequelize migration:generate --name create-promo-code
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('PromoCodes', {
      id: {
        allowNull:     false,
        autoIncrement: true,
        primaryKey:    true,
        type:          Sequelize.INTEGER,
      },
      code: {
        type:      Sequelize.STRING(50),
        allowNull: false,
        unique:    true,
      },
      discountPercent: {
        type:      Sequelize.DECIMAL(5, 2),
        allowNull: false,
      },
      maxUses: {
        type:         Sequelize.INTEGER,
        allowNull:    false,
        defaultValue: 1,
      },
      usedCount: {
        type:         Sequelize.INTEGER,
        allowNull:    false,
        defaultValue: 0,
      },
      isActive: {
        type:         Sequelize.BOOLEAN,
        allowNull:    false,
        defaultValue: true,
      },
      expiredAt: {
        type:      Sequelize.DATE,
        allowNull: true,
      },
      createdBy: {
        type:       Sequelize.INTEGER,
        allowNull:  false,
        references: { model: 'Users', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'RESTRICT',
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
    await queryInterface.dropTable('PromoCodes');
  },
};
