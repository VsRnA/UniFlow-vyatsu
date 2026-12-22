export default ({ defineModel, defineAssociations, DataTypes }) => {
  const AssignmentVariant = defineModel('AssignmentVariant', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    assignmentId: { type: DataTypes.INTEGER, allowNull: false, field: 'assignment_id' },
    label: { type: DataTypes.STRING(255), allowNull: false },
    capacity: { type: DataTypes.INTEGER, allowNull: false },
  }, {
    tableName: 'assignment_variants',
    underscored: true,
  });
  defineAssociations((models) => {
    AssignmentVariant.belongsTo(models.Assignment, { foreignKey: 'assignmentId', as: 'assignment' });
  });
  return AssignmentVariant;
};
