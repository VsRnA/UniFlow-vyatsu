import config from '#config';
import { subscribe, decodeRequest, encodeResponse } from './nats.js';
import { loadOperations } from './operations.js';
import loadRoutes from './nats/routes.js';

function validateRequest(request, route) {
  const validationErrors = route.validator.validateRequest({
    headers: { 'content-type': 'application/json' },
    params: {},
    query: {},
    body: request.payload || {},
  });
  if (!validationErrors) return;

  const error = new Error('NATS request validation failed');
  error.code = 'ERR_VALIDATION';
  error.data = validationErrors.errors;
  throw error;
}

async function handleMessage(message, route, operation) {
  try {
    const request = decodeRequest(message);
    validateRequest(request, route);
    const data = await operation.handler({ payload: request.payload || {} });
    if (!route.validateResponse(data)) {
      console.error('Invalid NATS response', route.subject, route.validateResponse.errors);
      throw new Error('NATS response validation failed');
    }
    if (message.reply) message.respond(encodeResponse({ data }));
  } catch (error) {
    console.error(`NATS operation failed for ${route.subject}:`, error);
    if (!message.reply) return;

    message.respond(encodeResponse({
      error: {
        name: error.name,
        message: error.message || 'NATS operation failed',
        code: error.code || 'ERR_APP',
      },
    }));
  }
}

export async function subscribeNats() {
  const [routes, operations] = await Promise.all([loadRoutes(), loadOperations()]);

  for (const route of routes) {
    const operation = operations.get(route.operationId);
    if (!operation?.handler) throw new Error(`NATS operation not found: ${route.operationId}`);

    const subscription = subscribe(route.subject, { queue: config.NATS_QUEUE_NAME });
    (async () => {
      for await (const message of subscription) {
        await handleMessage(message, route, operation);
      }
    })().catch((error) => {
      console.error(`NATS subscription stopped for ${route.subject}:`, error);
    });
  }
}
