import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import config from '#config';
import { invalidRequest } from '#lib/errors.js';

const MAX_EXCEL_BYTES = 5 * 1024 * 1024;
const bucket = config.TIMEWEB_BUCKET_NAME;
const client = new S3Client({
  region: config.TIMEWEB_REGION,
  endpoint: config.TIMEWEB_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: config.TIMEWEB_ACCESS_KEY_ID,
    secretAccessKey: config.TIMEWEB_SECRET_ACCESS_KEY,
  },
});

export async function getExcelObject(key) {
  assertStorageConfigured();
  assertTransientImportKey(key);

  const response = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (response.ContentLength > MAX_EXCEL_BYTES) {
    throw invalidRequest('XLSX-файл не должен превышать 5 МБ');
  }

  return readLimitedBody(response.Body);
}

export async function putTemplateObject(key, body) {
  assertStorageConfigured();
  if (key !== 'integration/templates/catalog.xlsx') {
    throw new Error('Недопустимый ключ шаблона каталога');
  }

  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: body,
    ContentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  }));
}

export async function deleteTransientObject(key) {
  assertStorageConfigured();
  assertTransientImportKey(key);
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

function assertStorageConfigured() {
  if (!bucket || !config.TIMEWEB_ACCESS_KEY_ID || !config.TIMEWEB_SECRET_ACCESS_KEY) {
    throw new Error('S3-compatible storage is not configured for Integration');
  }
}

function assertTransientImportKey(key) {
  if (
    typeof key !== 'string'
    || !/^integration\/transient\/imports\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.xlsx$/i.test(key)
  ) {
    throw new Error('Недопустимый ключ временного импорта');
  }
}

async function readLimitedBody(body) {
  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of body) {
    totalBytes += chunk.byteLength;
    if (totalBytes > MAX_EXCEL_BYTES) {
      throw invalidRequest('XLSX-файл не должен превышать 5 МБ');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, totalBytes);
}
