import db from '#db';

export default async (courseId, options) => db.CourseAnnouncement.findAll({
  ...options?.sequelizeOptions,
  where: { courseId },
  order: [['publishedAt', 'DESC'], ['id', 'DESC']],
});
