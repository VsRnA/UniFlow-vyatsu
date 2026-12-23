export default ({ defineModel, DataTypes }) => {
  defineModel('UniversityCatalogRecord', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    sourceId: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'source_id',
    },
    dataset: {
      type: DataTypes.ENUM(
        'faculties',
        'programs',
        'academic-periods',
        'disciplines',
        'groups',
        'people',
        'memberships',
        'teaching-assignments',
        'schedule',
      ),
      allowNull: false,
    },
    externalId: {
      type: DataTypes.STRING(128),
      allowNull: false,
      field: 'external_id',
    },
    name: {
      type: DataTypes.STRING(254),
      allowNull: true,
    },
    code: {
      type: DataTypes.STRING(128),
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(32),
      allowNull: false,
      defaultValue: 'active',
    },
    sourceVersion: {
      type: DataTypes.STRING(128),
      allowNull: false,
      field: 'source_version',
    },
    data: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
  }, {
    tableName: 'university_catalog_records',
    underscored: true,
    indexes: [{
      name: 'university_catalog_source_dataset_external_idx',
      unique: true,
      fields: ['source_id', 'dataset', 'external_id'],
    }, {
      name: 'university_catalog_source_dataset_status_idx',
      fields: ['source_id', 'dataset', 'status'],
    }],
  });
};
