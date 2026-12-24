export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('course_offerings', 'external_id', {
      type: Sequelize.STRING(128), allowNull: true, unique: true,
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('course_offerings', 'external_id');
  },
};
