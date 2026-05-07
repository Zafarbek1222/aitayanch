import { beforeAll, afterAll, beforeEach, afterEach } from '@jest/globals';
import { sequelize } from '../src/config/database.js';

// Global test setup
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  
  // Connect to test database
  await sequelize.authenticate();
});

beforeEach(async () => {
  // Clean up database before each test
  await sequelize.sync({ force: true });
});

afterEach(async () => {
  // Clean up after each test
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  // Close database connection after all tests
  await sequelize.close();
});
