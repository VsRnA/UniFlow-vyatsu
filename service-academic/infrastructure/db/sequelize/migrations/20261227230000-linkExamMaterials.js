import examCatalog from '../../../../services/examCatalog.js';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async transaction => {
      await queryInterface.createTable('exam_questions', {
        subject: { type: Sequelize.STRING(255), primaryKey: true },
        position: { type: Sequelize.INTEGER, primaryKey: true },
        prompt: { type: Sequelize.TEXT, allowNull: false },
      }, { transaction });
      await queryInterface.addColumn('course_materials', 'linked_material_id', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'course_materials', key: 'id' },
        onDelete: 'SET NULL',
      }, { transaction });
      await queryInterface.addIndex('course_materials', ['linked_material_id'], {
        name: 'course_materials_link_idx', transaction,
      });
      await queryInterface.sequelize.query(examCatalog, { transaction });
    });
  },
};
