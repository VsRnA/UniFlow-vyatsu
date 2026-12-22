import db from '#db';

export default async (query, options) => db.Assignment.findAll({
  ...options?.sequelizeOptions,
  where: {
    courseId: query.courseId,
    ...(query.includeDrafts !== true && { state: 'published' }),
  },
  order: [['dueAt', 'ASC'], ['id', 'ASC']],
});
