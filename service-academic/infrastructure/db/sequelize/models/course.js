export default ({ defineModel, defineAssociations, DataTypes }) => {
  const Course = defineModel('Course', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    externalId: { type: DataTypes.STRING(128), allowNull: true, unique: true, field: 'external_id' },
    groupCode: { type: DataTypes.STRING(64), allowNull: false, field: 'group_code' },
    name: { type: DataTypes.STRING(255), allowNull: false },
    displayOrder: { type: DataTypes.INTEGER, allowNull: true, field: 'display_order' },
    termCode: { type: DataTypes.STRING(32), allowNull: true, field: 'term_code' },
    teacherUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'teacher_user_id' },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
  }, {
    tableName: 'course_offerings',
    underscored: true,
    indexes: [{ name: 'course_offerings_group_idx', fields: ['group_code', 'is_active'] }],
  });

  defineAssociations((models) => {
    Course.hasMany(models.CourseMaterial, { foreignKey: 'courseId', as: 'materials' });
    Course.hasMany(models.Assignment, { foreignKey: 'courseId', as: 'assignments' });
  });

  return Course;
};
