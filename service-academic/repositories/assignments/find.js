import db from '#db';

export default async (query, options) => db.Assignment.findOne({
  ...options?.sequelizeOptions,
  where: {
    id: query.id,
    courseId: query.courseId,
  },
  include: [{ model: db.Course, as: 'course' }],
});
