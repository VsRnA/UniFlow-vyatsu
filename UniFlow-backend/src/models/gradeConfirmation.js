export default (sequelize, T) =>
  sequelize.define(
    'GradeConfirmation',
    {
      gradeId: { type: T.INTEGER.UNSIGNED, primaryKey: true },
      userId: T.INTEGER.UNSIGNED,
      groupId: T.INTEGER.UNSIGNED,
      assignmentId: T.INTEGER.UNSIGNED,
    },
    { tableName: 'grade_confirmations', underscored: true, updatedAt: false },
  );
