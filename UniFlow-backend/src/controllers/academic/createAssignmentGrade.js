import { afterChange, groupNotice } from '#services/groupNotices.js';
import { assertStudent, assertTeacher, getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments, rAcademicGrades } from '#repos';

export default async ({ params, payload, context }) => {
  const assignment = await rAcademicAssignments.get(Number(params.assignmentId));
  const role = await getGroupRole({
    groupCode: assignment.groupCode,
    userId: context.user.id,
  });
  assertTeacher(role);
  assertStudent(await getGroupRole({
    groupCode: assignment.groupCode,
    userId: payload.userId,
  }));
  const saved = await rAcademicGrades.create({
    assignmentId: assignment.id,
    userId: payload.userId,
    resultType: payload.resultType,
    score: payload.score,
    outcome: payload.outcome,
    comment: payload.comment,
  });
  const mark = saved.score ?? (saved.outcome === 'passed' ? 'Зачёт' : 'Незачёт');
  await afterChange('grade', () => groupNotice({
    groupCode: assignment.groupCode,
    category: 'reviews',
    recipientIds: [payload.userId],
    body: `Оценка за работу «${assignment.title}» — ${mark}`,
  }));
  return saved;
};
