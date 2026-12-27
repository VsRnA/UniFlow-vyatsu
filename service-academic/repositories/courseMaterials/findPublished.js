import db from '#db';

export default async ({ id, courseId }, options) => db.CourseMaterial.findOne({
  ...options?.sequelizeOptions,
  where: { id, courseId, isPublished: true },
});
