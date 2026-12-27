export default (sequelize, T) => sequelize.define('RevokedSession', {
  digest: { type: T.STRING(64), primaryKey: true },
  expiresAt: { type: T.DATE, allowNull: false },
}, { tableName: 'revoked_sessions', underscored: true, timestamps: false });
