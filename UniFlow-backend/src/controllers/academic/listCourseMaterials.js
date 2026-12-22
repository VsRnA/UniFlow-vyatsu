import storage from '#infrastructure/storage.js';
import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicCourses, rAcademicMaterials } from '#repos';

export default async ({ params, context }) => {
  const course = await rAcademicCourses.get(Number(params.courseId));
  await getGroupRole({ groupCode: course.groupCode, userId: context.user.id });
  const materials = await rAcademicMaterials.list(course.id);
  return Promise.all(materials.map(async ({ fileObjectKey, ...material }) => ({
    ...material,
    fileUrl: fileObjectKey
      ? (await storage.getSignedDownloadUrl(fileObjectKey, 300)).url
      : null,
  })));
};
