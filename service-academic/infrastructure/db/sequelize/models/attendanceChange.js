export default ({ defineModel, defineAssociations, DataTypes }) => {
  const AttendanceChange = defineModel('AttendanceChange', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sessionId: { type: DataTypes.INTEGER, allowNull: false, field: 'session_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    previousState: { type: DataTypes.ENUM('claimed', 'present', 'absent'), allowNull: true, field: 'previous_state' },
    state: { type: DataTypes.ENUM('claimed', 'present', 'absent'), allowNull: false },
    changedByUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'changed_by_user_id' },
    reason: { type: DataTypes.STRING(500), allowNull: true },
  }, {
    tableName: 'attendance_changes',
    underscored: true,
    indexes: [{ name: 'attendance_changes_session_user_idx', fields: ['session_id', 'user_id', 'created_at'] }],
  });
  defineAssociations((models) => {
    AttendanceChange.belongsTo(models.AttendanceSession, { foreignKey: 'sessionId', as: 'session' });
  });
  return AttendanceChange;
};
