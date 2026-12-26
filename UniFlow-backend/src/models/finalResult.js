export default (sequelize, T) => sequelize.define(
  'FinalResult',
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
    teacherId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    courseId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    subject: {
      type: T.STRING(255),
      allowNull: false,
    },
    term: {
      type: T.STRING(16),
      allowNull: false,
    },
    mark: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
  },
  {
    tableName: 'final_results',
    underscored: true,
  },
);
