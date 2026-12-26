export default ({ defineModel, DataTypes }) => {
  const Schedule = defineModel('Schedule', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    groupCode: { type: DataTypes.STRING(64), allowNull: false, field: 'group_code' },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    startsAt: { type: DataTypes.TIME, allowNull: false, field: 'starts_at' },
    endsAt: { type: DataTypes.TIME, allowNull: false, field: 'ends_at' },
    lessonType: { type: DataTypes.STRING(64), allowNull: true, field: 'lesson_type' },
    subject: { type: DataTypes.STRING(255), allowNull: false },
    teacher: { type: DataTypes.STRING(255), allowNull: true },
    teacherUserId: { type: DataTypes.INTEGER, allowNull: true, field: 'teacher_user_id' },
    room: { type: DataTypes.STRING(128), allowNull: true },
    subgroup: { type: DataTypes.STRING(64), allowNull: true },
    sourceId: { type: DataTypes.STRING(255), allowNull: true, field: 'source_id' },
  }, {
    tableName: 'schedules',
    underscored: true,
    indexes: [{
      name: 'schedules_group_date_start_idx',
      fields: ['group_code', 'date', 'starts_at'],
    }, {
      name: 'schedules_teacher_date_start_idx',
      fields: ['teacher_user_id', 'date', 'starts_at'],
    }],
  });

  return Schedule;
};
