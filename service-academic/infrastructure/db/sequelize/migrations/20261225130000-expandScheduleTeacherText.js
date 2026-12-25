export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('schedules', 'teacher', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('schedules', 'teacher', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
  },
};
