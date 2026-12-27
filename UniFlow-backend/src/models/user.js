export default (sequelize, Sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: Sequelize.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    avatar: { type: Sequelize.STRING(255), allowNull: true },
    email: {
      type: Sequelize.STRING(254),
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: Sequelize.STRING(60),
      allowNull: true,
      field: 'password_hash',
    },
    roleId: {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'role_id',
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
    selectedGroupId: {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      field: 'selected_group_id',
    },
  }, {
    tableName: 'users',
    underscored: true,
    defaultScope: {
      attributes: {
        exclude: ['passwordHash'],
      },
    },
  });

  User.associate = ({ ExternalIdentity, StudyGroup, UserGroupMembership, UserRole, UserRoleAssignment }) => {
    User.belongsTo(UserRole, {
      foreignKey: 'roleId',
      as: 'primaryRole',
    });
    User.belongsToMany(UserRole, {
      through: UserRoleAssignment,
      foreignKey: 'userId',
      otherKey: 'userRoleId',
      as: 'userRoles',
    });
    User.belongsTo(StudyGroup, {
      foreignKey: 'selectedGroupId',
      as: 'selectedGroup',
    });
    User.belongsToMany(StudyGroup, {
      through: UserGroupMembership,
      foreignKey: 'userId',
      otherKey: 'groupId',
      as: 'studyGroups',
    });
    User.hasMany(ExternalIdentity, {
      foreignKey: 'userId',
      as: 'externalIdentities',
    });
  };
  return User;
};
