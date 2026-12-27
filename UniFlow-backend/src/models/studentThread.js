export default (sequelize, T) => sequelize.define(
  'StudentThread',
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
      allowNull: true,
    },
    assignmentId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: true,
    },
    gradeId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: true,
    },
    category: T.STRING(64),
    stage: T.STRING(16),
    title: {
      type: T.STRING(255),
      allowNull: false,
    },
    status: {
      type: T.ENUM('open', 'closed', 'accepted', 'rejected'),
      allowNull: false,
    },
  },
  {
    tableName: 'student_threads',
    underscored: true,
  },
);
