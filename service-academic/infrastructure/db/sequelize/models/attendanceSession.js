export default ({ defineModel, defineAssociations, DataTypes }) => {
  const AttendanceSession = defineModel('AttendanceSession', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    scheduleId: { type: DataTypes.INTEGER, allowNull: false, field: 'schedule_id' },
    tokenHash: { type: DataTypes.STRING(64), allowNull: false, field: 'token_hash' },
    openedByUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'opened_by_user_id' },
    opensAt: { type: DataTypes.DATE, allowNull: false, field: 'opens_at' },
    closesAt: { type: DataTypes.DATE, allowNull: false, field: 'closes_at' },
    state: { type: DataTypes.ENUM('open', 'closed'), allowNull: false, defaultValue: 'open' },
  }, {
    tableName: 'attendance_sessions',
    underscored: true,
    indexes: [{ name: 'attendance_sessions_schedule_state_idx', fields: ['schedule_id', 'state'] }],
  });
  defineAssociations((models) => {
    AttendanceSession.belongsTo(models.Schedule, { foreignKey: 'scheduleId', as: 'schedule' });
    AttendanceSession.hasMany(models.AttendanceRecord, { foreignKey: 'sessionId', as: 'records' });
  });
  return AttendanceSession;
};
