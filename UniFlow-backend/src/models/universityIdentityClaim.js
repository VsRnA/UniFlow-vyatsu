export default (sequelize, Sequelize) => sequelize.define('UniversityIdentityClaim', {
  id: {
    type: Sequelize.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  sourceId: {
    type: Sequelize.STRING(64),
    allowNull: false,
    field: 'source_id',
  },
  externalPersonId: {
    type: Sequelize.STRING(128),
    allowNull: false,
    field: 'external_person_id',
  },
  email: {
    type: Sequelize.STRING(254),
    allowNull: false,
  },
  firstName: {
    type: Sequelize.STRING(100),
    allowNull: false,
    field: 'first_name',
  },
  lastName: {
    type: Sequelize.STRING(100),
    allowNull: false,
    field: 'last_name',
  },
  middleName: {
    type: Sequelize.STRING(100),
    allowNull: true,
    field: 'middle_name',
  },
  status: {
    type: Sequelize.ENUM('active', 'inactive'),
    allowNull: false,
  },
  hasActiveMembership: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: 'has_active_membership',
  },
  sourceVersion: {
    type: Sequelize.STRING(128),
    allowNull: false,
    field: 'source_version',
  },
  verifier: {
    type: Sequelize.STRING(64),
    allowNull: true,
  },
  expiresAt: {
    type: Sequelize.DATE,
    allowNull: true,
    field: 'expires_at',
  },
  usedAt: {
    type: Sequelize.DATE,
    allowNull: true,
    field: 'used_at',
  },
  failedAttempts: {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
    field: 'failed_attempts',
  },
}, {
  tableName: 'university_identity_claims',
  underscored: true,
  indexes: [{
    name: 'university_identity_claims_source_person_idx',
    unique: true,
    fields: ['source_id', 'external_person_id'],
  }, {
    name: 'university_identity_claims_source_email_idx',
    unique: true,
    fields: ['source_id', 'email'],
  }],
});
