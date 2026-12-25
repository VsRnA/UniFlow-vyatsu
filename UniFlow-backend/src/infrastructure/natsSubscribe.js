import { performance } from 'node:perf_hooks';
import config from '#config/config.js';
import { requestContextStorage } from '#infrastructure/context.js';
import { validateRequest } from '#lib/openapi.js';
import { recordRequest, writeRequestLog } from '#infrastructure/observability.js';

/**
 * Register NATS operations from OpenAPI-style route definitions.
 * Each operation is keyed by operationId and exposes a handler with request data.
 */
export function subscribeNatsRoutes(options) {
  const {
    natsGateway,
    routes,
    operations,
    queueName = config.nats.queueName,
    middlewares = [],
  } = options;
  if (!natsGateway) throw new Error('NATS gateway is not configured');

  return routes.map((route) => {
    const operation = operations[route.operationId];
    const handler = typeof operation === 'function' ? operation : operation?.handler;
    if (typeof handler !== 'function') {
      throw new Error(`NATS operation not found: ${route.operationId}`);
    }

    const subscribe = natsGateway.subscribe.bind(natsGateway);
    return subscribe(route.path, async ({ payload, headers, reply }) => {
      const startedAt = performance.now();
      let statusCode = 200;
      let errorCode;
      const [replyOnce, isDone] = createOnceWrapper(reply);
      let request = payload && (payload.payload !== undefined || payload.query !== undefined)
        ? {
          payload: payload.payload || {},
          query: payload.query || {},
          context: payload.context || {},
          headers,
        }
        : {
          payload: payload || {},
          query: {},
          context: {},
          headers,
        };

      try {
        const routeMiddlewares = route.validator ? [validateNatsRequest] : [];
        const operationMiddlewares = [
          ...middlewares,
          ...routeMiddlewares,
          ...(operation?.middlewares || []),
        ];
        for (const middleware of operationMiddlewares) {
          request = await middleware(request, route, operation, {
            done: replyOnce,
          });
          if (isDone()) return;
        }
        const result = await requestContextStorage.run(
          request.context || {},
          () => handler(request),
        );
        await replyOnce({
          data: result,
        });
      } catch (error) {
        statusCode = error.statusCode || getErrorStatusCode(error.code);
        errorCode = error.code || 'ERR_APP';
        await replyOnce({
          error: {
            id: error.id,
            name: error.name,
            message: error.message || 'NATS operation failed',
            code: error.code || 'ERR_APP',
            details: error.data,
          },
        });
      } finally {
        const durationMs = performance.now() - startedAt;
        const requestId = request?.context?.requestId;
        recordRequest({
          protocol: 'nats', operation: route.operationId, statusCode, durationMs, errorCode,
        });
        writeRequestLog({
          level: statusCode >= 500 ? 'error' : 'info',
          event: statusCode >= 400 ? 'nats.operation.failed' : 'nats.operation.completed',
          requestId,
          protocol: 'nats',
          operation: route.operationId,
          statusCode,
          durationMs,
          errorCode,
        });
      }
    }, {
      queueName: route.verb === 'eventbus' ? undefined : queueName,
      synchronous: route.verb === 'queue',
    });
  });
}

function validateNatsRequest(request, route) {
  // The NATS transport decodes JSON even when the publisher omits HTTP headers.
  const validated = validateRequest({ ...request, headers: { 'content-type': 'application/json' } }, route);
  return { ...validated, headers: request.headers };
}

function getErrorStatusCode(code) {
  return {
    ERR_UNAUTHORIZED: 401,
    ERR_FORBIDDEN: 403,
    ERR_NOT_FOUND: 404,
    ERR_VALIDATION: 400,
    ERR_CONFLICT: 409,
    ERR_NATS_UNAVAILABLE: 503,
    ERR_NATS_TIMEOUT: 504,
  }[code] || 500;
}

function createOnceWrapper(reply) {
  let replied = false;
  return [
    (...args) => {
      if (!reply || replied) return undefined;
      replied = true;
      return reply(...args);
    },
    () => replied,
  ];
}
