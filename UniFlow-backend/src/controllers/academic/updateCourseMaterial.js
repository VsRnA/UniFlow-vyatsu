import { afterChange, groupNotice } from '#services/groupNotices.js';
import { rAcademicMaterials } from '#repos';
import ownedCourse from './lib/ownedCourse.js';
import materialRecipients from './lib/materialRecipients.js';

export default async ({ params, payload, context }) => {
  const course = await ownedCourse(params.courseId, context.user.id);
  const recipientIds = await materialRecipients(course.groupCode, payload.recipientIds);
  const saved = await rAcademicMaterials.update({
    courseId: course.id,
    materialId: params.materialId,
    title: payload.title,
    description: payload.description,
    recipientIds,
  });
  await afterChange('materialUpdate', () => groupNotice({
    groupCode: course.groupCode,
    category: 'tasks',
    recipientIds,
    body: `Обновлён материал · ${payload.title.trim()}`,
  }));
  return saved;
};
