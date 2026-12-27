import { sequelize, QueryTypes } from '#db';

export default async ({ courseIds }, options) => {
  if (!courseIds.length) return [];
  return sequelize.query(`
    SELECT course_id AS "courseId", COUNT(*)::integer AS "materialCount", MAX(published_at) AS "publishedAt"
    FROM course_materials
    WHERE course_id IN (:courseIds) AND is_published
    GROUP BY course_id
  `, {
    ...options?.sequelizeOptions,
    type: QueryTypes.SELECT,
    replacements: { courseIds },
  });
};
