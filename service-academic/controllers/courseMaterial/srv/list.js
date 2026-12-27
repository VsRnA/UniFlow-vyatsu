import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rCourses, rCourseMaterials } from '#repositories';

export default async (query) => {
  const userId = query.context?.userAssertion ? assertServiceUser(query.context).userId : null;
  const course = await rCourses.get(query.courseId);
  if (!course?.isActive) return [];
  const owner = userId !== null && course.teacherUserId === userId;
  const materials = await rCourseMaterials.list({ courseId: course.id, ...(!owner && { viewerId: userId }) });
  const visible = new Set(materials.map(item => item.id));
  return materials.map((material) => ({
    id: material.id,
    ...(owner && { recipientIds: material.recipientIds }),
    courseId: material.courseId,
    title: material.title,
    materialType: material.materialType,
    description: material.description,
    linkedMaterialId: visible.has(material.linkedMaterialId) ? material.linkedMaterialId : null,
    sourceUrl: material.sourceUrl,
    fileObjectKey: material.fileObjectKey,
    fileName: material.fileName,
    contentType: material.contentType,
    fileSize: material.fileSize === null ? null : Number(material.fileSize),
    publishedAt: material.publishedAt,
  }));
};
