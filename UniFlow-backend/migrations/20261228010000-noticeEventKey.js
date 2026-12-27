const { DataTypes: T } = require('sequelize');

const table = 'student_notices';
const name = 'student_notice_event_recipient';
module.exports = {
  async up(queryInterface) {
    const columns = await queryInterface.describeTable(table);
    if (!columns.event_key) {
      await queryInterface.addColumn(table, 'event_key', {
        type: T.STRING(128),
        allowNull: true,
      });
    }
    const indexes = await queryInterface.showIndex(table);
    if (!indexes.some((index) => index.name === name)) {
      await queryInterface.addIndex(table, ['event_key', 'group_id', 'user_id'], {
        name,
        unique: true,
      });
    }
    await queryInterface.bulkUpdate('notification_categories', {
      hint: 'Новые мероприятия университета',
    }, {
      code: 'events',
    });
  },
  async down(queryInterface) {
    await queryInterface.bulkUpdate('notification_categories', {
      hint: 'Напоминания о сохранённых событиях',
    }, {
      code: 'events',
    });
    await queryInterface.removeIndex(table, name);
    await queryInterface.removeColumn(table, 'event_key');
  },
};
