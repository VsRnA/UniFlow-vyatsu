import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import express from 'express';
import passport from 'passport';
import multer from 'multer';
import Gateway from '#infrastructure/gateway.js';
import * as allRoutes from '#routes';
import { loadOpenapiRoutes, validateRequest } from '#lib/openapi.js';
import FileResponse from '#lib/fileResponse.js';
import db from '#db';
import nats from '#infrastructure/nats.js';
import { createContextObject, requestContextStorage } from '#infrastructure/context.js';
import Auth from '../../config/passport.js';
import config from '../../config/config.js';
import { getMetrics, recordRequest, writeRequestLog } from '#infrastructure/observability.js';

const ERROR_CODE_TO_HTTP_STATUS = {
  ERR_NOT_FOUND: 404,
  ERR_VALIDATION: 400,
  ERR_CONFLICT: 409,
  ERR_FORBIDDEN: 403,
  ERR_UNAUTHORIZED: 401,
  ERR_LAUNCH_EXPIRED: 401,
};

const INTEGRATION_AUDIENCE = 'uniflow-internal-services';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

const openapiRoutes = (await loadOpenapiRoutes('src/docs/openapi.yml'))
  .reduce((routeMap, route) => ({
    ...routeMap,
    [route.path]: {
      ...(routeMap[route.path] || {}),
      [route.verb]: route,
    },
  }), {});

export default function createExpressGateway() {
  const router = express.Router();
  const auth = Auth(passport);
  const registeredRoutes = new Set();

  Object.values(allRoutes).forEach((routes) => {
    routes.forEach((route) => {
      registerRoute(router, route, auth);
      registeredRoutes.add(`${route.verb}:${route.path}`);
    });
  });

  registerDocumentationRoutes(router, auth);

  const unregisteredOperations = Object.values(openapiRoutes)
    .flatMap((methods) => Object.values(methods))
    .filter((route) => !registeredRoutes.has(`${route.verb}:${route.path}`));
  if (unregisteredOperations.length) {
    const operationNames = unregisteredOperations
      .map(({ verb, path }) => `${verb.toUpperCase()} ${path}`)
      .join(', ');
    throw new Error(`OpenAPI operations have no runtime route: ${operationNames}`);
  }

  return router;
}

function registerDocumentationRoutes(router, auth) {
  router.get('/internal/health', async (_req, res) => {
    const [databaseResult, natsResult] = await Promise.allSettled([
      db.sequelize.authenticate(),
      nats ? nats.ping() : Promise.reject(new Error('NATS is not configured')),
    ]);
    const dependencies = {
      database: databaseResult.status === 'fulfilled' ? 'ok' : 'unavailable',
      nats: natsResult.status === 'fulfilled' ? 'ok' : 'unavailable',
    };
    const ready = Object.values(dependencies).every((status) => status === 'ok');
    return res.status(ready ? 200 : 503).json({
      status: ready ? 'ok' : 'unavailable',
      dependencies,
    });
  });

  router.get('/internal/metrics', (_req, res) => res.json(getMetrics()));

  router.get('/docs/public', (_req, res) => {
    res.type('html').send('<a href="/docs/public/openapi.json">Open public OpenAPI specification</a>');
  });
  router.get('/docs/public/openapi.json', async (_req, res, next) => {
    try {
      const specification = await readFile(new URL('../docs/dist/openapi.public.json', import.meta.url));
      res.type('application/json').send(specification);
    } catch (error) {
      next(error);
    }
  });

  const authenticate = (req, res, next) => auth.authenticate(req, res, next);
  router.get('/docs/dev', authenticate, (_req, res) => {
    res.type('html').send('<a href="/docs/dev/openapi.json">Open development OpenAPI specification</a>');
  });
  router.get('/docs/dev/openapi.json', authenticate, async (_req, res, next) => {
    try {
      const specification = await readFile(new URL('../docs/dist/openapi.dev.json', import.meta.url));
      res.type('application/json').send(specification);
    } catch (error) {
      next(error);
    }
  });
}

function registerRoute(router, route, auth) {
  const openapiRoute = openapiRoutes[route.path]?.[route.verb];

  if (!openapiRoute) {
    throw new Error(`Route ${route.verb.toUpperCase()} ${route.path} is not described in OpenAPI`);
  }

  const middlewares = buildMiddlewares(route, openapiRoute, auth);
  router[route.verb](`/api${route.path}`, ...middlewares);
}

