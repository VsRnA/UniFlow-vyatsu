export default (sequelize, Sequelize) => sequelize.define('UniversityGroupMapping', {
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
  externalGroupId: {
    type: Sequelize.STRING(128),
    allowNull: false,
    field: 'external_group_id',
  },
  groupId: {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    field: 'group_id',
  },
  status: {
    type: Sequelize.STRING(32),
    allowNull: false,
  },
  sourceVersion: {
    type: Sequelize.STRING(128),
    allowNull: false,
    field: 'source_version',
  },
}, {
  tableName: 'university_group_mappings',
  underscored: true,
  indexes: [{
    name: 'university_group_mappings_source_external_idx',
    unique: true,
    fields: ['source_id', 'external_group_id'],
  }, {
    name: 'university_group_mappings_group_idx',
    unique: true,
    fields: ['group_id'],
  }],
});
