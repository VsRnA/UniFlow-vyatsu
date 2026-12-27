import { rCourseMaterials } from '#repositories';

export default async (query) => {
  const materials = await rCourseMaterials.list(query);
  return materials.map((material) => ({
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
  }));
};
