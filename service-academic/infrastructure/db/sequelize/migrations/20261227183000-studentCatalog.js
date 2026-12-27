import studentCatalog from '../../../../services/studentCatalog.js';

export default {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async transaction => {
      await queryInterface.sequelize.query(
        'ALTER TABLE course_offerings ADD COLUMN IF NOT EXISTS display_order INTEGER',
        { transaction },
      );
      await queryInterface.sequelize.query(studentCatalog, { transaction });
    });
  },
};
