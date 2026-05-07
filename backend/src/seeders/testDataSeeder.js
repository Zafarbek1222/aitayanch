import bcrypt from 'bcryptjs';
import { 
  User, 
  Location, 
  Category, 
  Issue,
  sequelize 
} from '../models/index.js';
import logger from '../config/logger.js';

export const seedTestData = async () => {
  try {
    // Clear existing data
    // Note: In a real seeder we don't usually sync force: true
    // but this specific script seems intended for that.
    
    // Create test locations
    const locations = await Location.bulkCreate([
      {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Tashkent City',
        region: 'Tashkent',
        address: 'Tashkent, Uzbekistan',
        latitude: 41.2995,
        longitude: 69.2401,
        isActive: true
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Samarkand Region',
        region: 'Samarkand',
        address: 'Samarkand, Uzbekistan',
        latitude: 39.6542,
        longitude: 66.9597,
        isActive: true
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        name: 'Bukhara City',
        region: 'Bukhara',
        address: 'Bukhara, Uzbekistan',
        latitude: 39.7747,
        longitude: 64.4286,
        isActive: true
      }
    ], { ignoreDuplicates: true });

    // Create test categories
    const categories = await Category.bulkCreate([
      {
        id: '660e8400-e29b-41d4-a716-446655440000',
        name: 'Infrastructure',
        nameUz: 'Infrastruktura',
        description: 'Issues related to roads, water, electricity, and other infrastructure',
        icon: 'building',
        color: '#3b82f6',
        sortOrder: 1,
        isActive: true
      },
      {
        id: '660e8400-e29b-41d4-a716-446655440001',
        name: 'Public Services',
        nameUz: 'Jamoat xizmatlari',
        description: 'Issues with public services and utilities',
        icon: 'users',
        color: '#10b981',
        sortOrder: 2,
        isActive: true
      },
      {
        id: '660e8400-e29b-41d4-a716-446655440002',
        name: 'Safety',
        nameUz: 'Xavfsizlik',
        description: 'Safety and security concerns',
        icon: 'shield',
        color: '#ef4444',
        sortOrder: 3,
        isActive: true
      },
      {
        id: '660e8400-e29b-41d4-a716-446655440003',
        name: 'Environment',
        nameUz: 'Atro-muhit',
        description: 'Environmental issues and pollution',
        icon: 'leaf',
        color: '#22c55e',
        sortOrder: 4,
        isActive: true
      }
    ], { ignoreDuplicates: true });

    // Hash passwords
    const userPassword = await bcrypt.hash('Test123456!', 10);
    const staffPassword = await bcrypt.hash('Staff123456!', 10);
    const adminPassword = await bcrypt.hash('Admin123456!', 10);

    // Create test users
    const users = await User.bulkCreate([
      {
        id: '770e8400-e29b-41d4-a716-446655440000',
        name: 'Test User',
        email: 'user@test.com',
        phone: '+998901234567',
        password: userPassword,
        role: 'user',
        locationId: '550e8400-e29b-41d4-a716-446655440000',
        isActive: true,
        onboardingCompleted: true,
        emailVerified: true,
        phoneVerified: true,
        department: null,
        position: null
      },
      {
        id: '770e8400-e29b-41d4-a716-446655440001',
        name: 'Test Staff',
        email: 'staff@test.com',
        phone: '+998902345678',
        password: staffPassword,
        role: 'staff',
        locationId: '550e8400-e29b-41d4-a716-446655440000',
        isActive: true,
        onboardingCompleted: true,
        emailVerified: true,
        phoneVerified: true,
        department: 'Public Works',
        position: 'Community Officer'
      },
      {
        id: '770e8400-e29b-41d4-a716-446655440002',
        name: 'Test Admin',
        email: 'admin@test.com',
        phone: '+998903456789',
        password: adminPassword,
        role: 'super_admin',
        locationId: '550e8400-e29b-41d4-a716-446655440000',
        isActive: true,
        onboardingCompleted: true,
        emailVerified: true,
        phoneVerified: true,
        department: 'IT Department',
        position: 'System Administrator'
      }
    ], { ignoreDuplicates: true });

    // Create test issues
    const issues = await Issue.bulkCreate([
      {
        id: '880e8400-e29b-41d4-a716-446655440000',
        title: 'Broken Street Light',
        description: 'There is a broken street light on the main road near the market. It has been broken for over a week and poses a safety hazard for pedestrians at night.',
        status: 'pending',
        priority: 'high',
        userId: '770e8400-e29b-41d4-a716-446655440000',
        locationId: '550e8400-e29b-41d4-a716-446655440000',
        categoryId: '660e8400-e29b-41d4-a716-446655440000',
        anonymous: false,
        satisfactionRating: null,
        views: 0
      },
      {
        id: '880e8400-e29b-41d4-a716-446655440001',
        title: 'Water Supply Issue',
        description: 'Water pressure has been very low in our neighborhood for the past 3 days. Many residents are affected.',
        status: 'in_progress',
        priority: 'medium',
        userId: '770e8400-e29b-41d4-a716-446655440000',
        locationId: '550e8400-e29b-41d4-a716-446655440001',
        categoryId: '660e8400-e29b-41d4-a716-446655440001',
        anonymous: false,
        satisfactionRating: null,
        views: 5
      },
      {
        id: '880e8400-e29b-41d4-a716-446655440002',
        title: 'Garbage Collection Problem',
        description: 'Garbage has not been collected for over a week in our area. This is causing hygiene issues.',
        status: 'completed',
        priority: 'medium',
        userId: '770e8400-e29b-41d4-a716-446655440000',
        locationId: '550e8400-e29b-41d4-a716-446655440002',
        categoryId: '660e8400-e29b-41d4-a716-446655440001',
        anonymous: true,
        satisfactionRating: 4,
        views: 12
      }
    ], { ignoreDuplicates: true });

    logger.info('Test data seeded successfully');
    return {
      users: users.length,
      locations: locations.length,
      categories: categories.length,
      issues: issues.length
    };

  } catch (error) {
    logger.error('Error seeding test data:', error);
    throw error;
  }
};

export default {
  async up(queryInterface, Sequelize) {
    await seedTestData();
  },

  async down(queryInterface, Sequelize) {
    // Optional: add logic to remove test data
    await queryInterface.bulkDelete('Issues', { id: { [Sequelize.Op.like]: '880e8400%' } });
    await queryInterface.bulkDelete('Users', { id: { [Sequelize.Op.like]: '770e8400%' } });
    await queryInterface.bulkDelete('Categories', { id: { [Sequelize.Op.like]: '660e8400%' } });
    await queryInterface.bulkDelete('Locations', { id: { [Sequelize.Op.like]: '550e8400%' } });
  }
};
