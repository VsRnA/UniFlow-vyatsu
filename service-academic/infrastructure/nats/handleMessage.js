import { encodeResponse, normalizeRequest, validateRequest } from './request.js';
import { contextStorage } from '../context.js';

export default async (message, route, operation) => {
  try {
    const request = normalizeRequest(message);
    validateRequest(request, route);
    const result = await contextStorage.run(request.context, () => operation.handler(request));

    if (message.reply) {
      message.respond(encodeResponse({ data: result }));
    }
  } catch (error) {
    console.error(`NATS operation failed for ${route.path}:`, error);
    if (!message.reply) return;

    message.respond(encodeResponse({
      error: {
        name: error.name,
        message: error.message || 'NATS operation failed',
        code: error.code || 'ERR_APP',
        details: error.data,
      },
    }));
  }
};
