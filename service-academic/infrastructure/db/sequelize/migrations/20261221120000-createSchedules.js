const tableName = 'schedules';

/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(tableName, {
        id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
        group_code: { type: Sequelize.STRING(64), allowNull: false },
        date: { type: Sequelize.DATEONLY, allowNull: false },
        starts_at: { type: Sequelize.TIME, allowNull: false },
        ends_at: { type: Sequelize.TIME, allowNull: false },
        subject: { type: Sequelize.STRING(255), allowNull: false },
        teacher: { type: Sequelize.STRING(255), allowNull: true },
        room: { type: Sequelize.STRING(128), allowNull: true },
        subgroup: { type: Sequelize.STRING(64), allowNull: true },
        source_id: { type: Sequelize.STRING(255), allowNull: true },
        created_at: { type: Sequelize.DATE, allowNull: false },
        updated_at: { type: Sequelize.DATE, allowNull: false },
      }, { transaction });
      await queryInterface.addIndex(tableName, ['group_code', 'date', 'starts_at'], {
        name: 'schedules_group_date_start_idx',
        transaction,
      });
      await queryInterface.sequelize.query(`
        ALTER TABLE ${tableName}
        ADD CONSTRAINT schedules_time_order_check
        CHECK (ends_at > starts_at)
      `, { transaction });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction((transaction) => (
      queryInterface.dropTable(tableName, { transaction })
    ));
  },
};
