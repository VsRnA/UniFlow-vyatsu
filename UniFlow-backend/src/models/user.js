export default (sequelize, Sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: Sequelize.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    email: {
      type: Sequelize.STRING(254),
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: Sequelize.STRING(60),
      allowNull: false,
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
  }, {
    tableName: 'users',
    underscored: true,
    defaultScope: {
      attributes: {
        exclude: ['passwordHash'],
      },
    },
  });

  User.associate = ({ UserRole, UserRoleAssignment }) => {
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
  };
  return User;
};
