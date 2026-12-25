import path from 'node:path';
import storage from '#infrastructure/storage.js';
import FileResponse from '#lib/fileResponse.js';
import { rIntegrationTemplates } from '#repos';
import { ValidationError } from '#errors';

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const TEMPLATE_KEY = 'integration/templates/catalog.xlsx';

export default async () => {
  const template = await rIntegrationTemplates.getObject();
  if (template.objectKey !== TEMPLATE_KEY || template.contentType !== XLSX_MIME) {
    throw new Error('Integration returned an invalid template object');
  }

  const file = await storage.download(template.objectKey);
  return new FileResponse({
    buffer: file.data,
    contentType: XLSX_MIME,
    fileName: getSafeTemplateFileName(template.fileName),
  });
};

function getSafeTemplateFileName(fileName) {
  const safeName = path.basename(String(fileName || '').replaceAll('\\', '/'));
  if (!safeName || safeName.length > 255 || /[\r\n\0"]/.test(safeName)) {
    throw new ValidationError('Некорректное имя файла шаблона');
  }
  return safeName;
}
