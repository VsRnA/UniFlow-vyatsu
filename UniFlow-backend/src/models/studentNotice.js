export default (sequelize, T) => sequelize.define(
  'StudentNotice',
  {
    id: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    groupId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    userId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    body: {
      type: T.TEXT,
      allowNull: false,
    },
    eventKey: T.STRING(128),
    targetKind: {
      type: T.STRING(24),
      allowNull: true,
    },
    targetId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: true,
    },
    readAt: {
      type: T.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'student_notices',
    underscored: true,
  },
);
