export default (sequelize, T) => sequelize.define(
  'Quiz',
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
    teacherId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    title: {
      type: T.STRING(255),
      allowNull: false,
    },
    minutes: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    questions: {
      type: T.JSON,
      allowNull: false,
    },
  },
  {
    tableName: 'quizzes',
    underscored: true,
  },
);