function buildMiddlewares(route, openapiRoute, auth) {
  const operation = route.operationId || `${route.verb.toUpperCase()} ${route.path}`;
  const middlewares = [observeHttp(operation)];

  if (route.authedOnly) {
    middlewares.push((req, res, next) => auth.authenticate(req, res, next));
  }

  if (route.integrationOnly) {
    middlewares.push(verifyIntegrationAssertion);
  }

  if (route.integrationClientOnly) {
    middlewares.push(verifyIntegrationClientToken);
  }

  if (route.noStore) {
    middlewares.push((_req, res, next) => {
      res.setHeader('Cache-Control', 'no-store');
      next();
    });
  }

  if (route.streamUpload) {
    middlewares.push((req, res, next) => {
      if (!req.is('multipart/form-data') || !req.headers['content-length']) {
        return res.status(400).json({ error: { code: 'ERR_VALIDATION', message: 'Ожидается multipart-файл с известным размером' } });
      }
      if (Number(req.headers['content-length']) > 501_000_000) {
        return res.status(413).json({ error: { code: 'ERR_VALIDATION', message: 'Слишком большой файл' } });
      }
      return next();
    });
  }

  if (route.upload) {
    middlewares.push((req, res, next) => handleFileUpload(req, res, next, route.multipleFiles));
  }

  if (route.rawUpload) {
    middlewares.push(handleRawFileUpload);
  }

  middlewares.push(createController(route, openapiRoute));

  return middlewares;
}

function observeHttp(operation) {
  return (req, res, next) => {
    const incomingRequestId = req.headers['x-request-id'];
    const requestId = typeof incomingRequestId === 'string'
      && /^[A-Za-z0-9._:-]{1,128}$/.test(incomingRequestId)
      ? incomingRequestId
      : randomUUID();
    const startedAt = performance.now();
    req.requestId = requestId;
    res.setHeader('x-request-id', requestId);
    res.once('finish', () => {
      const durationMs = performance.now() - startedAt;
      const statusCode = res.statusCode;
      const errorCode = req.observabilityError;
      recordRequest({
        protocol: 'http',
        operation,
        statusCode,
        durationMs,
        errorCode,
      });
      writeRequestLog({
        level: statusCode >= 500 ? 'error' : 'info',
        event: 'http.request.completed',
        requestId,
        protocol: 'http',
        operation,
        statusCode,
        durationMs,
        errorCode,
      });
    });
    next();
  };
}

function verifyIntegrationClientToken(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = /^Bearer ([^\s]+)$/i.exec(authorization)?.[1];
  const expected = Buffer.from(config.integrationApiToken);
  const actual = Buffer.from(token || '');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return res.status(401).json({
      error: { code: 'ERR_UNAUTHORIZED', message: 'Недействительные учётные данные интеграции' },
    });
  }
  return next();
}

function verifyIntegrationAssertion(req, res, next) {
  try {
    const [payload, signature, extra] = String(req.headers['x-integration-assertion'] || '').split('.');
    if (!payload || !signature || extra) throw new Error('Malformed assertion');

    const expectedSignature = createHmac('sha256', config.integrationServiceContextSecret)
      .update(payload)
      .digest();
    const actualSignature = Buffer.from(signature, 'base64url');
    if (actualSignature.length !== expectedSignature.length
      || !timingSafeEqual(actualSignature, expectedSignature)) {
      throw new Error('Invalid assertion signature');
    }

    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    const expectedBodyHash = createHmac('sha256', config.integrationServiceContextSecret)
      .update(JSON.stringify(req.body ?? {}))
      .digest('hex');
    const requestPath = new URL(req.originalUrl, 'http://localhost').pathname;
    if (claims.audience !== INTEGRATION_AUDIENCE
      || claims.clientId !== 'vyatsu'
      || !claims.scopes?.includes(routeScope(req.method, req.path))
      || claims.issuedAt > now + 5
      || claims.expiresAt < now
      || claims.expiresAt - claims.issuedAt > 60
      || claims.method !== req.method.toUpperCase()
      || claims.path !== requestPath
      || claims.bodyHash !== expectedBodyHash) {
      throw new Error('Assertion does not match request');
    }
    return next();
  } catch {
    return res.status(401).json({
      error: { code: 'ERR_UNAUTHORIZED', message: 'Недействительное подтверждение интеграции' },
    });
  }
}

