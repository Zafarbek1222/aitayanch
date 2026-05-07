import bcrypt from 'bcryptjs';

const BCRYPT_SALT_ROUNDS = 10;

export default {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    // Seed Locations
    const locations = await queryInterface.bulkInsert('Locations', [
      { id: '11111111-1111-1111-1111-111111111111', name: 'Dhaka Central', region: 'Dhaka', isActive: true, createdAt: now, updatedAt: now },
      { id: '22222222-2222-2222-2222-222222222222', name: 'Chittagong South', region: 'Chittagong', isActive: true, createdAt: now, updatedAt: now },
      { id: '33333333-3333-3333-3333-333333333333', name: 'Rajshahi North', region: 'Rajshahi', isActive: true, createdAt: now, updatedAt: now },
      { id: '44444444-4444-4444-4444-444444444444', name: 'Khulna West', region: 'Khulna', isActive: true, createdAt: now, updatedAt: now },
      { id: '55555555-5555-5555-5555-555555555555', name: 'Sylhet East', region: 'Sylhet', isActive: true, createdAt: now, updatedAt: now },
    ], { returning: true });

    // Seed Super Admin
    const adminPassword = await bcrypt.hash('Admin@123', BCRYPT_SALT_ROUNDS);
    await queryInterface.bulkInsert('Users', [
      {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        name: 'Super Admin',
        email: 'admin@wirm.com',
        phone: '+8801000000001',
        password: adminPassword,
        role: 'super_admin',
        locationId: '11111111-1111-1111-1111-111111111111',
        isActive: true,
        onboardingCompleted: true,
        lastLogin: now,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    // Seed Staff
    const staff1Password = await bcrypt.hash('Staff@123', BCRYPT_SALT_ROUNDS);
    const staff2Password = await bcrypt.hash('Staff@123', BCRYPT_SALT_ROUNDS);
    await queryInterface.bulkInsert('Users', [
      {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        name: 'Staff Member 1',
        email: 'staff1@wirm.com',
        phone: '+8801000000010',
        password: staff1Password,
        role: 'staff',
        locationId: '11111111-1111-1111-1111-111111111111',
        isActive: true,
        onboardingCompleted: true,
        lastLogin: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
        name: 'Staff Member 2',
        email: 'staff2@wirm.com',
        phone: '+8801000000011',
        password: staff2Password,
        role: 'staff',
        locationId: '22222222-2222-2222-2222-222222222222',
        isActive: true,
        onboardingCompleted: true,
        lastLogin: now,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    // Seed Demo User
    const userPassword = await bcrypt.hash('User@123', BCRYPT_SALT_ROUNDS);
    await queryInterface.bulkInsert('Users', [
      {
        id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
        name: 'Demo User',
        email: 'user@wirm.com',
        phone: '+8801000000020',
        password: userPassword,
        role: 'user',
        locationId: '11111111-1111-1111-1111-111111111111',
        isActive: true,
        onboardingCompleted: true,
        lastLogin: now,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', null, {});
    await queryInterface.bulkDelete('Locations', null, {});
  },
};
