/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('course_materials', 'file_object_key', {
      type: Sequelize.STRING(512), allowNull: true,
    });
    await queryInterface.addColumn('course_materials', 'file_name', {
      type: Sequelize.STRING(255), allowNull: true,
    });
    await queryInterface.addColumn('course_materials', 'content_type', {
      type: Sequelize.STRING(128), allowNull: true,
    });
    await queryInterface.addColumn('course_materials', 'file_size', {
      type: Sequelize.BIGINT, allowNull: true,
    });
    await queryInterface.addIndex('course_materials', ['file_object_key'], {
      unique: true,
      name: 'course_materials_file_object_key_uq',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('course_materials', 'course_materials_file_object_key_uq');
    await queryInterface.removeColumn('course_materials', 'file_size');
    await queryInterface.removeColumn('course_materials', 'content_type');
    await queryInterface.removeColumn('course_materials', 'file_name');
    await queryInterface.removeColumn('course_materials', 'file_object_key');
  },
};
