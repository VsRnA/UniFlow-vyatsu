import db from '#db';

export default async (id, options) => db.Submission.findByPk(id, {
  ...options?.sequelizeOptions,
  include: [{ model: db.Assignment, as: 'assignment', include: [{ model: db.Course, as: 'course' }] }],
});
