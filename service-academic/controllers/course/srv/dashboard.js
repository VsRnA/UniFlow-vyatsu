import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rCourses, rAssignments, rCourseMaterials, rSubmissions } from '#repositories';
import personalProgress from '#services/personalProgress.js';
import { pendingByAssignment, selectCards } from '../lib/dashboard.js';

export default async ({ groupCode, teacher, context }) => {
  const { userId } = assertServiceUser(context);
  const rows = await rCourses.list({ groupCode });
  const courses = rows.filter(course => !teacher || course.teacherUserId === userId)
    .map(({ id, name }) => ({ id, name }));
  const names = new Map(courses.map(course => [course.id, course.name]));
  const courseId = courses.map(course => course.id);
  if (!courseId.length) return { courses, ...selectCards([]) };

  const [assignments, materials] = await Promise.all([
    rAssignments.list({ courseId, includeDrafts: teacher }, {
      sequelizeOptions: { attributes: ['id', 'courseId', 'title', 'dueAt', 'assignmentType', 'state'] },
    }),
    teacher ? [] : rCourseMaterials.list({ courseId, viewerId: userId }, {
      sequelizeOptions: { attributes: ['courseId', 'title'], limit: 1 },
    }),
  ]);

  const visible = assignments.filter(row => row.state !== 'draft');
  const progress = teacher ? new Map() : await personalProgress(visible, context);
  const attempts = teacher && visible.length ? await rSubmissions.list({
    assignmentId: visible.map(task => task.id),
  }, {
    sequelizeOptions: { attributes: ['assignmentId', 'userId', 'state', 'attemptNumber', 'submittedAt'] },
  }) : [];
  const counts = pendingByAssignment(attempts);
  const tasks = visible.map(({ id, courseId: course, title, assignmentType, dueAt, state }) => ({
    id, courseId: course, title, assignmentType, dueAt, state,
    courseName: names.get(course),
    ...progress.get(id),
    ...(teacher && { pendingCount: counts.get(id) ?? 0 }),
  }));
  const [latest] = materials;
  return {
    courses,
    ...selectCards(tasks, counts),
    ...(latest && { latest: {
      courseId: latest.courseId, courseName: names.get(latest.courseId), title: latest.title,
    } }),
  };
};
