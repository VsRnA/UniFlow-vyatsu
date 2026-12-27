export default (sequelize, Sequelize) => {
  const StudyGroup = sequelize.define('StudyGroup', {
    id: {
      type: Sequelize.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    code: {
      type: Sequelize.STRING(64),
      allowNull: false,
      unique: true,
    },
    name: {
      type: Sequelize.STRING(128),
      allowNull: false,
    },
    studyYear: { type: Sequelize.TINYINT.UNSIGNED, allowNull: true, field: 'study_year' },
    isActive: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
  }, {
    tableName: 'study_groups',
    underscored: true,
  });

  StudyGroup.associate = ({ User, UserGroupMembership }) => {
    StudyGroup.hasMany(UserGroupMembership, {
      foreignKey: 'groupId',
      as: 'memberships',
    });
    StudyGroup.belongsToMany(User, {
      through: UserGroupMembership,
      foreignKey: 'groupId',
      otherKey: 'userId',
      as: 'members',
    });
  };

  return StudyGroup;
};
