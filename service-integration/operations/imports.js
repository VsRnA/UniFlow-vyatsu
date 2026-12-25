import getImport from '../controllers/people/srv/getImport.js';
import importBatch from '../controllers/imports/importBatch.js';
import importCatalogExcel from '../controllers/imports/importCatalogExcel.js';
import describeCatalogTemplate from '../controllers/imports/catalogTemplate.js';
import downloadCatalogTemplate from '../controllers/imports/downloadCatalogTemplate.js';
import formatAttendanceExport from '../controllers/attendance/srv/formatExport.js';
import { deleteTransientObject, getExcelObject, putTemplateObject } from '../infrastructure/storage.js';
import { unavailable } from '../lib/errors.js';

const XLSX_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export default {
  createIntegrationImport: {
    handler: ({ payload, context }) => importBatch({
      payload: {
        dataset: payload.dataset,
        sourceVersion: payload.sourceVersion,
        scope: payload.scope,
        records: payload.records,
      },
      headers: { 'idempotency-key': payload.idempotencyKey },
      context,
    }),
  },
  importIntegrationCatalogExcel: {
    handler: async ({ payload, context }) => {
      try {
        let workbook;
        try {
          workbook = await getExcelObject(payload.objectKey);
        } catch (error) {
          if (error.statusCode) throw error;
          throw unavailable();
        }
        return await importCatalogExcel({
          payload: workbook,
          headers: { 'idempotency-key': payload.idempotencyKey },
          context,
        });
      } finally {
        try {
          await deleteTransientObject(payload.objectKey);
        } catch (error) {
          console.error('Failed to delete transient XLSX import object:', error.name || 'StorageError');
        }
      }
    },
  },
  getIntegrationImport: {
    handler: ({ payload }) => getImport(payload.id),
  },
  getIntegrationCatalogTemplate: {
    handler: describeCatalogTemplate,
  },
  getIntegrationCatalogTemplateObject: {
    handler: async () => {
      const objectKey = 'integration/templates/catalog.xlsx';
      const workbook = await downloadCatalogTemplate();
      try {
        await putTemplateObject(objectKey, workbook);
      } catch {
        throw unavailable();
      }
      return {
        objectKey,
        contentType: XLSX_CONTENT_TYPE,
        fileName: 'vyatsu-catalog-template-v1.xlsx',
      };
    },
  },
  formatIntegrationAttendanceExport: {
    handler: ({ payload, context }) => formatAttendanceExport({
      clientId: 'vyatsu',
      requestId: context.requestId,
      groupCode: payload.groupCode,
      fromDate: payload.from,
      toDate: payload.to,
      page: payload.page,
      limit: payload.limit,
      pageResult: { items: payload.items, total: payload.total },
      identities: payload.identities,
    }),
  },
};
