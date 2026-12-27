import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { NotFoundError } from '#errors';
import { rCourses, rCourseMaterials } from '#repositories';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const course = await rCourses.get(payload.courseId);
  if (!course) throw new NotFoundError('Учебный курс не найден');
  assertCourseTeacher(course, userId);

  if (payload.linkedMaterialId != null) {
    const linked = await rCourseMaterials.findPublished({ id: payload.linkedMaterialId, courseId: course.id });
    if (!linked) throw new NotFoundError('Связанный материал курса не найден');
  }

  const material = await rCourseMaterials.create({
    linkedMaterialId: payload.linkedMaterialId ?? null,
    courseId: course.id,
    title: payload.title,
    recipientIds: payload.recipientIds ?? null,
    materialType: payload.materialType,
    description: payload.description ?? null,
    sourceUrl: payload.sourceUrl ?? null,
    fileObjectKey: payload.fileObjectKey ?? null,
    fileName: payload.fileName ?? null,
    contentType: payload.contentType ?? null,
    fileSize: payload.fileSize ?? null,
    createdByUserId: userId,
    isPublished: true,
    publishedAt: new Date(),
  });
  return {
    id: material.id,
    courseId: material.courseId,
    title: material.title,
    materialType: material.materialType,
    description: material.description,
    linkedMaterialId: material.linkedMaterialId,
    sourceUrl: material.sourceUrl,
    fileObjectKey: material.fileObjectKey,
    fileName: material.fileName,
    contentType: material.contentType,
    fileSize: material.fileSize === null ? null : Number(material.fileSize),
    publishedAt: material.publishedAt,
  };
};
