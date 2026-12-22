export default ({ defineModel, defineAssociations, DataTypes }) => {
  const AttendanceRecord = defineModel('AttendanceRecord', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sessionId: { type: DataTypes.INTEGER, allowNull: false, field: 'session_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    state: { type: DataTypes.ENUM('claimed', 'present', 'absent'), allowNull: false },
    changedByUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'changed_by_user_id' },
  }, {
    tableName: 'attendance_records',
    underscored: true,
    indexes: [{ name: 'attendance_records_session_user_uq', unique: true, fields: ['session_id', 'user_id'] }],
  });
  defineAssociations((models) => {
    AttendanceRecord.belongsTo(models.AttendanceSession, { foreignKey: 'sessionId', as: 'session' });
  });
  return AttendanceRecord;
};
