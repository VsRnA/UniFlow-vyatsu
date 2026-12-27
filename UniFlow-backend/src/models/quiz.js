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
    subject: T.STRING(180),
    opensAt: T.DATE,
    dueAt: T.DATE,
    training: {
      type: T.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    maxAttempts: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 1,
    },
    passScore: {
      type: T.INTEGER.UNSIGNED,
      allowNull: true,
    },
    allowReview: {
      type: T.BOOLEAN,
      allowNull: false,
      defaultValue: false,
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
