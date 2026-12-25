/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('schedules', 'lesson_type', {
      type: Sequelize.STRING(64),
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('schedules', 'lesson_type');
  },
};
