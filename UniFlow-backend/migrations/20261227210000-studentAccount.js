const { DataTypes: T } = require('sequelize');
const seedStudentProfile = require('../src/services/studentProfile.cjs');

module.exports = {
  async up(q) {
    if (!(await q.describeTable('users')).avatar) await q.addColumn('users', 'avatar', { type: T.STRING(255), allowNull: true });
    const fields = await q.describeTable('user_group_memberships');
    if (!fields.semester) await q.addColumn('user_group_memberships', 'semester', { type: T.TINYINT.UNSIGNED, allowNull: true });
    if (!fields.subgroup) await q.addColumn('user_group_memberships', 'subgroup', { type: T.STRING(64), allowNull: true });
    await q.createTable('notification_categories', {
      code: { type: T.STRING(32), primaryKey: true },
      title: { type: T.STRING(100), allowNull: false },
      hint: { type: T.STRING(255), allowNull: false },
      position: { type: T.TINYINT.UNSIGNED, allowNull: false },
    });
    await q.createTable('notification_preferences', {
      user_id: { type: T.INTEGER.UNSIGNED, primaryKey: true, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      code: { type: T.STRING(32), primaryKey: true, references: { model: 'notification_categories', key: 'code' }, onDelete: 'RESTRICT' },
      enabled: { type: T.BOOLEAN, allowNull: false },
    });
    await q.createTable('revoked_sessions', {
      digest: { type: T.STRING(64), primaryKey: true },
      expires_at: { type: T.DATE, allowNull: false },
    });
    if (!(await q.showIndex('revoked_sessions')).some(index => index.name === 'session_expiry')) {
      await q.addIndex('revoked_sessions', ['expires_at'], { name: 'session_expiry' });
    }
    await q.sequelize.transaction(async transaction => {
      const categories = [
        ['external', 'В мессенджеры', 'Получать уведомления за пределами UniFlow'],
        ['schedule', 'Расписание', 'Изменения занятий, консультаций и экзаменов'],
        ['tasks', 'Задания и материалы', 'Новые задания, тесты и материалы'],
        ['deadlines', 'Сроки сдачи', 'Напоминания о приближении дедлайнов'],
        ['reviews', 'Проверка работ', 'Оценка и комментарий преподавателя'],
        ['announcements', 'Объявления', 'Сообщения университета и курсов'],
        ['support', 'Обращения', 'Ответы и изменения статуса'],
        ['events', 'Мероприятия', 'Напоминания о сохранённых событиях'],
      ];
      await q.bulkInsert('notification_categories', categories.map(([code, title, hint], position) =>
        ({ code, title, hint, position })), { transaction, ignoreDuplicates: true });
      await seedStudentProfile(q.sequelize, transaction);
    });
  },
  async down() {
    throw new Error('Откат приложения сохраняет настройки и отозванные сеансы.');
  },
};
