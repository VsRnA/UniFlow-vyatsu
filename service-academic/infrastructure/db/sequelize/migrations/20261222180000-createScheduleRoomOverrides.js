/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schedule_room_overrides', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      entry_key: { type: Sequelize.STRING(64), allowNull: false, unique: true },
      group_code: { type: Sequelize.STRING(64), allowNull: false },
      schedule_date: { type: Sequelize.DATEONLY, allowNull: false },
      starts_at: { type: Sequelize.TIME, allowNull: false },
      subject: { type: Sequelize.STRING(255), allowNull: false },
      subgroup: { type: Sequelize.STRING(64), allowNull: false, defaultValue: '' },
      room: { type: Sequelize.STRING(128), allowNull: false },
      source: { type: Sequelize.STRING(64), allowNull: false, defaultValue: 'teacher' },
      changed_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('schedule_room_overrides', ['group_code', 'schedule_date'], {
      name: 'schedule_room_overrides_group_date_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schedule_room_overrides');
  },
};
