export default ({ defineModel, DataTypes }) => defineModel('ScheduleRoomOverride', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  entryKey: { type: DataTypes.STRING(64), allowNull: false, unique: true, field: 'entry_key' },
  groupCode: { type: DataTypes.STRING(64), allowNull: false, field: 'group_code' },
  scheduleDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'schedule_date' },
  startsAt: { type: DataTypes.TIME, allowNull: false, field: 'starts_at' },
  subject: { type: DataTypes.STRING(255), allowNull: false },
  subgroup: { type: DataTypes.STRING(64), allowNull: false, defaultValue: '', field: 'subgroup' },
  room: { type: DataTypes.STRING(128), allowNull: false },
  source: { type: DataTypes.STRING(64), allowNull: false, defaultValue: 'teacher' },
  changedByUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'changed_by_user_id' },
}, {
  tableName: 'schedule_room_overrides',
  underscored: true,
});
