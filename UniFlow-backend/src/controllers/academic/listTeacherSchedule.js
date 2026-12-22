import { ForbiddenError } from '#errors';
import { rAcademic, rUserGroupMemberships } from '#repos';

export default async ({ params, query, context }) => {
  const teacherUserId = params.teacherId === undefined
    ? context.user.id
    : Number(params.teacherId);
  const teacherMembership = await rUserGroupMemberships.find({
    userId: teacherUserId,
    role: 'teacher',
    status: 'active',
  });
  if (!teacherMembership) {
    throw new ForbiddenError('Расписание доступно только назначенному преподавателю');
  }

  return rAcademic.list({
    teacherUserId,
    from: query.from,
    to: query.to,
  });
};
