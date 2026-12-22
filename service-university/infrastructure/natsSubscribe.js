import config from '#config';
import nats from '#infrastructure/nats.js';
import { loadOperations } from './operations.js';
import loadRoutes from './nats/routes.js';
import handleMessage from './nats/handleMessage.js';

export async function subscribeNats() {
  const [routes, operations] = await Promise.all([
    loadRoutes(),
    loadOperations(),
  ]);

  for (const route of routes) {
    if (!operations.get(route.operationId)?.handler) {
      throw new Error(`NATS operation not found: ${route.operationId}`);
    }
  }

  for (const route of routes) {
    const operation = operations.get(route.operationId);
    const subscription = nats.subscribe(route.path, {
      queue: config.NATS_QUEUE_NAME,
    });

    (async () => {
      for await (const message of subscription) {
        await handleMessage(message, route, operation);
      }
    })().catch((error) => {
      console.error(`NATS subscription stopped for ${route.path}:`, error);
    });
  }
}
