export default ({ defineModel, DataTypes }) => {
  defineModel('IntegrationImport', {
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
    dataset: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    idempotencyKey: {
      type: DataTypes.STRING(128),
      allowNull: false,
      field: 'idempotency_key',
    },
    requestHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'request_hash',
    },
    sourceVersion: {
      type: DataTypes.STRING(128),
      allowNull: false,
      field: 'source_version',
    },
    status: {
      type: DataTypes.ENUM('processing', 'completed', 'failed'),
      allowNull: false,
    },
    receivedCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'received_count',
    },
    acceptedCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'accepted_count',
    },
    rejectedCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'rejected_count',
    },
    result: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  }, {
    tableName: 'integration_imports',
    underscored: true,
    indexes: [{
      name: 'integration_imports_idempotency_idx',
      unique: true,
      fields: ['client_id', 'dataset', 'idempotency_key'],
    }, {
      name: 'integration_imports_created_idx',
      fields: ['created_at'],
    }],
  });
};
