export default (sequelize, T) => sequelize.define('NotificationCategory', {
  code: { type: T.STRING(32), primaryKey: true },
  title: { type: T.STRING(100), allowNull: false },
  hint: { type: T.STRING(255), allowNull: false },
  position: { type: T.TINYINT.UNSIGNED, allowNull: false },
}, { tableName: 'notification_categories', timestamps: false });
