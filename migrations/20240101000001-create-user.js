'use strict';

// Migration: create-user
// Dibuat oleh: npx sequelize migration:generate --name create-user
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Users', {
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
      email: {
        type:      Sequelize.STRING,
        allowNull: false,
        unique:    true,
      },
      password: {
        type:      Sequelize.STRING,
        allowNull: false,
      },
      role: {
        type:         Sequelize.ENUM('admin', 'staff', 'user'),
        allowNull:    false,
        defaultValue: 'user',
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
    await queryInterface.dropTable('Users');
  },
};
