import { afterChange, groupNotice } from '#services/groupNotices.js';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { ValidationError } from '#errors';
import storage from '#infrastructure/storage.js';
import { rAcademicMaterials } from '#repos';
import validateDocumentUpload from '#services/validateDocumentUpload.js';
import ownedCourse from './lib/ownedCourse.js';
import materialRecipients from './lib/materialRecipients.js';

export default async ({ params, payload, file, context }) => {
  const course = await ownedCourse(Number(params.courseId), context.user.id);
  const recipientIds = await materialRecipients(course.groupCode, payload.recipientIds);
  if (typeof payload.title !== 'string' || !payload.title.trim() || payload.title.length > 255
    || !['lecture', 'lab', 'assessment', 'other'].includes(payload.materialType)
    || (payload.description != null && (typeof payload.description !== 'string' || payload.description.length > 20000))) {
    throw new ValidationError('Проверьте название, тип и описание материала');
  }
  if (typeof payload.linkedMaterialId === 'string' && !/^[1-9][0-9]{0,9}$/.test(payload.linkedMaterialId)) {
    throw new ValidationError('Некорректный идентификатор материала');
  }
  const linkedMaterialId = payload.linkedMaterialId == null
    ? null : Number(payload.linkedMaterialId);
  if (linkedMaterialId !== null && (!['number', 'string'].includes(typeof payload.linkedMaterialId) || !Number.isInteger(linkedMaterialId) || linkedMaterialId < 1 || linkedMaterialId > 2147483647)) {
    throw new ValidationError('Некорректный идентификатор материала');
  }
  let objectKey;
  let attachment;
  if (file) {
    attachment = validateDocumentUpload(file);
    objectKey = `materials/${course.id}/${randomUUID()}${path.extname(attachment.fileName).toLowerCase()}`;
    await storage.upload(file.buffer, objectKey, {
      contentType: attachment.contentType,
      metadata: {
        originalName: encodeURIComponent(attachment.fileName),
      },
    });
  }

  try {
    const material = await rAcademicMaterials.create({
      courseId: course.id,
      title: payload.title.trim(),
      recipientIds,
      materialType: payload.materialType,
      description: payload.description?.trim(),
      linkedMaterialId,
      sourceUrl: payload.sourceUrl,
      fileObjectKey: objectKey,
      fileName: attachment?.fileName,
      contentType: attachment?.contentType,
      fileSize: file?.size,
    });
    await afterChange('material', () => groupNotice({
      groupCode: course.groupCode,
      category: 'tasks',
      recipientIds,
      body: `Новый материал · ${material.title}`,
    }));
    return serializeMaterial(material);
  } catch (error) {
    if (objectKey) await storage.delete(objectKey);
    throw error;
  }
};

async function serializeMaterial(material) {
  const { fileObjectKey, ...response } = material;
  return {
    ...response,
    fileSize: response.fileSize === null ? null : Number(response.fileSize),
    fileUrl: fileObjectKey ? (await storage.getSignedDownloadUrl(fileObjectKey, 300)).url : null,
  };
}
