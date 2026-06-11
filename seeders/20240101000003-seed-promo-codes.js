'use strict';

// Seeder: seed-promo-codes
// Dibuat oleh: npx sequelize seed:generate --name seed-promo-codes
module.exports = {
  async up(queryInterface) {
    // Ambil ID staff
    const [staff] = await queryInterface.sequelize.query(
      `SELECT id FROM Users WHERE role = 'staff' LIMIT 1`
    );
    const staffId = staff[0]?.id || 1;

    await queryInterface.bulkInsert('PromoCodes', [
      {
        code:            'WELCOME10',
        discountPercent: 10.00,
        maxUses:         100,
        usedCount:       0,
        isActive:        true,
        expiredAt:       new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 hari
        createdBy:       staffId,
        createdAt:       new Date(),
        updatedAt:       new Date(),
      },
      {
        code:            'PLANT25',
        discountPercent: 25.00,
        maxUses:         50,
        usedCount:       0,
        isActive:        true,
        expiredAt:       new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 hari
        createdBy:       staffId,
        createdAt:       new Date(),
        updatedAt:       new Date(),
      },
      {
        code:            'GREEN50',
        discountPercent: 50.00,
        maxUses:         10,
        usedCount:       0,
        isActive:        true,
        expiredAt:       new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),  // 7 hari
        createdBy:       staffId,
        createdAt:       new Date(),
        updatedAt:       new Date(),
      },
    ]);
    console.log('✅ PromoCodes seeded');
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('PromoCodes', null, {});
  },
};
