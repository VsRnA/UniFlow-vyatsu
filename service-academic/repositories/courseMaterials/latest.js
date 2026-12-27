import { sequelize, QueryTypes } from '#db';

export default async ({ courseIds, viewerId }, options) => {
  if (!courseIds.length) return [];
  return sequelize.query(`
    SELECT course_id AS "courseId", COUNT(*)::integer AS "materialCount", MAX(published_at) AS "publishedAt"
    FROM course_materials
    JOIN course_offerings AS courses ON courses.id = course_materials.course_id
    WHERE course_id IN (:courseIds) AND is_published
      AND (recipient_ids IS NULL OR :viewerId = ANY(recipient_ids) OR courses.teacher_user_id = :viewerId)
    GROUP BY course_id
  `, {
    ...options?.sequelizeOptions,
    type: QueryTypes.SELECT,
    replacements: { courseIds, viewerId },
  });
};
