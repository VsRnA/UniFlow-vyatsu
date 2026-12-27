const { DataTypes: T } = require('sequelize');

const table = 'student_notices';
module.exports = {
  async up(queryInterface) {
    const columns = await queryInterface.describeTable(table);
    if (!columns.target_kind) {
      await queryInterface.addColumn(table, 'target_kind', {
        type: T.STRING(24),
        allowNull: true,
      });
    }
    if (!columns.target_id) {
      await queryInterface.addColumn(table, 'target_id', {
        type: T.INTEGER.UNSIGNED,
        allowNull: true,
      });
    }
  },
  async down(queryInterface) {
    await queryInterface.removeColumn(table, 'target_id');
    await queryInterface.removeColumn(table, 'target_kind');
  },
};
