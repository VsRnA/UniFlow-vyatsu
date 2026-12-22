export default ({ defineModel, defineAssociations, DataTypes }) => {
  const CourseAnnouncement = defineModel('CourseAnnouncement', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
    title: { type: DataTypes.STRING(255), allowNull: false },
    body: { type: DataTypes.TEXT, allowNull: false },
    createdByUserId: { type: DataTypes.INTEGER, allowNull: false, field: 'created_by_user_id' },
    publishedAt: { type: DataTypes.DATE, allowNull: false, field: 'published_at' },
  }, {
    tableName: 'course_announcements',
    underscored: true,
    indexes: [{ name: 'course_announcements_course_date_idx', fields: ['course_id', 'published_at'] }],
  });
  defineAssociations((models) => {
    CourseAnnouncement.belongsTo(models.Course, { foreignKey: 'courseId', as: 'course' });
  });
  return CourseAnnouncement;
};
