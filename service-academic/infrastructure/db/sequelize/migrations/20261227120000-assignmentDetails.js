import databaseLab from '../../../../services/databaseLab.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn('assignments', 'details', { type: Sequelize.JSONB }, { transaction });
      for (const [name, type] of Object.entries({
        attachments: Sequelize.JSONB,
        comment: Sequelize.TEXT,
        feedback: Sequelize.TEXT,
        reviewed_at: Sequelize.DATE,
        revision_due_at: Sequelize.DATE,
      })) {
        await queryInterface.addColumn('submissions', name, { type }, { transaction });
      }
      await queryInterface.sequelize.query(databaseLab, { transaction });
    });
  },
};
