export default (sequelize, Sequelize) => {
  const UserGroupMembership = sequelize.define('UserGroupMembership', {
    userId: {
      type: Sequelize.INTEGER.UNSIGNED,
      primaryKey: true,
      allowNull: false,
      field: 'user_id',
    },
    groupId: {
      type: Sequelize.INTEGER.UNSIGNED,
      primaryKey: true,
      allowNull: false,
      field: 'group_id',
    },
    role: {
      type: Sequelize.ENUM('student', 'teacher', 'leader'),
      allowNull: false,
    },
    status: {
      type: Sequelize.ENUM('active', 'removed'),
      allowNull: false,
      defaultValue: 'active',
    },
    semester: { type: Sequelize.TINYINT.UNSIGNED, allowNull: true },
    subgroup: { type: Sequelize.STRING(64), allowNull: true },
    assignedByUserId: {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      field: 'assigned_by_user_id',
    },
  }, {
    tableName: 'user_group_memberships',
    underscored: true,
  });

  UserGroupMembership.associate = ({ StudyGroup, User }) => {
    UserGroupMembership.belongsTo(User, {
      foreignKey: 'userId',
      as: 'user',
    });
    UserGroupMembership.belongsTo(StudyGroup, {
      foreignKey: 'groupId',
      as: 'group',
    });
    UserGroupMembership.belongsTo(User, {
      foreignKey: 'assignedByUserId',
      as: 'assignedBy',
    });
  };

  return UserGroupMembership;
};
