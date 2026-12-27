export default (sequelize, T) => sequelize.define('NotificationPreference', {
  userId: { type: T.INTEGER.UNSIGNED, primaryKey: true },
  code: { type: T.STRING(32), primaryKey: true },
  enabled: { type: T.BOOLEAN, allowNull: false },
}, { tableName: 'notification_preferences', underscored: true, timestamps: false });