function routeScope(method, path) {
  if (method === 'POST' && path === '/api/internal/integration/v1/people/claims') {
    return 'backend:people:claims:import';
  }
  if (method === 'POST' && path === '/api/internal/integration/v1/people/eligibility') {
    return 'backend:people:eligibility:sync';
  }
  if (method === 'POST' && path === '/api/internal/integration/v1/identities/claim') {
    return 'backend:identities:claim';
  }
  if (method === 'POST' && path === '/api/internal/integration/v1/identities/authenticate') {
    return 'backend:identities:authenticate';
  }
  if (method === 'POST' && path === '/api/internal/integration/v1/groups/import') {
    return 'backend:groups:import';
  }
  if (method === 'POST' && path === '/api/internal/integration/v1/memberships/import') {
    return 'backend:memberships:import';
  }
  if (method === 'POST' && path === '/api/internal/integration/v1/teachers/resolve') {
    return 'backend:teachers:resolve';
  }
  if (method === 'POST' && path === '/api/internal/integration/v1/attendance/identities') {
    return 'backend:attendance:identity:lookup';
  }
  return '';
}

function createController(route, openapiRoute) {
  return async (req, res) => {
    try {
      const request = buildRequest(req, route);
      const requestId = req.requestId;
      const response = await requestContextStorage.run(createContextObject({
        requestId: Array.isArray(requestId) ? requestId[0] : requestId,
        userId: req.user?.id,
        roles: req.user?.roles,
      }), () => Gateway.handler({
        route,
        request,
        validate: () => validateRequest(request, openapiRoute),
      }));
      req.observabilityError = response.error?.code;

      if (route.streamResponse && !response.error) {
        route.streamResponse(res, response.data);
        return;
      }
      await sendResponse(res, response);
    } catch (err) {
      req.observabilityError = err.code || 'ERR_INTERNAL';
      const { error, statusCode } = Gateway.errorHandler(err);
      res.status(statusCode).json({
        error,
      });
    }
  };
}

function buildRequest(req, route) {
  const request = {
    payload: req.body,
    params: req.params,
    query: req.query,
    headers: req.headers,
    context: {
      user: req.user,
      identityId: req.identityId,
      authSession: req.authSession,
    },
  };

  if (route.streamUpload) request.stream = req;

  if (route.multipleFiles) request.files = req.files;
  if (req.file && route.upload) {
    request.file = {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      encoding: req.file.encoding,
      size: req.file.size,
      buffer: req.file.buffer,
    };
    request.context.file = req.file;
  }

  return request;
}

async function sendResponse(res, response) {
  // Обработка файлов из S3
  if (response.data instanceof FileResponse) {
    return sendFileResponse(res, response.data);
  }

  // Обычный JSON ответ
  const statusCode = response.statusCode || (
    response.error ? getHttpStatusCode(response.error.code) : 200
  );

  return res.status(statusCode).json(response);
}

async function sendFileResponse(res, storage) {
  const meta = storage.getMeta();

  res.setHeader('Content-Type', meta.mimetype);
  res.setHeader('Content-Length', meta.size);
  const contentDisposition = `attachment; filename="${meta.filename}"`;
  res.setHeader('Content-Disposition', contentDisposition);

  const buffer = await storage.getBuffer();
  res.end(buffer);
}

function getHttpStatusCode(errorCode) {
  if (!errorCode) return 500;

  return ERROR_CODE_TO_HTTP_STATUS[errorCode]
    || (errorCode.startsWith('ERR_CLIENT') ? 400 : 500);
}

function handleFileUpload(req, res, next, multiple) {
  const parse = multiple ? multer({
    defParamCharset: 'utf8',
    limits: { fileSize: 10485760, files: 5, fields: 1, fieldSize: 8000 },
  }).array('file', 5) : upload.single('file');
  parse(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          error: {
            code: 'ERR_VALIDATION',
            message: 'Максимальный размер файла — 10 МБ',
          },
        });
      }
      if (multiple && err instanceof multer.MulterError) {
        return res.status(400).json({ error: { code: 'ERR_VALIDATION', message: 'Проверьте файлы и комментарий' } });
      }
      const { error, statusCode } = Gateway.errorHandler(err);
      return res.status(statusCode).json({
        error,
      });
    }
    return next();
  });
}

function handleRawFileUpload(req, res, next) {
  express.raw({
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    limit: '5mb',
  })(req, res, (err) => {
    if (err) {
      if (err.type === 'entity.too.large') {
        return res.status(413).json({
          error: { code: 'ERR_VALIDATION', message: 'Максимальный размер файла — 5 МБ' },
        });
      }
      const { error, statusCode } = Gateway.errorHandler(err);
      return res.status(statusCode).json({ error });
    }
    return next();
  });
}
