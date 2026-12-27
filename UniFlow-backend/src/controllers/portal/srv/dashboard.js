import { rAcademic, rAcademicCourses, rAccount, rStudyGroups, rUserGroupMemberships } from '#repos';
import { ForbiddenError, NotFoundError } from '#errors';
import { assertStudent, assertTeacher } from '#services/groupAccess.js';

const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Kirov' });

export default async ({ userId, groupId, teacher }) => {
  const [group, membership] = await Promise.all([
    rStudyGroups.find({ id: groupId, isActive: true }),
    rUserGroupMemberships.find({ groupId, userId, status: 'active' }),
  ]);
  if (!group) throw new NotFoundError('Учебная группа не найдена');
  if (!membership) throw new ForbiddenError('Нет доступа к группе');
  if (teacher) assertTeacher(membership.role);
  else assertStudent(membership.role);

  const groupCode = group.code;
  const day = calendar.format(new Date());
  const midnight = Date.parse(day);
  const offset = (days) => new Date(midnight + days * 86400000).toISOString().slice(0, 10);
  const monday = -((new Date(midnight).getUTCDay() + 6) % 7);
  const [summary, lessons, exams, profile, students] = await Promise.all([
    rAcademicCourses.dashboard({ groupCode, teacher }),
    teacher
      ? rAcademic.list({ teacherUserId: userId, from: day, to: offset(90) })
      : rAcademic.list({ groupCode, from: offset(monday), to: offset(monday + 6) }),
    teacher ? [] : rAcademic.list({ groupCode, from: day, to: offset(29), kind: 'exam' }),
    teacher ? rAccount.findProfile({ userId }) : null,
    teacher ? rUserGroupMemberships.count({ groupId, status: 'active', roles: ['student', 'leader'] }) : null,
  ]);
  const schedule = teacher ? lessons.filter(item => item.date === day
    || /консультац|экзамен|зач[её]т|exam|consultation/i.test(item.lessonType ?? '')) : lessons;
  return { day, summary, schedule, exams, avatar: profile?.avatar ?? null, students };
};
