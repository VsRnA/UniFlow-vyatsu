/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('integration_imports', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
      },
      client_id: { type: Sequelize.STRING(64), allowNull: false },
      dataset: { type: Sequelize.STRING(64), allowNull: false },
      idempotency_key: { type: Sequelize.STRING(128), allowNull: false },
      request_hash: { type: Sequelize.STRING(64), allowNull: false },
      source_version: { type: Sequelize.STRING(128), allowNull: false },
      status: {
        type: Sequelize.ENUM('processing', 'completed', 'failed'),
        allowNull: false,
      },
      received_count: { type: Sequelize.INTEGER, allowNull: false },
      accepted_count: { type: Sequelize.INTEGER, allowNull: false },
      rejected_count: { type: Sequelize.INTEGER, allowNull: false },
      result: { type: Sequelize.JSONB, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('integration_imports', ['client_id', 'dataset', 'idempotency_key'], {
      name: 'integration_imports_idempotency_idx',
      unique: true,
    });
    await queryInterface.addIndex('integration_imports', ['created_at'], {
      name: 'integration_imports_created_idx',
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('integration_imports');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_integration_imports_status";');
  },
};
