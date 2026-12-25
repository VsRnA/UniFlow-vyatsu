import { randomUUID } from 'node:crypto';
import storage from '#infrastructure/storage.js';
import { ValidationError } from '#errors';
import { rIntegrationImports } from '#repos';

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default async ({ payload, headers }) => {
  if (!Buffer.isBuffer(payload)) throw new ValidationError('Прикрепите XLSX-файл');
  if (headers['content-type']?.split(';')[0] !== XLSX_MIME || payload.length > MAX_FILE_SIZE) {
    throw new ValidationError('Поддерживается XLSX-файл размером до 5 МБ');
  }

  const idempotencyKey = headers['idempotency-key'];
  if (typeof idempotencyKey !== 'string' || idempotencyKey.length < 8 || idempotencyKey.length > 128) {
    throw new ValidationError('Idempotency-Key должен содержать от 8 до 128 символов');
  }

  const objectKey = `integration/transient/imports/${randomUUID()}.xlsx`;
  await storage.upload(payload, objectKey, { contentType: XLSX_MIME });

  return rIntegrationImports.importExcel({ objectKey, idempotencyKey });
};
