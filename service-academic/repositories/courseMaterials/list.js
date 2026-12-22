import db from '#db';

export default async (query, options) => db.CourseMaterial.findAll({
  ...options?.sequelizeOptions,
  where: {
    courseId: query.courseId,
    isPublished: true,
  },
  order: [['publishedAt', 'DESC'], ['id', 'DESC']],
});
