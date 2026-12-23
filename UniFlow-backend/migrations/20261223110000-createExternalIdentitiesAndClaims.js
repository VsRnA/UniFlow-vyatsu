/** @type {Migration} */
export default {
  async up(queryInterface, DataTypes) {
    await queryInterface.changeColumn('users', 'password_hash', {
      type: DataTypes.STRING(60),
      allowNull: true,
    });
    await queryInterface.createTable('university_identity_claims', {
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true, allowNull: false },
      source_id: { type: DataTypes.STRING(64), allowNull: false },
      external_person_id: { type: DataTypes.STRING(128), allowNull: false },
      email: { type: DataTypes.STRING(254), allowNull: false },
      first_name: { type: DataTypes.STRING(100), allowNull: false },
      last_name: { type: DataTypes.STRING(100), allowNull: false },
      middle_name: { type: DataTypes.STRING(100), allowNull: true },
      status: { type: DataTypes.ENUM('active', 'inactive'), allowNull: false },
      has_active_membership: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      source_version: { type: DataTypes.STRING(128), allowNull: false },
      verifier: { type: DataTypes.STRING(64), allowNull: true },
      expires_at: { type: DataTypes.DATE, allowNull: true },
      used_at: { type: DataTypes.DATE, allowNull: true },
      failed_attempts: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.addIndex('university_identity_claims', ['source_id', 'external_person_id'], {
      name: 'university_identity_claims_source_person_idx',
      unique: true,
    });
    await queryInterface.addIndex('university_identity_claims', ['source_id', 'email'], {
      name: 'university_identity_claims_source_email_idx',
      unique: true,
    });
    await queryInterface.createTable('external_identities', {
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true, allowNull: false },
      user_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      provider: { type: DataTypes.STRING(32), allowNull: false },
      application_id: { type: DataTypes.STRING(128), allowNull: false },
      external_user_id: { type: DataTypes.STRING(128), allowNull: false },
      university_source_id: { type: DataTypes.STRING(64), allowNull: false },
      university_person_external_id: { type: DataTypes.STRING(128), allowNull: false },
      linked_at: { type: DataTypes.DATE, allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.addIndex('external_identities', ['provider', 'application_id', 'external_user_id'], {
      name: 'external_identities_provider_subject_idx',
      unique: true,
    });
    await queryInterface.addIndex('external_identities', ['university_source_id', 'university_person_external_id'], {
      name: 'external_identities_university_person_idx',
    });
    await queryInterface.addIndex('external_identities', ['user_id'], {
      name: 'external_identities_user_idx',
    });
    await queryInterface.createTable('university_group_mappings', {
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true, allowNull: false },
      source_id: { type: DataTypes.STRING(64), allowNull: false },
      external_group_id: { type: DataTypes.STRING(128), allowNull: false },
      group_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'study_groups', key: 'id' },
        onDelete: 'CASCADE',
      },
      status: { type: DataTypes.STRING(32), allowNull: false },
      source_version: { type: DataTypes.STRING(128), allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.addIndex('university_group_mappings', ['source_id', 'external_group_id'], {
      name: 'university_group_mappings_source_external_idx',
      unique: true,
    });
    await queryInterface.addIndex('university_group_mappings', ['group_id'], {
      name: 'university_group_mappings_group_idx',
      unique: true,
    });
    await queryInterface.createTable('university_enrollments', {
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true, allowNull: false },
      source_id: { type: DataTypes.STRING(64), allowNull: false },
      external_membership_id: { type: DataTypes.STRING(128), allowNull: false },
      external_person_id: { type: DataTypes.STRING(128), allowNull: false },
      external_group_id: { type: DataTypes.STRING(128), allowNull: false },
      user_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
      },
      group_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'study_groups', key: 'id' },
        onDelete: 'CASCADE',
      },
      role: { type: DataTypes.ENUM('student', 'teacher', 'leader'), allowNull: false },
      status: { type: DataTypes.ENUM('active', 'inactive'), allowNull: false },
      valid_from: { type: DataTypes.DATEONLY, allowNull: true },
      valid_to: { type: DataTypes.DATEONLY, allowNull: true },
      source_version: { type: DataTypes.STRING(128), allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.addIndex('university_enrollments', ['source_id', 'external_membership_id'], {
      name: 'university_enrollments_source_external_idx',
      unique: true,
    });
    await queryInterface.addIndex('university_enrollments', ['source_id', 'external_person_id', 'status'], {
      name: 'university_enrollments_person_status_idx',
    });
    await queryInterface.addIndex('university_enrollments', ['user_id', 'group_id', 'status'], {
      name: 'university_enrollments_user_group_idx',
    });
  },
  async down(queryInterface, DataTypes) {
    await queryInterface.dropTable('university_enrollments');
    await queryInterface.dropTable('university_group_mappings');
    await queryInterface.dropTable('external_identities');
    await queryInterface.dropTable('university_identity_claims');
    await queryInterface.changeColumn('users', 'password_hash', {
      type: DataTypes.STRING(60),
      allowNull: false,
    });
  },
};
