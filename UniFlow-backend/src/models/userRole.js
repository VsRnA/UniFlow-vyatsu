export default (sequelize, Sequelize) => {
  const UserRole = sequelize.define('UserRole', {
    id: {
      type: Sequelize.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },
    keyWord: {
      type: Sequelize.STRING(50),
      allowNull: false,
      unique: true,
      field: 'key_word',
    },
    isSystem: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_system',
    },
  }, {
    tableName: 'user_roles',
    timestamps: false,
  });

  UserRole.associate = ({ User, UserRoleAssignment }) => {
    UserRole.hasMany(User, {
      foreignKey: 'roleId',
      as: 'primaryUsers',
    });
    UserRole.belongsToMany(User, {
      through: UserRoleAssignment,
      foreignKey: 'userRoleId',
      otherKey: 'userId',
      as: 'users',
    });
  };

  return UserRole;
};
