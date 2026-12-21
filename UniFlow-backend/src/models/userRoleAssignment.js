export default (sequelize, Sequelize) => {
  const UserRoleAssignment = sequelize.define('UserRoleAssignment', {
    userId: {
      type: Sequelize.INTEGER.UNSIGNED,
      primaryKey: true,
      allowNull: false,
      field: 'user_id',
    },
    userRoleId: {
      type: Sequelize.INTEGER.UNSIGNED,
      primaryKey: true,
      allowNull: false,
      field: 'user_role_id',
    },
  }, {
    tableName: 'user_role_assignments',
    timestamps: false,
  });

  UserRoleAssignment.associate = ({ User, UserRole }) => {
    UserRoleAssignment.belongsTo(User, {
      foreignKey: 'userId',
    });
    UserRoleAssignment.belongsTo(UserRole, {
      foreignKey: 'userRoleId',
    });
  };

  return UserRoleAssignment;
};
