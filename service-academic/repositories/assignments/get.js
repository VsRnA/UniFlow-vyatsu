import db from '#db';

export default async (id, options) => db.Assignment.findByPk(id, {
  ...options?.sequelizeOptions,
  include: [{ model: db.Course, as: 'course' }],
});
