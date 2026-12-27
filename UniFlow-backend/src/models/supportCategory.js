export default (sequelize, T) => sequelize.define('SupportCategory', {
  id: { type: T.INTEGER.UNSIGNED, primaryKey: true },
  name: { type: T.STRING(64), allowNull: false, unique: true },
}, { tableName: 'support_categories', timestamps: false });
