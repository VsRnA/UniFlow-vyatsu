import { assertTeacher, getGroupRole } from '#services/groupAccess.js';
import { rAcademicCourses, rAcademicAssignments } from '#repos';

export default async ({ params, payload, context }) => {
  const course = await rAcademicCourses.get(Number(params.courseId));
  const role = await getGroupRole({ groupCode: course.groupCode, userId: context.user.id });
  assertTeacher(role);
  return rAcademicAssignments.create({
    courseId: course.id,
    title: payload.title.trim(),
    instructions: payload.instructions.trim(),
    assignmentType: payload.assignmentType,
    dueAt: payload.dueAt,
    state: payload.state,
    allowResubmission: payload.allowResubmission,
  });
};
