import { sequelize, QueryTypes } from '#db';

export default async (course, options) => {
  const rows = await sequelize.query(`
    INSERT INTO course_offerings
      (external_id, group_code, name, teacher_user_id, is_active, created_at, updated_at)
    VALUES (:externalId, :groupCode, :name, :teacherUserId, :isActive, NOW(), NOW())
    ON CONFLICT (external_id) DO UPDATE SET
      name = EXCLUDED.name, teacher_user_id = EXCLUDED.teacher_user_id,
      is_active = EXCLUDED.is_active, updated_at = NOW()
    WHERE course_offerings.group_code = EXCLUDED.group_code
    RETURNING id
  `, {
    ...options?.sequelizeOptions,
    type: QueryTypes.SELECT,
    replacements: {
      externalId: course.externalId, groupCode: course.groupCode, name: course.name,
      teacherUserId: course.teacherUserId, isActive: course.isActive,
    },
  });
  return rows[0] ?? null;
};
