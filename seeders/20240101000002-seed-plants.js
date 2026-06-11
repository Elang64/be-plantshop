'use strict';

// Seeder: seed-plants
// Dibuat oleh: npx sequelize seed:generate --name seed-plants
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('Plants', [
      { name: 'Monstera Deliciosa', description: 'Tropical split-leaf plant, perfect for indoors.', price: 24.99, stock: 50, category: 'Indoor',    imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Peace Lily',        description: 'Elegant white flower, great air purifier.',        price: 14.99, stock: 100, category: 'Indoor',   imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Cactus Mix',        description: 'Collection of 3 small desert cacti.',              price:  9.99, stock: 200, category: 'Succulent', imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Snake Plant',       description: 'Low-maintenance, thrives in low light.',            price: 19.99, stock: 75,  category: 'Indoor',   imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Bird of Paradise',  description: 'Large dramatic tropical foliage.',                  price: 59.99, stock: 20,  category: 'Tropical', imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Lavender',          description: 'Fragrant purple blooms, great for garden.',         price:  8.99, stock: 150, category: 'Outdoor',  imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Fiddle Leaf Fig',   description: 'Popular large-leaf indoor tree.',                   price: 49.99, stock: 30,  category: 'Indoor',   imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Aloe Vera',         description: 'Medicinal succulent, easy to care for.',            price: 12.99, stock: 80,  category: 'Succulent',imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Pothos',            description: 'Trailing vine, nearly indestructible.',             price:  7.99, stock: 120, category: 'Indoor',   imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'ZZ Plant',          description: 'Glossy leaves, tolerates neglect.',                 price: 22.99, stock: 60,  category: 'Indoor',   imageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
    ]);
    console.log('✅ Plants seeded');
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Plants', null, {});
  },
};
