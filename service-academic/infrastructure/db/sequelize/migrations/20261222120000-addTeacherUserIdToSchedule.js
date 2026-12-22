/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('schedules', 'teacher_user_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addIndex('schedules', ['teacher_user_id', 'date', 'starts_at'], {
      name: 'schedules_teacher_date_start_idx',
    });
  },
  async down(queryInterface) {
    await queryInterface.removeIndex('schedules', 'schedules_teacher_date_start_idx');
    await queryInterface.removeColumn('schedules', 'teacher_user_id');
  },
};
