import { randomUUID, timingSafeEqual } from 'node:crypto';
import express from 'express';
import OpenApiRequest from 'openapi-request-validator';
import RefParser from 'json-schema-ref-parser';
import { fileURLToPath } from 'node:url';
import config from '#config';
import importDataset from '#controllers/imports/importBatch.js';
import describeCatalogTemplate from '#controllers/imports/catalogTemplate.js';
import downloadCatalogTemplate from '#controllers/imports/downloadCatalogTemplate.js';
import importCatalogExcel from '#controllers/imports/importCatalogExcel.js';
import getImport from '#controllers/people/getImport.js';
import exportAttendance from '#controllers/attendance/export.js';
import claimIdentity from '#controllers/identities/claim.js';
import authenticateIdentity from '#controllers/identities/authenticate.js';
import startAuthTiming from './authTiming.js';
import { unauthorized } from '#lib/errors.js';

const OpenAPIRequestValidator = OpenApiRequest.default;
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const EXCEL_IMPORT_PATH = '/api/integration/v1/imports/excel';
const EXCEL_TEMPLATE_PATH = '/api/integration/v1/templates/catalog.xlsx';
const schemaDirectory = fileURLToPath(new URL('../schemas/rest/', import.meta.url));
const openapiPath = `${schemaDirectory}/openapi.yml`;
const openapi = await RefParser.dereference(openapiPath);
const handlers = {
  importUniversityDataset: importDataset,
  describeCatalogTemplate,
  getVyatSUImport: getImport,
  exportAttendanceForVyatSU: exportAttendance,
  claimBotIdentity: claimIdentity,
  authenticateBotIdentity: authenticateIdentity,
};

const routes = Object.entries(openapi.paths || {}).flatMap(([path, methods]) => (
  Object.entries(methods).map(([method, definition]) => ({
    path: path.replace(/\{([^}]+)\}/g, ':$1'),
    method: method.toLowerCase(),
    operationId: definition.operationId,
    security: definition.security ?? openapi.security,
    handler: handlers[definition.operationId],
    validator: new OpenAPIRequestValidator(definition),
  }))
)).filter(({ operationId }) => operationId !== 'importCatalogExcel' && operationId !== 'downloadCatalogTemplate');

export default function createHttpServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '4mb', strict: true }));
  app.get('/health', (request, response) => response.json({ service: 'integration', status: 'ok' }));
  app.use('/api/integration/v1', express.static(schemaDirectory, {
    fallthrough: true,
    index: false,
    dotfiles: 'deny',
  }));

  routes.forEach((route) => {
    if (!route.handler) throw new Error(`HTTP operation not found: ${route.operationId}`);
    app[route.method](route.path, ...(route.security?.length ? [authenticateClient] : []), createHandler(route));
  });
  app.get(EXCEL_TEMPLATE_PATH, authenticateClient, async (request, response) => {
    const requestId = randomUUID();
    response.setHeader('x-request-id', requestId);
    try {
      const buffer = await downloadCatalogTemplate();
      response.setHeader('content-type', XLSX_MIME);
      response.setHeader('content-disposition', 'attachment; filename="vyatsu-catalog-template-v1.xlsx"');
      response.setHeader('content-length', buffer.length);
      return response.end(buffer);
    } catch (error) {
      return sendDirectError(response, error, requestId);
    }
  });
  app.post(EXCEL_IMPORT_PATH, authenticateClient, express.raw({ type: XLSX_MIME, limit: '5mb' }), async (request, response) => {
    const requestId = randomUUID();
    response.setHeader('x-request-id', requestId);
    try {
      const data = await importCatalogExcel({
        payload: request.body,
        headers: request.headers,
        context: { requestId, clientId: 'vyatsu' },
      });
      return response.json({ data });
    } catch (error) {
      if ((error.statusCode || error.status || 500) >= 500) {
        console.error(`Integration API operation failed (importCatalogExcel, ${requestId}):`, error.code || error.name);
      }
      return sendDirectError(response, error, requestId);
    }
  });

  app.use((error, request, response, next) => {
    if (response.headersSent) return next(error);
    const requestId = response.getHeader('x-request-id') || randomUUID();
    const statusCode = error.statusCode || error.status || (error.type === 'entity.parse.failed' ? 400 : 500);
    response.status(statusCode).json({
      error: {
        code: statusCode === 413 ? 'ERR_VALIDATION' : error.code || 'ERR_INTERNAL',
        message: statusCode >= 500 ? 'Внутренняя ошибка сервера' : statusCode === 413 ? 'Размер XLSX-файла не должен превышать 5 МБ' : error.message,
        requestId,
      },
    });
    return undefined;
  });

  return app;
}

function sendDirectError(response, error, requestId) {
  const statusCode = error.statusCode || error.status || 500;
  return response.status(statusCode).json({
    error: {
      code: error.code || (statusCode === 413 ? 'ERR_VALIDATION' : 'ERR_INTERNAL'),
      message: statusCode >= 500 ? 'Внутренняя ошибка сервера' : statusCode === 413 ? 'Размер XLSX-файла не должен превышать 5 МБ' : error.message,
      requestId,
    },
  });
}

function authenticateClient(request, response, next) {
  const [scheme, token, extra] = (request.headers.authorization || '').split(' ');
  if (
    scheme !== 'Bearer'
    || !token
    || extra !== undefined
    || !tokensMatch(token, config.INTEGRATION_API_TOKEN)
  ) {
    const error = unauthorized();
    return response.status(error.statusCode).json({
      error: { code: error.code, message: error.message },
    });
  }
  return next();
}

function tokensMatch(candidate, expected) {
  const candidateDigest = Buffer.from(candidate);
  const expectedDigest = Buffer.from(expected);
  return candidateDigest.length === expectedDigest.length
    && timingSafeEqual(candidateDigest, expectedDigest);
}

function createHandler(route) {
  const isAuth = route.operationId === 'authenticateBotIdentity' || route.operationId === 'claimBotIdentity';
  return async (request, response) => {
    const requestId = randomUUID();
    const finishTiming = isAuth
      ? startAuthTiming(response, route.operationId, requestId, request.body?.provider)
      : undefined;
    response.setHeader('x-request-id', requestId);
    const apiRequest = {
      payload: request.body,
      params: request.params,
      query: request.query,
      headers: request.headers,
      context: { requestId, clientId: 'vyatsu' },
    };

    try {
      const validationErrors = route.validator.validateRequest({
        headers: {
          ...request.headers,
          'content-type': request.headers['content-type'] || 'application/json',
        },
        params: request.params,
        query: request.query,
        body: request.body,
      });
      const requestErrors = Array.isArray(validationErrors)
        ? validationErrors
        : validationErrors?.errors;
      if (requestErrors?.length) {
        const error = new Error('Запрос не соответствует контракту');
        error.code = 'ERR_VALIDATION';
        error.statusCode = 400;
        error.data = requestErrors.map(({ path, message, errorCode }) => ({
          path,
          message,
          ...(errorCode ? { code: errorCode } : {}),
        }));
        throw error;
      }

      const data = await route.handler(apiRequest);
      finishTiming?.(200);
      return response.json({ data });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      finishTiming?.(statusCode);
      if (statusCode >= 500) {
        console.error(`Integration API operation failed (${route.operationId}, ${requestId}):`, error.code || error.name);
      }
      return response.status(statusCode).json({
        error: {
          code: error.code || 'ERR_INTERNAL',
          message: statusCode === 500 ? 'Внутренняя ошибка сервера' : error.message,
          requestId,
          ...(error.data ? { data: error.data } : {}),
        },
      });
    }
  };
}
