import db from '#db';

export default async ({ id, courseId, values }, options) => db.CourseMaterial.update(values, {
  ...options?.sequelizeOptions,
  where: { id, courseId, isPublished: true },
});
