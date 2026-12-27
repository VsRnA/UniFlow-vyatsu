const { DataTypes: T } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    const columns = await queryInterface.describeTable('quizzes');
    const fields = {
      max_attempts: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 1,
      },
      pass_score: {
        type: T.INTEGER.UNSIGNED,
        allowNull: true,
      },
      allow_review: {
        type: T.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    };
    for (const [name, field] of Object.entries(fields)) {
      if (!columns[name]) await queryInterface.addColumn('quizzes', name, field);
    }
    const attempts = await queryInterface.describeTable('quiz_attempts');
    if (!attempts.ordinal) {
      await queryInterface.addColumn('quiz_attempts', 'ordinal', {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 1,
      });
    }
    const indexes = await queryInterface.showIndex('quiz_attempts');
    const byName = (name) => indexes.some((index) => index.name === name);
    if (!byName('quiz_attempt_order')) {
      await queryInterface.addIndex('quiz_attempts', ['quiz_id', 'user_id', 'ordinal'], {
        name: 'quiz_attempt_order',
        unique: true,
      });
    }
    if (!byName('user_active_attempts')) {
      await queryInterface.addIndex('quiz_attempts', ['user_id', 'score', 'deadline'], {
        name: 'user_active_attempts',
      });
    }
    const original = indexes.find((index) => index.unique
      && index.fields.map((field) => field.attribute).join(',') === 'quiz_id,user_id');
    if (original) await queryInterface.removeIndex('quiz_attempts', original.name);
  },
  async down(queryInterface) {
    // Restore uniqueness first. MySQL refuses rollback when it would lose attempt history.
    await queryInterface.addIndex('quiz_attempts', ['quiz_id', 'user_id'], {
      unique: true,
    });
    await queryInterface.removeIndex('quiz_attempts', 'user_active_attempts');
    await queryInterface.removeIndex('quiz_attempts', 'quiz_attempt_order');
    await queryInterface.removeColumn('quiz_attempts', 'ordinal');
    for (const field of ['allow_review', 'pass_score', 'max_attempts']) {
      await queryInterface.removeColumn('quizzes', field);
    }
  },
};
