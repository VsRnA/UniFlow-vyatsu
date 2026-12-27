const seedTaskQuizzes = require('../src/services/taskQuizzes.cjs');
const { DataTypes: T } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    const columns = await queryInterface.describeTable('quizzes');
    const fields = {
      subject: { type: T.STRING(180) },
      opens_at: { type: T.DATE },
      due_at: { type: T.DATE },
      training: { type: T.BOOLEAN, allowNull: false, defaultValue: false },
    };
    for (const [name, field] of Object.entries(fields)) {
      if (!columns[name]) await queryInterface.addColumn('quizzes', name, field);
    }
    await queryInterface.sequelize.transaction(transaction => seedTaskQuizzes(queryInterface.sequelize, transaction));
  },
};
