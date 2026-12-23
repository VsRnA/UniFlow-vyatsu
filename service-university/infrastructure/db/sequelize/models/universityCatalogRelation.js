export default ({ defineModel, defineAssociations, DataTypes }) => {
  defineModel('UniversityCatalogRelation', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    sourceRecordId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'source_record_id',
    },
    relationType: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'relation_type',
    },
    targetRecordId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'target_record_id',
    },
  }, {
    tableName: 'university_catalog_relations',
    underscored: true,
    indexes: [{
      name: 'university_catalog_relation_unique_idx',
      unique: true,
      fields: ['source_record_id', 'relation_type', 'target_record_id'],
    }, {
      name: 'university_catalog_relation_target_idx',
      fields: ['target_record_id', 'relation_type'],
    }],
  });

  defineAssociations((models) => {
    models.UniversityCatalogRecord.hasMany(models.UniversityCatalogRelation, {
      foreignKey: 'sourceRecordId',
      as: 'outgoingRelations',
      onDelete: 'CASCADE',
    });
    models.UniversityCatalogRelation.belongsTo(models.UniversityCatalogRecord, {
      foreignKey: 'sourceRecordId',
      as: 'sourceRecord',
    });
    models.UniversityCatalogRelation.belongsTo(models.UniversityCatalogRecord, {
      foreignKey: 'targetRecordId',
      as: 'targetRecord',
    });
  });
};
