export default (sequelize, T) => sequelize.define(
  'QuizAttempt',
  {
    id: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    quizId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    userId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    ordinal: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 1,
    },
    deadline: {
      type: T.DATE,
      allowNull: false,
    },
    answers: {
      type: T.JSON,
      allowNull: true,
    },
    score: {
      type: T.INTEGER.UNSIGNED,
      allowNull: true,
    },
  },
  {
    tableName: 'quiz_attempts',
    underscored: true,
  },
);
