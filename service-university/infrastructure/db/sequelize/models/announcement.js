export default ({ defineModel, DataTypes }) => {
  defineModel('Announcement', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    body: { type: DataTypes.TEXT, allowNull: false },
    sourceUrl: { type: DataTypes.STRING(2048), allowNull: true, field: 'source_url' },
    isPublished: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_published',
    },
    publishedAt: { type: DataTypes.DATE, allowNull: false, field: 'published_at' },
    card: { type: DataTypes.JSONB, allowNull: true },
    createdByUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'created_by_user_id',
    },
  }, {
    tableName: 'announcements',
    underscored: true,
    indexes: [{
      name: 'announcements_published_at_idx',
      fields: ['is_published', 'published_at'],
    }],
  });
};
