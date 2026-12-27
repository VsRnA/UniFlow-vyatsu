import db from '#db';

export default async ({ id, courseId, values }, options) => db.Assignment.update(values, {
  ...options?.sequelizeOptions,
  where: { id, courseId, state: ['draft', 'published'] },
});
