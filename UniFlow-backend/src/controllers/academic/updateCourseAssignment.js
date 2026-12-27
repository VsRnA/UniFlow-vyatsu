import { rAcademicAssignments } from '#repos';
import ownedCourse from './lib/ownedCourse.js';

export default async ({ params, payload, context }) => {
  const course = await ownedCourse(params.courseId, context.user.id);
  return rAcademicAssignments.update({
    courseId: course.id,
    assignmentId: params.assignmentId,
    title: payload.title,
    instructions: payload.instructions,
    dueAt: payload.dueAt,
    allowResubmission: payload.allowResubmission,
  });
};
