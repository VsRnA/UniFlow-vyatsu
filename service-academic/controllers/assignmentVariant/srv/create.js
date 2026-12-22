import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { NotFoundError } from '#errors';
import { rAssignments, rAssignmentVariants } from '#repositories';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const assignment = await rAssignments.get(payload.assignmentId);
  if (!assignment) throw new NotFoundError('Задание не найдено');
  assertCourseTeacher(assignment.course, userId);

  const variant = await rAssignmentVariants.create({
    assignmentId: assignment.id,
    label: payload.label,
    capacity: payload.capacity,
  });
  return {
    id: variant.id,
    assignmentId: variant.assignmentId,
    label: variant.label,
    capacity: variant.capacity,
    selectedCount: 0,
  };
};
