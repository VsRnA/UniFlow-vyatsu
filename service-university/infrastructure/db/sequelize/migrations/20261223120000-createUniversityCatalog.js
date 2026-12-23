/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('university_catalog_records', {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      source_id: { type: Sequelize.STRING(64), allowNull: false },
      dataset: {
        type: Sequelize.ENUM(
          'faculties', 'programs', 'academic-periods', 'disciplines', 'groups',
          'people', 'memberships', 'teaching-assignments', 'schedule',
        ),
        allowNull: false,
      },
      external_id: { type: Sequelize.STRING(128), allowNull: false },
      name: { type: Sequelize.STRING(254), allowNull: true },
      code: { type: Sequelize.STRING(128), allowNull: true },
      status: { type: Sequelize.STRING(32), allowNull: false, defaultValue: 'active' },
      source_version: { type: Sequelize.STRING(128), allowNull: false },
      data: { type: Sequelize.JSONB, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('university_catalog_records', ['source_id', 'dataset', 'external_id'], {
      name: 'university_catalog_source_dataset_external_idx',
      unique: true,
    });
    await queryInterface.addIndex('university_catalog_records', ['source_id', 'dataset', 'status'], {
      name: 'university_catalog_source_dataset_status_idx',
    });
    await queryInterface.createTable('university_catalog_relations', {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      source_record_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'university_catalog_records', key: 'id' },
        onDelete: 'CASCADE',
      },
      relation_type: { type: Sequelize.STRING(64), allowNull: false },
      target_record_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'university_catalog_records', key: 'id' },
        onDelete: 'RESTRICT',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('university_catalog_relations', ['source_record_id', 'relation_type', 'target_record_id'], {
      name: 'university_catalog_relation_unique_idx',
      unique: true,
    });
    await queryInterface.addIndex('university_catalog_relations', ['target_record_id', 'relation_type'], {
      name: 'university_catalog_relation_target_idx',
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('university_catalog_relations');
    await queryInterface.dropTable('university_catalog_records');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_university_catalog_records_dataset";');
  },
};
