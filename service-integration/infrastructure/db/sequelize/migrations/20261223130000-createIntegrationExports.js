/** @type {Migration} */
export default {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable('integration_exports', {
      id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
      client_id: { type: DataTypes.STRING(64), allowNull: false },
      request_id: { type: DataTypes.STRING(128), allowNull: false },
      group_code: { type: DataTypes.STRING(64), allowNull: false },
      from_date: { type: DataTypes.DATEONLY, allowNull: false },
      to_date: { type: DataTypes.DATEONLY, allowNull: false },
      page: { type: DataTypes.INTEGER, allowNull: false },
      page_size: { type: DataTypes.INTEGER, allowNull: false },
      matched_count: { type: DataTypes.INTEGER, allowNull: false },
      unmapped_count: { type: DataTypes.INTEGER, allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.addIndex('integration_exports', ['client_id', 'created_at'], {
      name: 'integration_exports_client_created_idx',
    });
    await queryInterface.addIndex('integration_exports', ['request_id'], {
      name: 'integration_exports_request_idx',
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('integration_exports');
  },
};
