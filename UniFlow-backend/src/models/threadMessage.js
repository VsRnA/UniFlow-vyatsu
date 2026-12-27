export default (sequelize, T) => sequelize.define(
  'ThreadMessage',
  {
    id: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    threadId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    userId: {
      type: T.INTEGER.UNSIGNED,
      allowNull: false,
    },
    attachments: T.JSON,
    fileData: T.JSON,
    body: {
      type: T.TEXT,
      allowNull: false,
    },
  },
  {
    tableName: 'thread_messages',
    underscored: true,
  },
);
