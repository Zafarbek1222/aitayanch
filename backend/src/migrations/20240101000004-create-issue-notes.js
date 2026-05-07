export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('IssueNotes', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      content: { type: Sequelize.TEXT, allowNull: false },
      isInternal: { type: Sequelize.BOOLEAN, defaultValue: true },
      issueId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Issues', key: 'id' }, onDelete: 'CASCADE' },
      staffId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Users', key: 'id' } },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('IssueNotes');
  },
};
