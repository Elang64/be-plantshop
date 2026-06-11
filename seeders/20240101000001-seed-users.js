'use strict';
const bcrypt = require('bcryptjs');

// Seeder: seed-users
// Dibuat oleh: npx sequelize seed:generate --name seed-users
module.exports = {
  async up(queryInterface) {
    const hash = (p) => bcrypt.hashSync(p, 10);

    await queryInterface.bulkInsert('Users', [
      {
        name:      'Admin Plant',
        email:     'admin@plantshop.com',
        password:  hash('admin123'),
        role:      'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name:      'Staff Promo',
        email:     'staff@plantshop.com',
        password:  hash('staff123'),
        role:      'staff',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name:      'John Buyer',
        email:     'john@example.com',
        password:  hash('user123'),
        role:      'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    console.log('✅ Users seeded');
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', null, {});
  },
};
