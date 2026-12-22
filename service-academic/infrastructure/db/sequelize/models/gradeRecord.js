export default ({ defineModel, defineAssociations, DataTypes }) => {
  const GradeRecord = defineModel('GradeRecord', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    assignmentId: { type: DataTypes.INTEGER, allowNull: false, field: 'assignment_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    resultType: { type: DataTypes.ENUM('score', 'pass_fail'), allowNull: false, field: 'result_type' },
    score: { type: DataTypes.DECIMAL(6, 2), allowNull: true },
    outcome: { type: DataTypes.ENUM('passed', 'failed'), allowNull: true },
    comment: { type: DataTypes.TEXT, allowNull: true },
    gradedByUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'graded_by_user_id' },
  }, {
    tableName: 'grade_records',
    underscored: true,
    indexes: [{ name: 'grade_records_assignment_user_idx', fields: ['assignment_id', 'user_id', 'created_at'] }],
  });
  defineAssociations((models) => {
    GradeRecord.belongsTo(models.Assignment, { foreignKey: 'assignmentId', as: 'assignment' });
  });
  return GradeRecord;
};
