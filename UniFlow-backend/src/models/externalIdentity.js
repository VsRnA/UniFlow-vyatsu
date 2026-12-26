export default (sequelize, Sequelize) => {
  const ExternalIdentity = sequelize.define('ExternalIdentity', {
    id: {
      type: Sequelize.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'user_id',
    },
    provider: {
      type: Sequelize.STRING(32),
      allowNull: false,
    },
    applicationId: {
      type: Sequelize.STRING(128),
      allowNull: false,
      field: 'application_id',
    },
    externalUserId: {
      type: Sequelize.STRING(128),
      allowNull: false,
      field: 'external_user_id',
    },
    universitySourceId: {
      type: Sequelize.STRING(64),
      allowNull: false,
      field: 'university_source_id',
    },
    universityPersonExternalId: {
      type: Sequelize.STRING(128),
      allowNull: false,
      field: 'university_person_external_id',
    },
    notificationsEnabled: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'notifications_enabled',
    },
    linkedAt: {
      type: Sequelize.DATE,
      allowNull: false,
      field: 'linked_at',
    },
  }, {
    tableName: 'external_identities',
    underscored: true,
    indexes: [{
      name: 'external_identities_provider_subject_idx',
      unique: true,
      fields: ['provider', 'application_id', 'external_user_id'],
    }, {
      name: 'external_identities_university_person_idx',
      fields: ['university_source_id', 'university_person_external_id'],
    }, {
      name: 'external_identities_user_idx',
      fields: ['user_id'],
    }],
  });

  ExternalIdentity.associate = ({ User }) => {
    ExternalIdentity.belongsTo(User, {
      foreignKey: 'userId',
      as: 'user',
    });
  };

  return ExternalIdentity;
};
