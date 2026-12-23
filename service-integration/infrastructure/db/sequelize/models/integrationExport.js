export default ({ defineModel, DataTypes }) => {
  defineModel('IntegrationExport', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    clientId: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'client_id',
    },
    requestId: {
      type: DataTypes.STRING(128),
      allowNull: false,
      field: 'request_id',
    },
    groupCode: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'group_code',
    },
    fromDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'from_date',
    },
    toDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'to_date',
    },
    page: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    pageSize: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'page_size',
    },
    matchedCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'matched_count',
    },
    unmappedCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'unmapped_count',
    },
  }, {
    tableName: 'integration_exports',
    underscored: true,
    indexes: [{
      name: 'integration_exports_client_created_idx',
      fields: ['client_id', 'created_at'],
    }, {
      name: 'integration_exports_request_idx',
      fields: ['request_id'],
    }],
  });
};
