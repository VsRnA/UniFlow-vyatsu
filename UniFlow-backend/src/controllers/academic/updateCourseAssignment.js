import { afterChange, groupNotice } from '#services/groupNotices.js';
import { rAcademicAssignments } from '#repos';
import ownedCourse from './lib/ownedCourse.js';

export default async ({ params, payload, context }) => {
  const course = await ownedCourse(params.courseId, context.user.id);
  const saved = await rAcademicAssignments.update({
    courseId: course.id,
    assignmentId: params.assignmentId,
    title: payload.title,
    instructions: payload.instructions,
    dueAt: payload.dueAt,
    allowResubmission: payload.allowResubmission,
  });
  await afterChange('assignmentUpdate', async () => {
    const assignment = await rAcademicAssignments.get(saved.id);
    if (assignment.state === 'published') {
      await groupNotice({
        groupCode: course.groupCode,
        category: 'tasks',
        body: `Изменено задание · ${assignment.title}`,
      });
    }
  });
  return saved;
};
