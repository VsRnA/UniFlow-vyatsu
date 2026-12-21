import config from '#config/config.js';
import { requestContextStorage } from '#infrastructure/context.js';
import { validateRequest } from '#lib/openapi.js';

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
    if (!operation?.handler) {
      throw new Error(`NATS operation not found: ${route.operationId}`);
    }

    const subscribe = natsGateway.subscribe.bind(natsGateway);
    return subscribe(route.path, async ({ payload, headers, reply }) => {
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
        const routeMiddlewares = route.validator ? [validateRequest] : [];
        const operationMiddlewares = [
          ...middlewares,
          ...routeMiddlewares,
          ...(operation.middlewares || []),
        ];
        for (const middleware of operationMiddlewares) {
          request = await middleware(request, route, operation, {
            done: replyOnce,
          });
          if (isDone()) return;
        }
        const result = await requestContextStorage.run(
          request.context || {},
          () => operation.handler(request),
        );
        await replyOnce({
          data: result,
        });
      } catch (error) {
        console.error(`NATS operation failed for ${route.path}:`, error);
        await replyOnce({
          error: {
            id: error.id,
            name: error.name,
            message: error.message || 'NATS operation failed',
            code: error.code || 'ERR_APP',
            details: error.data,
          },
        });
      }
    }, {
      queueName: route.verb === 'eventbus' ? undefined : queueName,
      synchronus: route.verb === 'queue',
    });
  });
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
