export default (sequelize, Sequelize) => sequelize.define('UniversityEnrollment', {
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
  externalMembershipId: {
    type: Sequelize.STRING(128),
    allowNull: false,
    field: 'external_membership_id',
  },
  externalPersonId: {
    type: Sequelize.STRING(128),
    allowNull: false,
    field: 'external_person_id',
  },
  externalGroupId: {
    type: Sequelize.STRING(128),
    allowNull: false,
    field: 'external_group_id',
  },
  userId: {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: true,
    field: 'user_id',
  },
  groupId: {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    field: 'group_id',
  },
  role: {
    type: Sequelize.ENUM('student', 'teacher', 'leader'),
    allowNull: false,
  },
  status: {
    type: Sequelize.ENUM('active', 'inactive'),
    allowNull: false,
  },
  semester: { type: Sequelize.TINYINT.UNSIGNED, allowNull: true },
  subgroup: { type: Sequelize.STRING(64), allowNull: true },
  validFrom: {
    type: Sequelize.DATEONLY,
    allowNull: true,
    field: 'valid_from',
  },
  validTo: {
    type: Sequelize.DATEONLY,
    allowNull: true,
    field: 'valid_to',
  },
  sourceVersion: {
    type: Sequelize.STRING(128),
    allowNull: false,
    field: 'source_version',
  },
}, {
  tableName: 'university_enrollments',
  underscored: true,
  indexes: [{
    name: 'university_enrollments_source_external_idx',
    unique: true,
    fields: ['source_id', 'external_membership_id'],
  }, {
    name: 'university_enrollments_person_status_idx',
    fields: ['source_id', 'external_person_id', 'status'],
  }, {
    name: 'university_enrollments_user_group_idx',
    fields: ['user_id', 'group_id', 'status'],
  }],
});
