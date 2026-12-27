export default ({ defineModel, defineAssociations, DataTypes }) => {
  const Submission = defineModel('Submission', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    assignmentId: { type: DataTypes.INTEGER, allowNull: false, field: 'assignment_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    attemptNumber: { type: DataTypes.INTEGER, allowNull: false, field: 'attempt_number' },
    attachments: DataTypes.JSONB,
    comment: DataTypes.TEXT,
    feedback: DataTypes.TEXT,
    reviewedAt: { type: DataTypes.DATE, field: 'reviewed_at' },
    revisionDueAt: { type: DataTypes.DATE, field: 'revision_due_at' },
    objectKey: { type: DataTypes.STRING(512), allowNull: false, unique: true, field: 'object_key' },
    fileName: { type: DataTypes.STRING(255), allowNull: false, field: 'file_name' },
    contentType: { type: DataTypes.STRING(128), allowNull: false, field: 'content_type' },
    fileSize: { type: DataTypes.BIGINT, allowNull: true, field: 'file_size' },
    state: {
      type: DataTypes.ENUM('pending', 'submitted', 'returned', 'accepted', 'rejected', 'expired'),
      allowNull: false,
      defaultValue: 'pending',
    },
    expiresAt: { type: DataTypes.DATE, allowNull: true, field: 'expires_at' },
    submittedAt: { type: DataTypes.DATE, allowNull: true, field: 'submitted_at' },
  }, {
    tableName: 'submissions',
    underscored: true,
    indexes: [{ name: 'submissions_assignment_user_idx', fields: ['assignment_id', 'user_id', 'attempt_number'] }],
  });
  defineAssociations((models) => {
    Submission.belongsTo(models.Assignment, { foreignKey: 'assignmentId', as: 'assignment' });
  });
  return Submission;
};
