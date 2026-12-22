import { ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAssignments, rSubmissions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const assignment = await rAssignments.get(payload.assignmentId);
  if (!assignment) throw new NotFoundError('Задание не найдено');
  const course = await rCourses.get(assignment.courseId);
  if (payload.forTeacher && course.teacherUserId !== userId) throw new ForbiddenError('Нет доступа к сдачам');
  const submissions = await rSubmissions.list({
    assignmentId: assignment.id,
    ...(payload.forTeacher ? {} : { userId }),
  });
  return submissions.map((submission) => ({
    id: submission.id,
    assignmentId: submission.assignmentId,
    userId: submission.userId,
    attemptNumber: submission.attemptNumber,
    fileName: submission.fileName,
    contentType: submission.contentType,
    fileSize: Number(submission.fileSize),
    state: submission.state,
    submittedAt: submission.submittedAt,
  }));
};
