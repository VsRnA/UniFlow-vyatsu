const { DataTypes: T } = require('sequelize');

module.exports = {
  async up(query) {
    const columns = [
      ['study_groups', 'study_year', T.TINYINT.UNSIGNED],
      ['university_enrollments', 'semester', T.TINYINT.UNSIGNED],
      ['university_enrollments', 'subgroup', T.STRING(64)],
    ];
    for (const [table, column, type] of columns) {
      const fields = await query.describeTable(table);
      if (!fields[column]) await query.addColumn(table, column, { type, allowNull: true });
    }
  },
  async down() {
    throw new Error('Для отката сохраните импортированные учебные данные.');
  },
};
