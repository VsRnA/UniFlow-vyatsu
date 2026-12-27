export default ({ defineModel, defineAssociations, DataTypes }) => {
  const CourseMaterial = defineModel('CourseMaterial', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
    title: { type: DataTypes.STRING(255), allowNull: false },
    materialType: {
      type: DataTypes.ENUM('lecture', 'lab', 'assessment', 'other'),
      allowNull: false,
      field: 'material_type',
    },
    recipientIds: { type: DataTypes.ARRAY(DataTypes.INTEGER), allowNull: true, field: 'recipient_ids' },
    description: { type: DataTypes.TEXT, allowNull: true },
    linkedMaterialId: { type: DataTypes.INTEGER, allowNull: true, field: 'linked_material_id' },
    sourceUrl: { type: DataTypes.STRING(2048), allowNull: true, field: 'source_url' },
    fileObjectKey: { type: DataTypes.STRING(512), allowNull: true, field: 'file_object_key' },
    fileName: { type: DataTypes.STRING(255), allowNull: true, field: 'file_name' },
    contentType: { type: DataTypes.STRING(128), allowNull: true, field: 'content_type' },
    fileSize: { type: DataTypes.BIGINT, allowNull: true, field: 'file_size' },
    createdByUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'created_by_user_id' },
    isPublished: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_published',
    },
    publishedAt: { type: DataTypes.DATE, allowNull: false, field: 'published_at' },
  }, {
    tableName: 'course_materials',
    underscored: true,
    indexes: [{ name: 'course_materials_course_publish_idx', fields: ['course_id', 'is_published', 'published_at'] }],
  });

  defineAssociations((models) => {
    CourseMaterial.belongsTo(models.CourseMaterial, { foreignKey: 'linkedMaterialId', as: 'linkedMaterial', onDelete: 'SET NULL' });
    CourseMaterial.belongsTo(models.Course, { foreignKey: 'courseId', as: 'course' });
  });

  return CourseMaterial;
};
