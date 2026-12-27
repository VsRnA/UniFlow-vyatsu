import { rAcademicMaterials } from '#repos';
import ownedCourse from './lib/ownedCourse.js';

export default async ({ params, context }) => {
  const course = await ownedCourse(params.courseId, context.user.id);
  return rAcademicMaterials.remove({
    courseId: course.id,
    materialId: params.materialId,
  });
};
