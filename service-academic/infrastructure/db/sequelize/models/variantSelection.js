export default ({ defineModel, defineAssociations, DataTypes }) => {
  const VariantSelection = defineModel('VariantSelection', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    assignmentId: { type: DataTypes.INTEGER, allowNull: false, field: 'assignment_id' },
    variantId: { type: DataTypes.INTEGER, allowNull: false, field: 'variant_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    assignedByUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'assigned_by_user_id' },
  }, {
    tableName: 'variant_selections',
    underscored: true,
    indexes: [{ name: 'variant_selections_assignment_user_uq', unique: true, fields: ['assignment_id', 'user_id'] }],
  });
  defineAssociations((models) => {
    VariantSelection.belongsTo(models.Assignment, { foreignKey: 'assignmentId', as: 'assignment' });
    VariantSelection.belongsTo(models.AssignmentVariant, { foreignKey: 'variantId', as: 'variant' });
  });
  return VariantSelection;
};
