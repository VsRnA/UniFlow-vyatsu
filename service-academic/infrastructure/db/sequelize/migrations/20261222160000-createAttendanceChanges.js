/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('attendance_changes', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      session_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'attendance_sessions', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: { type: Sequelize.INTEGER, allowNull: false },
      previous_state: { type: Sequelize.ENUM('claimed', 'present', 'absent'), allowNull: true },
      state: { type: Sequelize.ENUM('claimed', 'present', 'absent'), allowNull: false },
      changed_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      reason: { type: Sequelize.STRING(500), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('attendance_changes', ['session_id', 'user_id', 'created_at'], {
      name: 'attendance_changes_session_user_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('attendance_changes');
  },
};
