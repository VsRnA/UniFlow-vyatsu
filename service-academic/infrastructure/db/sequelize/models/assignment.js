export default ({ defineModel, defineAssociations, DataTypes }) => {
  const Assignment = defineModel('Assignment', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
    title: { type: DataTypes.STRING(255), allowNull: false },
    details: DataTypes.JSONB,
    instructions: { type: DataTypes.TEXT, allowNull: false },
    assignmentType: {
      type: DataTypes.ENUM('lab', 'test', 'other'),
      allowNull: false,
      field: 'assignment_type',
    },
    dueAt: { type: DataTypes.DATE, allowNull: false, field: 'due_at' },
    state: {
      type: DataTypes.ENUM('draft', 'published', 'closed'),
      allowNull: false,
      defaultValue: 'draft',
    },
    allowResubmission: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'allow_resubmission',
    },
    createdByUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'created_by_user_id' },
  }, {
    tableName: 'assignments',
    underscored: true,
    indexes: [{ name: 'assignments_course_due_idx', fields: ['course_id', 'state', 'due_at'] }],
  });

  defineAssociations((models) => {
    Assignment.belongsTo(models.Course, { foreignKey: 'courseId', as: 'course' });
  });

  return Assignment;
};
