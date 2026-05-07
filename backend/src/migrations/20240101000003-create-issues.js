export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Issues', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      description: { type: Sequelize.TEXT, allowNull: false },
      status: {
        type: Sequelize.ENUM('pending', 'in_progress', 'redirected', 'completed', 'reopened'),
        allowNull: false, defaultValue: 'pending',
      },
      priority: { type: Sequelize.ENUM('low', 'medium', 'high', 'urgent'), allowNull: false, defaultValue: 'medium' },
      locationId: { type: Sequelize.UUID, allowNull: true, references: { model: 'Locations', key: 'id' } },
      assignedStaffId: { type: Sequelize.UUID, allowNull: true, references: { model: 'Users', key: 'id' } },
      userId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Users', key: 'id' } },
      reopenedCount: { type: Sequelize.INTEGER, defaultValue: 0 },
      userConfirmedResolved: { type: Sequelize.BOOLEAN, defaultValue: null },
      completedAt: { type: Sequelize.DATE, allowNull: true },
      reassignedFromStaffId: { type: Sequelize.UUID, allowNull: true, references: { model: 'Users', key: 'id' } },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('Issues');
  },
};
